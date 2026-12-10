-- Run this once in Supabase → SQL Editor
-- Fixes: permission denied for table registrations / promo_videos

grant usage on schema public to anon, authenticated, service_role;

grant select, insert on table public.registrations to anon, authenticated, service_role;
grant all on table public.registrations to service_role;

grant select on table public.promo_videos to anon, authenticated, service_role;
grant all on table public.promo_videos to service_role;
