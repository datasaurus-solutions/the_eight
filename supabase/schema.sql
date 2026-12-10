-- THE EI8HT — run this in Supabase SQL Editor (Dashboard → SQL → New query)

-- Registrations
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text not null unique,
  phone text not null,
  -- hashed only (scrypt). Never select this column for admin UI or public APIs.
  password_hash text,
  created_at timestamptz not null default now()
);

-- Existing projects: add the column if the table already exists
alter table public.registrations
  add column if not exists password_hash text;

create index if not exists registrations_created_at_idx
  on public.registrations (created_at desc);

-- Promo video (single active video; app keeps at most one row)
create table if not exists public.promo_videos (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Promo video',
  storage_path text not null,
  public_url text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Event date + venue (single row, managed from admin)
create table if not exists public.event_settings (
  id int primary key default 1 check (id = 1),
  event_date text not null default '2027-03-20T18:00:00',
  venue text not null default 'Venue name, City',
  updated_at timestamptz not null default now()
);

insert into public.event_settings (id, event_date, venue)
values (1, '2027-03-20T18:00:00', 'Venue name, City')
on conflict (id) do nothing;

-- Storage bucket for promo videos
insert into storage.buckets (id, name, public)
values ('promo-videos', 'promo-videos', true)
on conflict (id) do nothing;

-- Table privileges (required — RLS alone is not enough)
grant usage on schema public to anon, authenticated, service_role;
grant select, insert on table public.registrations to anon, authenticated, service_role;
grant all on table public.registrations to service_role;
grant select on table public.promo_videos to anon, authenticated, service_role;
grant all on table public.promo_videos to service_role;
grant select on table public.event_settings to anon, authenticated, service_role;
grant all on table public.event_settings to service_role;

-- RLS: service role bypasses RLS; anon/authenticated get limited access
alter table public.registrations enable row level security;
alter table public.promo_videos enable row level security;
alter table public.event_settings enable row level security;

-- Public can insert registrations (form submit via anon key is optional;
-- this app uses the service role on the server, so these policies are a safety net)
drop policy if exists "Anyone can insert registration" on public.registrations;
create policy "Anyone can insert registration"
  on public.registrations for insert
  with check (true);

drop policy if exists "Public can read promo video" on public.promo_videos;
create policy "Public can read promo video"
  on public.promo_videos for select
  using (true);

drop policy if exists "Public can read event settings" on public.event_settings;
create policy "Public can read event settings"
  on public.event_settings for select
  using (true);

-- Public read for promo video files
drop policy if exists "Public read promo videos" on storage.objects;
create policy "Public read promo videos"
  on storage.objects for select
  using (bucket_id = 'promo-videos');

-- Allow uploads into the bucket (signed upload URLs from the admin API use this)
drop policy if exists "Allow promo video uploads" on storage.objects;
create policy "Allow promo video uploads"
  on storage.objects for insert
  with check (bucket_id = 'promo-videos');

drop policy if exists "Allow promo video updates" on storage.objects;
create policy "Allow promo video updates"
  on storage.objects for update
  using (bucket_id = 'promo-videos');

drop policy if exists "Allow promo video deletes" on storage.objects;
create policy "Allow promo video deletes"
  on storage.objects for delete
  using (bucket_id = 'promo-videos');
