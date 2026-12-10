-- Client, Dec 2026: the Light test can be taken again only one month after the last one.
-- Strict, in the database:
--   1) a new result is refused when the same email (or the same account) has a result from the last 30 days;
--   2) an anonymous result is not attached to an account (and does not change its Light) when that account
--      already has a result within 30 days of it;
--   3) a student cannot change their own Light directly once it is set; it changes only through a counted result.
-- The admin and the server (service_role) are exempt. Existing triggers and functions are not changed:
-- guard_test_result, claim_test_result, protect_profile and the others stay exactly as they are.

-- 1) new results: runs after guard_test_result (triggers of the same kind run in name order),
--    so the email is already trimmed and lower-cased here.
create or replace function private.retake_once_a_month()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare last_at timestamptz;
begin
  if coalesce(auth.role(), '') = 'service_role' or private.is_admin() then return new; end if;
  if new.email is not null then
    select max(created_at) into last_at from public.test_results
     where email = lower(btrim(new.email)) and created_at > now() - interval '30 days';
  end if;
  if last_at is null and new.user_id is not null then
    select max(created_at) into last_at from public.test_results
     where user_id = new.user_id and created_at > now() - interval '30 days';
  end if;
  if last_at is not null then
    raise exception 'retake_too_soon'
      using errcode = 'P0001',
            detail = to_char((last_at + interval '30 days') at time zone 'Asia/Qatar', 'YYYY-MM-DD');
  end if;
  return new;
end;
$$;

drop trigger if exists retake_once_a_month on public.test_results;
create trigger retake_once_a_month
  before insert on public.test_results
  for each row execute function private.retake_once_a_month();

-- 2) attaching an anonymous result to an account (claim_test_result): skipped when the account already
--    has another result within 30 days of this one. The row is left as it was, so claim_test_result
--    returns nothing and the account's Light stays the same.
create or replace function private.claim_once_a_month()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') = 'service_role' or private.is_admin() then return new; end if;
  if old.user_id is null and new.user_id is not null and exists (
       select 1 from public.test_results r
        where r.user_id = new.user_id and r.id <> new.id
          and r.created_at > new.created_at - interval '30 days'
          and r.created_at < new.created_at + interval '30 days') then
    return null;
  end if;
  return new;
end;
$$;

drop trigger if exists claim_once_a_month on public.test_results;
create trigger claim_once_a_month
  before update of user_id on public.test_results
  for each row execute function private.claim_once_a_month();

-- 3) the Light on the profile: the student sets it once (their first result); after that it can only
--    become the Light of their latest counted result (what claim_test_result does), or be changed by the admin.
create or replace function private.keep_light()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare latest text;
begin
  if coalesce(auth.role(), '') = 'service_role' or private.is_admin() then return new; end if;
  if old.light is null or new.light is not distinct from old.light then return new; end if;
  select r.light into latest from public.test_results r where r.user_id = new.id order by r.created_at desc limit 1;
  if latest is distinct from new.light then new.light := old.light; end if;
  return new;
end;
$$;

drop trigger if exists keep_light on public.profiles;
create trigger keep_light
  before update of light on public.profiles
  for each row execute function private.keep_light();

revoke all on function private.retake_once_a_month() from public, anon, authenticated;
revoke all on function private.claim_once_a_month() from public, anon, authenticated;
revoke all on function private.keep_light() from public, anon, authenticated;
-- (the indexes on test_results (email, created_at) and (user_id, created_at) already exist)
