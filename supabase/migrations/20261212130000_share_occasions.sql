-- «شارك ضوءك» occasion templates (client, 12 Dec 2026).
-- The admin uploads a background image for an occasion (National Day, Eid…) with its first and last day;
-- during those days it shows as an extra style of the student's share card. Nothing is hard-coded per occasion.
-- New table and bucket only: existing tables, triggers and functions are not changed.

create table if not exists public.share_occasions (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null check (char_length(btrim(name_ar)) between 1 and 40),
  name_en text check (name_en is null or char_length(btrim(name_en)) between 1 and 40),
  starts_on date not null,
  ends_on date not null,
  bg_path text not null check (bg_path ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$'),   -- a file name in the share-templates bucket
  accent text not null default '#F2C86B' check (accent ~ '^#[0-9A-Fa-f]{6}$'),
  active boolean not null default true,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint share_occasions_dates check (ends_on >= starts_on)
);
create index if not exists share_occasions_dates_idx on public.share_occasions (starts_on, ends_on);
alter table public.share_occasions enable row level security;
drop policy if exists "active occasions are public" on public.share_occasions;
create policy "active occasions are public" on public.share_occasions for select to anon, authenticated
  using (active or private.is_admin());
drop policy if exists "admin adds occasions" on public.share_occasions;
create policy "admin adds occasions" on public.share_occasions for insert to authenticated
  with check (private.is_admin());
drop policy if exists "admin edits occasions" on public.share_occasions;
create policy "admin edits occasions" on public.share_occasions for update to authenticated
  using (private.is_admin()) with check (private.is_admin());
drop policy if exists "admin deletes occasions" on public.share_occasions;
create policy "admin deletes occasions" on public.share_occasions for delete to authenticated
  using (private.is_admin());

-- the template images: anyone can view them (they appear on students' cards); only admins add or remove them
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('share-templates', 'share-templates', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
-- reading through the storage API (removing a file needs it too); the public link needs no policy
drop policy if exists "admins read share templates" on storage.objects;
create policy "admins read share templates" on storage.objects for select to authenticated
  using (bucket_id = 'share-templates' and private.is_admin());
drop policy if exists "admins add share templates" on storage.objects;
create policy "admins add share templates" on storage.objects for insert to authenticated
  with check (bucket_id = 'share-templates' and private.is_admin());
drop policy if exists "admins replace share templates" on storage.objects;
create policy "admins replace share templates" on storage.objects for update to authenticated
  using (bucket_id = 'share-templates' and private.is_admin()) with check (bucket_id = 'share-templates' and private.is_admin());
drop policy if exists "admins remove share templates" on storage.objects;
create policy "admins remove share templates" on storage.objects for delete to authenticated
  using (bucket_id = 'share-templates' and private.is_admin());
