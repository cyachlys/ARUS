-- ARUS Web Push subscriptions (Android + iOS Home Screen web app)
create extension if not exists pgcrypto;

-- Run in Supabase SQL Editor or apply with Supabase CLI.

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_push_subscriptions_user_id
  on public.push_subscriptions(user_id);

alter table public.push_subscriptions enable row level security;

-- Only authenticated resident accounts may manage their own device subscriptions.
drop policy if exists "Residents read own push subscriptions" on public.push_subscriptions;
create policy "Residents read own push subscriptions"
  on public.push_subscriptions for select to authenticated
  using (
    user_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()::text and p.role = 'user'
    )
  );

drop policy if exists "Residents register own push subscriptions" on public.push_subscriptions;
create policy "Residents register own push subscriptions"
  on public.push_subscriptions for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()::text and p.role = 'user'
    )
  );

drop policy if exists "Residents update own push subscriptions" on public.push_subscriptions;
create policy "Residents update own push subscriptions"
  on public.push_subscriptions for update to authenticated
  using (
    user_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()::text and p.role = 'user'
    )
  )
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()::text and p.role = 'user'
    )
  );

drop policy if exists "Residents remove own push subscriptions" on public.push_subscriptions;
create policy "Residents remove own push subscriptions"
  on public.push_subscriptions for delete to authenticated
  using (
    user_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()::text and p.role = 'user'
    )
  );

comment on table public.push_subscriptions is
  'Web Push endpoints opted in by ARUS resident users. Private keys are never stored here; only browser subscription public material is stored.';
