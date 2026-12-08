-- At most 5 unpaid orders and 5 unpaid bookings per user in any rolling hour,
-- so nobody can flood orders/bookings. create.js checks the same limit first and
-- answers 429 with a clear message; these triggers are the backstop. Admins are exempt.
create or replace function private.limit_unpaid_orders()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  if new.user_id is null then return new; end if;
  if exists (select 1 from public.profiles p where p.id = new.user_id and p.role = 'admin') then return new; end if;
  perform pg_advisory_xact_lock(hashtextextended('orders:' || new.user_id::text, 0));
  select count(*) into n from public.orders
   where user_id = new.user_id and status <> 'paid' and created_at > now() - interval '1 hour';
  if n >= 5 then
    raise exception 'too_many_unpaid_orders' using errcode = 'P0001', hint = 'Max 5 unpaid orders per user per hour.';
  end if;
  return new;
end;
$$;

create or replace function private.limit_unpaid_bookings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  if new.user_id is null then return new; end if;
  if exists (select 1 from public.profiles p where p.id = new.user_id and p.role = 'admin') then return new; end if;
  perform pg_advisory_xact_lock(hashtextextended('bookings:' || new.user_id::text, 0));
  select count(*) into n from public.bookings
   where user_id = new.user_id and status in ('pending_payment', 'cancelled') and created_at > now() - interval '1 hour';
  if n >= 5 then
    raise exception 'too_many_unpaid_bookings' using errcode = 'P0001', hint = 'Max 5 unpaid bookings per user per hour.';
  end if;
  return new;
end;
$$;

revoke all on function private.limit_unpaid_orders() from public, anon, authenticated;
revoke all on function private.limit_unpaid_bookings() from public, anon, authenticated;

create index if not exists orders_user_created_idx on public.orders (user_id, created_at);
create index if not exists bookings_user_created_idx on public.bookings (user_id, created_at);

drop trigger if exists limit_unpaid_orders on public.orders;
create trigger limit_unpaid_orders before insert on public.orders
  for each row execute function private.limit_unpaid_orders();

drop trigger if exists limit_unpaid_bookings on public.bookings;
create trigger limit_unpaid_bookings before insert on public.bookings
  for each row execute function private.limit_unpaid_bookings();
