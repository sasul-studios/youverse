-- Youverse passport and gift masterclasses (client, 12 Dec 2026).
-- Passport: each stamp comes from the student's own records (account, tests, enrollments, questions,
-- ratings, sessions, gifts), so stamps cannot be made up. Only two steps leave no other trace and are
-- recorded here: sharing the Light card and visiting one's world in YouFinder.
-- Gifts: a masterclass given as a gift card for an occasion. A gift is opened with its code (12 random
-- characters) and redeemed by the signed-in recipient into an enrollment. Until SkipCash is live, the
-- admin issues paid gifts sold directly. Existing tables, triggers and functions are not changed.

-- 1) the two passport steps that leave no other trace
create table if not exists public.passport_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('share', 'world')),
  created_at timestamptz not null default now(),
  primary key (user_id, kind)
);
alter table public.passport_events enable row level security;
drop policy if exists "students read own passport events" on public.passport_events;
create policy "students read own passport events" on public.passport_events for select to authenticated
  using (user_id = auth.uid() or private.is_admin());
-- no insert policy: through passport_mark() only

create or replace function public.passport_mark(p_kind text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then raise exception 'sign_in_first' using errcode = '42501'; end if;
  if p_kind is null or p_kind not in ('share', 'world') then raise exception 'unknown_kind' using errcode = '22023'; end if;
  insert into public.passport_events (user_id, kind) values (auth.uid(), p_kind) on conflict do nothing;
end
$$;

-- 2) gift masterclasses
create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$'),
  masterclass_id uuid not null references public.masterclasses(id) on delete restrict,
  occasion text not null check (occasion in ('eid', 'grad', 'success', 'love')),
  from_name text not null check (char_length(btrim(from_name)) between 1 and 40),
  to_name text not null check (char_length(btrim(to_name)) between 1 and 40),
  message text check (message is null or char_length(message) <= 300),
  buyer_id uuid references auth.users(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'redeemed', 'cancelled')),
  paid_via text check (paid_via is null or paid_via in ('skipcash', 'admin')),
  order_id uuid references public.orders(id) on delete set null,
  redeemed_by uuid references auth.users(id) on delete set null,
  redeemed_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists gifts_buyer_idx on public.gifts (buyer_id);
create index if not exists gifts_status_idx on public.gifts (status, created_at desc);
alter table public.gifts enable row level security;
drop policy if exists "buyers read own gifts" on public.gifts;
create policy "buyers read own gifts" on public.gifts for select to authenticated
  using (buyer_id = auth.uid() or private.is_admin());
drop policy if exists "admin updates gifts" on public.gifts;
create policy "admin updates gifts" on public.gifts for update to authenticated
  using (private.is_admin()) with check (private.is_admin());
drop policy if exists "admin deletes gifts" on public.gifts;
create policy "admin deletes gifts" on public.gifts for delete to authenticated
  using (private.is_admin());
-- no insert policy: through admin_issue_gift() now, and a SkipCash purchase later

-- a gift code: 12 characters from 32 easy-to-read ones (no I, O, 0 or 1), from the random bytes of a uuid
create or replace function private.gift_code() returns text
language plpgsql volatile set search_path to 'public' as $$
declare
  a constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  b bytea := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
  c text := '';
  i int;
begin
  foreach i in array array[0, 1, 2, 3, 4, 5, 7, 9, 10, 11, 12, 13] loop   -- bytes 6 and 8 of a v4 uuid are not fully random
    c := c || substr(a, (get_byte(b, i) % 32) + 1, 1);
  end loop;
  return substr(c, 1, 4) || '-' || substr(c, 5, 4) || '-' || substr(c, 9, 4);
end
$$;

-- a typed code in any form ("abcd efgh jklm") becomes ABCD-EFGH-JKLM
create or replace function private.gift_norm(t text) returns text
language sql immutable set search_path to 'public' as $$
  select case when char_length(x) = 12 then substr(x, 1, 4) || '-' || substr(x, 5, 4) || '-' || substr(x, 9, 4) else x end
  from (select regexp_replace(upper(coalesce(t, '')), '[^A-Z0-9]', '', 'g') as x) s
$$;

-- the admin issues a paid gift (sold directly) and gets its code
create or replace function public.admin_issue_gift(p_masterclass uuid, p_occasion text, p_from text, p_to text, p_message text default null)
returns text language plpgsql security definer set search_path to 'public' as $$
declare
  f text := btrim(coalesce(p_from, ''));
  t text := btrim(coalesce(p_to, ''));
  m text := nullif(btrim(coalesce(p_message, '')), '');
  c text;
begin
  if not private.is_admin() then raise exception 'admins_only' using errcode = '42501'; end if;
  if not exists (select 1 from public.masterclasses where id = p_masterclass and status = 'published') then
    raise exception 'masterclass_not_published' using errcode = 'P0002'; end if;
  if p_occasion is null or p_occasion not in ('eid', 'grad', 'success', 'love') then raise exception 'unknown_occasion' using errcode = '22023'; end if;
  if char_length(f) not between 1 and 40 or char_length(t) not between 1 and 40 then raise exception 'name_length' using errcode = '22023'; end if;
  if m is not null and char_length(m) > 300 then raise exception 'message_length' using errcode = '22023'; end if;
  if private.has_contact(f || ' ' || t || ' ' || coalesce(m, '')) then raise exception 'no_contact_details' using errcode = '22023'; end if;
  loop
    c := private.gift_code();
    begin
      insert into public.gifts (code, masterclass_id, occasion, from_name, to_name, message, status, paid_via, created_by)
      values (c, p_masterclass, p_occasion, f, t, m, 'paid', 'admin', auth.uid());
      exit;
    exception when unique_violation then
      -- the same code already exists (about one chance in a billion billion): try another
    end;
  end loop;
  return c;
end
$$;

-- anyone with the code sees the card: the names, the message, the occasion and the masterclass
create or replace function public.gift_view(p_code text) returns json
language sql stable security definer set search_path to 'public' as $$
  select json_build_object(
    'occasion', g.occasion, 'from_name', g.from_name, 'to_name', g.to_name, 'message', g.message, 'status', g.status,
    'mine', coalesce(g.redeemed_by = auth.uid(), false),
    'masterclass', json_build_object('id', m.id, 'title_ar', m.title_ar, 'title_en', m.title_en, 'world', m.world, 'sort', m.sort,
      'mentor_name', m.mentor_name, 'chapters', m.chapters, 'minutes', m.minutes))
  from public.gifts g join public.masterclasses m on m.id = g.masterclass_id
  where g.code = private.gift_norm(p_code)
$$;

-- the signed-in recipient redeems the gift: it becomes their enrollment
create or replace function public.gift_redeem(p_code text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare
  uid uuid := auth.uid();
  g public.gifts%rowtype;
  m public.masterclasses%rowtype;
begin
  if uid is null then raise exception 'sign_in_first' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles p where p.id = uid and p.status = 'blocked') then
    raise exception 'account_blocked' using errcode = '42501'; end if;
  select * into g from public.gifts where code = private.gift_norm(p_code) for update;
  if not found then raise exception 'gift_not_found' using errcode = 'P0002'; end if;
  select * into m from public.masterclasses where id = g.masterclass_id;
  if g.status = 'redeemed' then
    if g.redeemed_by = uid then
      return json_build_object('masterclass_id', m.id, 'world', m.world, 'sort', m.sort, 'again', true);
    end if;
    raise exception 'already_redeemed' using errcode = 'P0001';
  end if;
  if g.status <> 'paid' then raise exception 'gift_not_ready' using errcode = 'P0001'; end if;
  if exists (select 1 from public.enrollments e where e.user_id = uid and e.masterclass_id = g.masterclass_id) then
    raise exception 'already_enrolled' using errcode = 'P0001'; end if;   -- the gift stays unused, so it can go to someone else
  insert into public.enrollments (user_id, masterclass_id, order_id) values (uid, g.masterclass_id, g.order_id);
  update public.gifts set status = 'redeemed', redeemed_by = uid, redeemed_at = now() where id = g.id;
  return json_build_object('masterclass_id', m.id, 'world', m.world, 'sort', m.sort, 'again', false);
end
$$;

-- 3) the passport: when each stamp was earned (true when the record has no date), from the student's own records
create or replace function public.my_passport() returns json
language sql stable security definer set search_path to 'public' as $$
  select case when auth.uid() is null then null else json_build_object(
    'account', (select p.created_at from public.profiles p where p.id = auth.uid()),
    'test', (select min(t.created_at) from public.test_results t where t.user_id = auth.uid()),
    'world', (select e.created_at from public.passport_events e where e.user_id = auth.uid() and e.kind = 'world'),
    'share', (select e.created_at from public.passport_events e where e.user_id = auth.uid() and e.kind = 'share'),
    'mc_first', (select min(e.created_at) from public.enrollments e where e.user_id = auth.uid()),
    'ask', (select min(q.created_at) from public.mc_questions q where q.user_id = auth.uid()),
    'mc_half', (select case when count(*) > 0 then 'true'::json end from public.enrollments e where e.user_id = auth.uid() and e.progress >= 50),
    'cert', (select case when count(*) > 0 then 'true'::json end from public.enrollments e where e.user_id = auth.uid() and e.progress = 100),
    'rate', (select min(r.created_at) from public.mc_ratings r where r.user_id = auth.uid()),
    'session', (select min(b.starts_at) from public.bookings b where b.user_id = auth.uid()
                  and (b.status = 'completed' or (b.status = 'confirmed' and b.starts_at < now()))),
    'gift', (select min(g.created_at) from public.gifts g where g.buyer_id = auth.uid() and g.status in ('paid', 'redeemed')),
    'retake', (select t.created_at from public.test_results t where t.user_id = auth.uid() order by t.created_at offset 1 limit 1)
  ) end
$$;

-- 4) who may call what
revoke execute on function public.passport_mark(text), public.my_passport(), public.gift_redeem(text),
  public.admin_issue_gift(uuid, text, text, text, text) from public, anon;
grant execute on function public.passport_mark(text), public.my_passport(), public.gift_redeem(text),
  public.admin_issue_gift(uuid, text, text, text, text) to authenticated;
revoke execute on function public.gift_view(text) from public;
grant execute on function public.gift_view(text) to anon, authenticated;
revoke execute on function private.gift_code(), private.gift_norm(text) from public, anon, authenticated;
