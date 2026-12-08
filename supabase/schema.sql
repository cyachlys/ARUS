-- ============================================================================
-- ARUS — Supabase PostgreSQL Schema, RLS Policies, Realtime & Seed Data
-- ============================================================================
-- Run this entire script in your Supabase Dashboard -> SQL Editor -> New Query.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. PROFILES (Residents & RW Admins)
create table if not exists public.profiles (
  id text primary key,
  name text not null,
  title_role text not null default 'Warga',
  phone text unique not null,
  email text unique,
  password_hash text not null,
  role text not null default 'user' check (role in ('admin', 'user')),
  area text not null default 'RW 03',
  rt text not null default 'RT 01',
  needs jsonb not null default '{"elderlyOrDisabled": false, "noSmartphone": false}'::jsonb,
  safety_status text not null default 'safe' check (safety_status in ('safe', 'needs_help')),
  consent jsonb,
  registered_at timestamptz not null default now()
);

-- 2. SENSOR STATE (Singleton row id = 1)
create table if not exists public.sensor_state (
  id integer primary key default 1 check (id = 1),
  water_level integer not null default 95,
  is_raining boolean not null default false,
  last_updated timestamptz not null default now()
);

-- 3. THRESHOLDS (Singleton row id = 1)
create table if not exists public.thresholds (
  id integer primary key default 1 check (id = 1),
  waspada integer not null default 150,
  siaga integer not null default 200,
  bahaya integer not null default 250,
  updated_at timestamptz not null default now()
);

-- 4. SHELTERS (Evacuation Points)
create table if not exists public.shelters (
  id text primary key,
  name text not null,
  area text not null,
  address text not null,
  capacity integer not null default 100,
  elevation text,
  contact text,
  notes text,
  created_at timestamptz not null default now()
);

-- 5. ALERTS (Broadcasts & Threshold Escalation Logs)
create table if not exists public.alerts (
  id text primary key,
  timestamp timestamptz not null default now(),
  level text not null,
  water_level integer not null,
  title_id text not null,
  message_id text not null,
  title_en text,
  message_en text,
  shelter text,
  recipients_total integer not null default 0,
  routed_special integer not null default 0
);

-- 6. HELP REQUESTS ("Saya Aman" & "Butuh Bantuan")
create table if not exists public.help_requests (
  id text primary key,
  user_id text references public.profiles(id) on delete cascade,
  user_name text not null,
  user_phone text not null,
  area text not null,
  rt text not null default 'RT 01',
  needs jsonb not null default '{}'::jsonb,
  notes text,
  timestamp timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'handled')),
  handled_by text,
  handled_at timestamptz,
  note text
);

-- Indexes for common queries
create index if not exists idx_alerts_timestamp on public.alerts (timestamp desc);
create index if not exists idx_help_requests_status_ts on public.help_requests (status, timestamp desc);
create index if not exists idx_profiles_role on public.profiles (role);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
-- Note: For this community prototype, policies allow anon client access so
-- phone-based login, quick demo role-switching, and live IoT simulation work
-- immediately. For strict production hardening, migrate auth to Supabase Auth
-- and scope policies to auth.uid().

alter table public.profiles enable row level security;
alter table public.sensor_state enable row level security;
alter table public.thresholds enable row level security;
alter table public.shelters enable row level security;
alter table public.alerts enable row level security;
alter table public.help_requests enable row level security;

drop policy if exists "Allow anon all on profiles" on public.profiles;
create policy "Allow anon all on profiles" on public.profiles
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow anon all on sensor_state" on public.sensor_state;
create policy "Allow anon all on sensor_state" on public.sensor_state
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow anon all on thresholds" on public.thresholds;
create policy "Allow anon all on thresholds" on public.thresholds
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow anon all on shelters" on public.shelters;
create policy "Allow anon all on shelters" on public.shelters
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow anon all on alerts" on public.alerts;
create policy "Allow anon all on alerts" on public.alerts
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow anon all on help_requests" on public.help_requests;
create policy "Allow anon all on help_requests" on public.help_requests
  for all to anon, authenticated using (true) with check (true);

-- ============================================================================
-- REALTIME PUBLICATION
-- ============================================================================
do $$
begin
  alter publication supabase_realtime add table public.profiles;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.sensor_state;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.thresholds;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.shelters;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.alerts;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.help_requests;
exception when duplicate_object then null;
end $$;

-- ============================================================================
-- SEED DATA (Matches ARUS prototype defaults)
-- ============================================================================

insert into public.sensor_state (id, water_level, is_raining, last_updated)
values (1, 95, false, now())
on conflict (id) do nothing;

insert into public.thresholds (id, waspada, siaga, bahaya)
values (1, 150, 200, 250)
on conflict (id) do nothing;

insert into public.shelters (id, name, area, address, capacity, elevation, contact, notes)
values
  ('shelter-1', 'Masjid Jami Al-Ikhlas RW 03', 'RW 03', 'Jl. Melati Bahagia No. 45', 180, '+22 mdpl', 'Pak RT 02 (0812-3456-7890)', 'Lantai 2 luas, air bersih, pengeras suara aktif.'),
  ('shelter-2', 'SDN 01 Harapan Bangsa', 'RW 01 & RW 02', 'Jl. Raya Sungai Asri No. 12', 250, '+18 mdpl', 'Pak Hartono (0812-8899-0011)', 'Dapur umum, pos medis darurat, toilet ramah lansia.'),
  ('shelter-3', 'Balai Warga RW 03', 'RW 03', 'Kompleks Balai RW 03 RT 02', 120, '+19 mdpl', 'Ibu Sri (0818-4455-6677)', 'Posko pangan balita dan lansia.')
on conflict (id) do nothing;

-- Password hashes match src/utils/crypto.js (SHA-256 of password + 'EFW_PROTOTYPE_SALT_2026')
insert into public.profiles (id, name, title_role, phone, email, password_hash, role, area, rt, needs, safety_status, registered_at)
values
  (
    'usr-admin-01',
    'Pak Budi Santoso',
    'Ketua RW 03',
    '081122334455',
    'budi@arus.id',
    encode(digest('admin123EFW_PROTOTYPE_SALT_2026', 'sha256'), 'hex'),
    'admin',
    'RW 03',
    'RT 02',
    '{"elderlyOrDisabled": false, "noSmartphone": false}'::jsonb,
    'safe',
    '2026-11-20T08:00:00.000Z'
  ),
  (
    'usr-resident-01',
    'Ibu Siti Khodijah',
    'Warga Lansia',
    '081234567890',
    'siti@arus.id',
    encode(digest('warga123EFW_PROTOTYPE_SALT_2026', 'sha256'), 'hex'),
    'user',
    'RW 03',
    'RT 04',
    '{"elderlyOrDisabled": true, "noSmartphone": true}'::jsonb,
    'safe',
    '2026-11-20T08:30:00.000Z'
  ),
  (
    'usr-resident-02',
    'Pak Joko Sutrisno',
    'Pedagang Kelontong',
    '085711223344',
    'joko@arus.id',
    encode(digest('warga123EFW_PROTOTYPE_SALT_2026', 'sha256'), 'hex'),
    'user',
    'RW 01',
    'RT 01',
    '{"elderlyOrDisabled": false, "noSmartphone": true}'::jsonb,
    'safe',
    '2026-11-21T09:00:00.000Z'
  ),
  (
    'usr-resident-03',
    'Mbah Hardjo Suwarno',
    'Warga Tunanetra',
    '081399887766',
    'hardjo@arus.id',
    encode(digest('warga123EFW_PROTOTYPE_SALT_2026', 'sha256'), 'hex'),
    'user',
    'RW 02',
    'RT 03',
    '{"elderlyOrDisabled": true, "noSmartphone": false}'::jsonb,
    'safe',
    '2026-11-22T10:00:00.000Z'
  )
on conflict (id) do nothing;

insert into public.alerts (id, timestamp, level, water_level, title_id, message_id, title_en, message_en, shelter, recipients_total, routed_special)
values
  (
    'alt-initial-01',
    now() - interval '2 hours',
    'WASPADA',
    165,
    'WASPADA: Air naik 165 cm.',
    'Air mulai naik. Amankan surat berharga dan obat keluarga.',
    'WATCH: Water rising to 165 cm.',
    'Water is rising. Secure vital documents and family medicines.',
    'Masjid Jami Al-Ikhlas RW 03',
    4,
    3
  )
on conflict (id) do nothing;
