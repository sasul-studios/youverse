-- When a minor's parent_consent becomes 'approved', that user's paid sessions that were
-- waiting for consent ('pending_consent') become 'confirmed' and get the mentor's meeting link
-- from mentor_private. Only future sessions are confirmed; past ones stay for the admin to handle.
-- Only an admin or the service role can change parent_consent (protect_profile resets it for anyone
-- else), and protect_booking lets only those two confirm bookings, so mentors gain nothing here.
-- protect_mentor and protect_booking are not touched.
create or replace function private.confirm_bookings_on_consent()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.parent_consent = 'approved' and old.parent_consent is distinct from 'approved' then
    update public.bookings b
       set status = 'confirmed',
           meeting_url = coalesce(
             (select mp.meeting_url from public.mentor_private mp
               where mp.mentor_id = b.mentor_id and mp.meeting_url ~* '^https://'),
             b.meeting_url)
     where b.user_id = new.id
       and b.status = 'pending_consent'
       and b.starts_at > now()
       and exists (select 1 from public.orders o where o.id = b.order_id and o.status = 'paid');
  end if;
  return null;
end;
$$;

revoke all on function private.confirm_bookings_on_consent() from public, anon, authenticated;

drop trigger if exists confirm_bookings_on_consent on public.profiles;
create trigger confirm_bookings_on_consent
  after update of parent_consent on public.profiles
  for each row execute function private.confirm_bookings_on_consent();
