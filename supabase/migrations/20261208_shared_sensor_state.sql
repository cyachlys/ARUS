-- ARUS shared sensor state: authenticated users may read, Admin may write.
-- The app uses Supabase Auth and profiles.id matches auth.uid().

insert into public.sensor_state (id, water_level, is_raining, last_updated)
values (1, 95, false, now())
on conflict (id) do nothing;

alter table public.sensor_state enable row level security;

drop policy if exists "Allow anon all on sensor_state" on public.sensor_state;
drop policy if exists "Authenticated users can read sensor state" on public.sensor_state;
drop policy if exists "Admins can insert sensor state" on public.sensor_state;
drop policy if exists "Admins can update sensor state" on public.sensor_state;

create policy "Authenticated users can read sensor state"
on public.sensor_state for select to authenticated
using (true);

create policy "Admins can insert sensor state"
on public.sensor_state for insert to authenticated
with check (
  exists (
    select 1 from public.profiles p
    where p.id::text = auth.uid()::text and p.role = 'admin'
  )
);

create policy "Admins can update sensor state"
on public.sensor_state for update to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id::text = auth.uid()::text and p.role = 'admin'
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id::text = auth.uid()::text and p.role = 'admin'
  )
);

grant select on public.sensor_state to authenticated;
grant insert, update on public.sensor_state to authenticated;

-- Enable Realtime delivery if it is not already enabled.
do $$
begin
  alter publication supabase_realtime add table public.sensor_state;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;
