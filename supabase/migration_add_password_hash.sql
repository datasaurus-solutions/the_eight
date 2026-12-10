-- Run once in Supabase SQL Editor if registrations already exists without password_hash
alter table public.registrations
  add column if not exists password_hash text;
