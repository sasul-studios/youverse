-- test_results takes inserts from anyone (no sign-in), so guard it in the database:
--  * clean and check the row (name length, email format, answers 0-9, lang, created_at set by the server)
--  * at most 10 results per visitor IP per hour (IP from PostgREST's request headers, stored only as an md5)
--  * at most 5 results per email per hour, 10 per signed-in user per hour
--  * at most 120 results across the whole site per 10 minutes
create table if not exists private.rate_hits (
  key text not null,
  at  timestamptz not null default now()
);
create index if not exists rate_hits_key_at_idx on private.rate_hits (key, at);
alter table private.rate_hits enable row level security;
revoke all on private.rate_hits from public, anon, authenticated;

create index if not exists test_results_created_idx on public.test_results (created_at);
create index if not exists test_results_email_created_idx on public.test_results (email, created_at);
create index if not exists test_results_user_created_idx on public.test_results (user_id, created_at);

create or replace function private.guard_test_result()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare hdr json; ip text; k text; n int;
begin
  if coalesce(auth.role(), '') = 'service_role' or private.is_admin() then return new; end if;

  -- the row itself
  new.created_at := now();
  new.name := nullif(left(btrim(coalesce(new.name, '')), 80), '');
  if new.email is not null then
    new.email := lower(btrim(new.email));
    if new.email = '' then new.email := null;
    elsif length(new.email) > 120 or new.email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$' then
      raise exception 'invalid_email' using errcode = '22023';
    end if;
  end if;
  if new.lang is distinct from 'en' then new.lang := 'ar'; end if;
  if exists (select 1 from unnest(new.answers) a where a is null or a < 0 or a > 9) then
    raise exception 'invalid_answers' using errcode = '22023';
  end if;
  new.plan_requested := coalesce(new.plan_requested, false) and new.email is not null;

  -- how often
  perform pg_advisory_xact_lock(hashtextextended('test_results', 0));
  select count(*) into n from public.test_results where created_at > now() - interval '10 minutes';
  if n >= 120 then raise exception 'rate_limited' using errcode = 'P0001'; end if;

  begin
    hdr := nullif(current_setting('request.headers', true), '')::json;
  exception when others then hdr := null;
  end;
  ip := nullif(btrim(coalesce(hdr->>'cf-connecting-ip', hdr->>'x-real-ip', split_part(coalesce(hdr->>'x-forwarded-for', ''), ',', 1))), '');
  if ip is not null then
    k := 'test_results:ip:' || md5(ip);
    delete from private.rate_hits where at < now() - interval '1 day';
    select count(*) into n from private.rate_hits where key = k and at > now() - interval '1 hour';
    if n >= 10 then raise exception 'rate_limited' using errcode = 'P0001'; end if;
    insert into private.rate_hits (key) values (k);
  end if;

  if new.email is not null then
    select count(*) into n from public.test_results where email = new.email and created_at > now() - interval '1 hour';
    if n >= 5 then raise exception 'rate_limited' using errcode = 'P0001'; end if;
  end if;
  if new.user_id is not null then
    select count(*) into n from public.test_results where user_id = new.user_id and created_at > now() - interval '1 hour';
    if n >= 10 then raise exception 'rate_limited' using errcode = 'P0001'; end if;
  end if;
  return new;
end;
$$;

revoke all on function private.guard_test_result() from public, anon, authenticated;

drop trigger if exists guard_test_result on public.test_results;
create trigger guard_test_result before insert on public.test_results
  for each row execute function private.guard_test_result();
