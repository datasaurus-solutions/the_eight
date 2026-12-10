-- Run once in Supabase → SQL Editor
-- Stores event date + venue managed from admin (shown on user site)

create table if not exists public.event_settings (
  id int primary key default 1 check (id = 1),
  event_date text not null default '2027-03-20T18:00:00',
  venue text not null default 'Venue name, City',
  updated_at timestamptz not null default now()
);

insert into public.event_settings (id, event_date, venue)
values (1, '2027-03-20T18:00:00', 'Venue name, City')
on conflict (id) do nothing;

grant usage on schema public to anon, authenticated, service_role;
grant select on table public.event_settings to anon, authenticated, service_role;
grant all on table public.event_settings to service_role;

alter table public.event_settings enable row level security;

drop policy if exists "Public can read event settings" on public.event_settings;
create policy "Public can read event settings"
  on public.event_settings for select
  using (true);
