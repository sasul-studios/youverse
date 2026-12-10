-- YouFinder dashboard (client, 10 Dec 2026).
-- Each masterclass belongs to a YouFinder (a 'trainer' row in mentors, linked to the YouFinder's own account by the admin).
-- Students who joined a masterclass can ask its YouFinder and rate it. The YouFinder sees, for their own masterclasses only,
-- the numbers, the questions (with the asker's first name, never an email) and the ratings, and replies from the dashboard.
-- The YouFinder reads through functions that return only that; nobody reads another YouFinder's data.
-- Questions and replies may not carry phone numbers, emails, links or social handles (the platform has students under 18),
-- and the admin can read and hide every question and rating.
-- Existing triggers (protect_mentor, protect_booking, protect_profile, ...) are not touched.

-- 1) which YouFinder owns a masterclass, and its order inside its world (the YouFinder page finds its masterclass by world + order)
alter table public.masterclasses add column if not exists finder_id uuid references public.mentors(id) on delete set null;
alter table public.masterclasses add column if not exists sort integer not null default 0;
create index if not exists masterclasses_finder_idx on public.masterclasses (finder_id);
create index if not exists masterclasses_world_sort_idx on public.masterclasses (world, sort, created_at);

-- 2) questions to the YouFinder
create table if not exists public.mc_questions (
  id uuid primary key default gen_random_uuid(),
  masterclass_id uuid not null references public.masterclasses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 3 and 600),
  answer text check (answer is null or char_length(answer) between 2 and 1500),
  answered_at timestamptz,
  status text not null default 'open' check (status in ('open', 'answered', 'hidden')),
  created_at timestamptz not null default now()
);
create index if not exists mc_questions_mc_idx on public.mc_questions (masterclass_id, created_at desc);
create index if not exists mc_questions_user_idx on public.mc_questions (user_id, created_at desc);
alter table public.mc_questions enable row level security;
drop policy if exists "students read own questions" on public.mc_questions;
create policy "students read own questions" on public.mc_questions for select to authenticated
  using (user_id = auth.uid() or private.is_admin());
drop policy if exists "admin updates questions" on public.mc_questions;
create policy "admin updates questions" on public.mc_questions for update to authenticated
  using (private.is_admin()) with check (private.is_admin());
drop policy if exists "admin deletes questions" on public.mc_questions;
create policy "admin deletes questions" on public.mc_questions for delete to authenticated
  using (private.is_admin());
-- no insert policy: a question goes in only through ask_question()

-- 3) ratings: one per student per masterclass, changeable
create table if not exists public.mc_ratings (
  masterclass_id uuid not null references public.masterclasses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  stars smallint not null check (stars between 1 and 5),
  comment text check (comment is null or char_length(comment) <= 400),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (masterclass_id, user_id)
);
alter table public.mc_ratings enable row level security;
drop policy if exists "students read own ratings" on public.mc_ratings;
create policy "students read own ratings" on public.mc_ratings for select to authenticated
  using (user_id = auth.uid() or private.is_admin());
drop policy if exists "admin updates ratings" on public.mc_ratings;
create policy "admin updates ratings" on public.mc_ratings for update to authenticated
  using (private.is_admin()) with check (private.is_admin());
drop policy if exists "admin deletes ratings" on public.mc_ratings;
create policy "admin deletes ratings" on public.mc_ratings for delete to authenticated
  using (private.is_admin());
-- no insert policy: a rating goes in only through rate_masterclass()

-- 4) helpers
-- the caller's approved YouFinder row
create or replace function private.my_finder_id() returns uuid
language sql stable security definer set search_path to 'public' as $$
  select id from public.mentors
  where user_id = auth.uid() and kind = 'trainer' and approved
  order by created_at limit 1
$$;

-- links, emails, phone numbers (8 digits or more, Latin or Arabic digits, with spaces or dashes between) and @handles.
-- App names alone are allowed: a student may ask about Instagram as a topic.
create or replace function private.has_contact(t text) returns boolean
language sql immutable set search_path to 'public' as $$
  select coalesce(t, '') ~* (
    '(https?://|www\.|[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}'
    || '|\+?[0-9٠-٩۰-۹](?:[ ()\-]?[0-9٠-٩۰-۹]){7,}'
    || '|(^|[[:space:]])@[[:alnum:]_.]{3,})'
  )
$$;

-- 5) the YouFinder's own account check (dashboard and header): null when the account is not a YouFinder
create or replace function public.my_finder() returns table (id uuid, name text, light text, approved boolean)
language sql stable security definer set search_path to 'public' as $$
  select m.id, m.name, m.light, m.approved
  from public.mentors m
  where m.user_id = auth.uid() and m.kind = 'trainer'
  order by m.created_at limit 1
$$;

-- 6) the YouFinder's numbers, per masterclass
create or replace function public.finder_stats() returns table (
  masterclass_id uuid, title_ar text, title_en text, world text, status text,
  subscribers int, new_30d int, completed int, avg_progress int,
  open_questions int, answered_questions int, rating_avg numeric, rating_count int)
language sql stable security definer set search_path to 'public' as $$
  select mc.id, mc.title_ar, mc.title_en, mc.world, mc.status,
    (select count(*) from public.enrollments e where e.masterclass_id = mc.id)::int,
    (select count(*) from public.enrollments e where e.masterclass_id = mc.id and e.created_at > now() - interval '30 days')::int,
    (select count(*) from public.enrollments e where e.masterclass_id = mc.id and e.progress = 100)::int,
    coalesce((select round(avg(e.progress)) from public.enrollments e where e.masterclass_id = mc.id), 0)::int,
    (select count(*) from public.mc_questions q where q.masterclass_id = mc.id and q.status = 'open')::int,
    (select count(*) from public.mc_questions q where q.masterclass_id = mc.id and q.status = 'answered')::int,
    (select round(avg(r.stars)::numeric, 1) from public.mc_ratings r where r.masterclass_id = mc.id and not r.hidden),
    (select count(*) from public.mc_ratings r where r.masterclass_id = mc.id and not r.hidden)::int
  from public.masterclasses mc
  where mc.finder_id = private.my_finder_id()
  order by mc.sort, mc.created_at
$$;

-- 7) the questions to the YouFinder: the asker's first name only
create or replace function public.finder_questions() returns table (
  id uuid, masterclass_id uuid, title_ar text, title_en text, asker text,
  body text, answer text, status text, created_at timestamptz, answered_at timestamptz)
language sql stable security definer set search_path to 'public' as $$
  select q.id, q.masterclass_id, mc.title_ar, mc.title_en,
    nullif(split_part(btrim(coalesce(p.full_name, '')), ' ', 1), ''),
    q.body, q.answer, q.status, q.created_at, q.answered_at
  from public.mc_questions q
  join public.masterclasses mc on mc.id = q.masterclass_id
  left join public.profiles p on p.id = q.user_id
  where mc.finder_id = private.my_finder_id() and q.status <> 'hidden'
  order by (q.status = 'open') desc, q.created_at desc
  limit 300
$$;

-- 8) the ratings of the YouFinder's masterclasses: first name only
create or replace function public.finder_ratings() returns table (
  masterclass_id uuid, title_ar text, title_en text, stars smallint, comment text, asker text, updated_at timestamptz)
language sql stable security definer set search_path to 'public' as $$
  select r.masterclass_id, mc.title_ar, mc.title_en, r.stars, r.comment,
    nullif(split_part(btrim(coalesce(p.full_name, '')), ' ', 1), ''), r.updated_at
  from public.mc_ratings r
  join public.masterclasses mc on mc.id = r.masterclass_id
  left join public.profiles p on p.id = r.user_id
  where mc.finder_id = private.my_finder_id() and not r.hidden
  order by r.updated_at desc
  limit 300
$$;

-- 9) the YouFinder replies (or edits a reply) to a question on one of their masterclasses
create or replace function public.answer_question(p_question uuid, p_reply text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare
  fid uuid := private.my_finder_id();
  t text := btrim(coalesce(p_reply, ''));
begin
  if fid is null then raise exception 'not_a_youfinder' using errcode = '42501'; end if;
  if char_length(t) < 2 or char_length(t) > 1500 then raise exception 'reply_length' using errcode = '22023'; end if;
  if private.has_contact(t) then raise exception 'no_contact_details' using errcode = '22023'; end if;
  update public.mc_questions q
     set answer = t, answered_at = now(), status = 'answered'
   where q.id = p_question and q.status <> 'hidden'
     and exists (select 1 from public.masterclasses mc where mc.id = q.masterclass_id and mc.finder_id = fid);
  if not found then raise exception 'question_not_found' using errcode = 'P0002'; end if;
end
$$;

-- 10) a student who joined the masterclass asks its YouFinder (the admin may ask too, to test)
create or replace function public.ask_question(p_masterclass uuid, p_body text) returns uuid
language plpgsql security definer set search_path to 'public' as $$
declare
  uid uuid := auth.uid();
  t text := btrim(coalesce(p_body, ''));
  n int;
  new_id uuid;
begin
  if uid is null then raise exception 'sign_in_first' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles p where p.id = uid and p.status = 'blocked') then
    raise exception 'account_blocked' using errcode = '42501'; end if;
  if not private.is_admin() and not exists (
       select 1 from public.enrollments e where e.user_id = uid and e.masterclass_id = p_masterclass) then
    raise exception 'join_first' using errcode = '42501'; end if;
  if char_length(t) < 3 or char_length(t) > 600 then raise exception 'question_length' using errcode = '22023'; end if;
  if private.has_contact(t) then raise exception 'no_contact_details' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended('mc_questions:' || uid::text, 0));
  select count(*) into n from public.mc_questions where user_id = uid and created_at > now() - interval '1 day';
  if n >= 5 then raise exception 'too_many_questions' using errcode = 'P0001'; end if;
  insert into public.mc_questions (masterclass_id, user_id, body) values (p_masterclass, uid, t) returning id into new_id;
  return new_id;
end
$$;

-- 11) a student who joined the masterclass rates it (once, changeable)
create or replace function public.rate_masterclass(p_masterclass uuid, p_stars int, p_comment text default null) returns void
language plpgsql security definer set search_path to 'public' as $$
declare
  uid uuid := auth.uid();
  c text := nullif(btrim(coalesce(p_comment, '')), '');
begin
  if uid is null then raise exception 'sign_in_first' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles p where p.id = uid and p.status = 'blocked') then
    raise exception 'account_blocked' using errcode = '42501'; end if;
  if not private.is_admin() and not exists (
       select 1 from public.enrollments e where e.user_id = uid and e.masterclass_id = p_masterclass) then
    raise exception 'join_first' using errcode = '42501'; end if;
  if p_stars is null or p_stars < 1 or p_stars > 5 then raise exception 'stars_range' using errcode = '22023'; end if;
  if c is not null and char_length(c) > 400 then raise exception 'comment_length' using errcode = '22023'; end if;
  if c is not null and private.has_contact(c) then raise exception 'no_contact_details' using errcode = '22023'; end if;
  insert into public.mc_ratings as r (masterclass_id, user_id, stars, comment)
  values (p_masterclass, uid, p_stars, c)
  on conflict (masterclass_id, user_id)
  do update set stars = excluded.stars, comment = excluded.comment, updated_at = now();
end
$$;

-- 12) what everyone sees on the YouFinder page: the average, the count and the latest comments, without names
create or replace function public.mc_public(p_masterclass uuid) returns json
language sql stable security definer set search_path to 'public' as $$
  select json_build_object(
    'rating_avg', (select round(avg(r.stars)::numeric, 1) from public.mc_ratings r where r.masterclass_id = p_masterclass and not r.hidden),
    'rating_count', (select count(*) from public.mc_ratings r where r.masterclass_id = p_masterclass and not r.hidden),
    'comments', coalesce((
      select json_agg(x) from (
        select r.stars, r.comment, r.updated_at
        from public.mc_ratings r
        where r.masterclass_id = p_masterclass and not r.hidden and r.comment is not null
        order by r.updated_at desc limit 6) x), '[]'::json))
  where exists (select 1 from public.masterclasses mc where mc.id = p_masterclass and mc.status = 'published')
$$;

-- 13) the admin links a YouFinder to the account with this email (empty email: unlink)
create or replace function public.admin_link_finder(p_mentor uuid, p_email text) returns text
language plpgsql security definer set search_path to 'public' as $$
declare
  e text := lower(btrim(coalesce(p_email, '')));
  uid uuid;
begin
  if not private.is_admin() then raise exception 'admins_only' using errcode = '42501'; end if;
  if not exists (select 1 from public.mentors where id = p_mentor and kind = 'trainer') then return 'not_found'; end if;
  if e = '' then
    update public.mentors set user_id = null where id = p_mentor;
    return 'unlinked';
  end if;
  select u.id into uid from auth.users u where lower(u.email) = e limit 1;
  if uid is null then return 'no_account'; end if;
  if exists (select 1 from public.mentors where user_id = uid and id <> p_mentor) then return 'already_linked'; end if;
  update public.mentors set user_id = uid where id = p_mentor;
  return 'linked';
end
$$;

-- 14) who may call what
revoke execute on function public.my_finder(), public.finder_stats(), public.finder_questions(), public.finder_ratings(),
  public.answer_question(uuid, text), public.ask_question(uuid, text), public.rate_masterclass(uuid, int, text),
  public.admin_link_finder(uuid, text) from public, anon;
grant execute on function public.my_finder(), public.finder_stats(), public.finder_questions(), public.finder_ratings(),
  public.answer_question(uuid, text), public.ask_question(uuid, text), public.rate_masterclass(uuid, int, text),
  public.admin_link_finder(uuid, text) to authenticated;
revoke execute on function public.mc_public(uuid) from public;
grant execute on function public.mc_public(uuid) to anon, authenticated;
revoke execute on function private.my_finder_id(), private.has_contact(text) from public, anon, authenticated;
