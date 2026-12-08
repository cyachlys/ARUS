-- ARUS Help Requests + Alerts migration / RLS hardening
-- Run in Supabase SQL Editor after confirming profiles.role contains admin/user.

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.mark_user_safe()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  update public.profiles set safety_status = 'safe' where id = auth.uid();
  update public.help_requests set status = 'handled', handled_at = now(), note = 'Warga menyatakan sudah aman.'
    where user_id = auth.uid() and status = 'pending';
  return true;
end;
$$;
revoke execute on function public.mark_user_safe() from public;
grant execute on function public.mark_user_safe() to authenticated;

-- Remove old permissive policies from the starter/demo schema.
drop policy if exists "Allow anon all on alerts" on public.alerts;
drop policy if exists "Allow anon all on help_requests" on public.help_requests;

-- Alerts: signed-in residents can read; only admins can write.
drop policy if exists "Authenticated can read alerts" on public.alerts;
create policy "Authenticated can read alerts" on public.alerts for select to authenticated using (true);
drop policy if exists "Admins manage alerts" on public.alerts;
create policy "Admins manage alerts" on public.alerts for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Help requests: residents see their own, admins see all; residents can insert only for themselves.
drop policy if exists "Users submit own help requests" on public.help_requests;
create policy "Users submit own help requests" on public.help_requests for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "Users and admins read help requests" on public.help_requests;
create policy "Users and admins read help requests" on public.help_requests for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "Admins update help requests" on public.help_requests;
create policy "Admins update help requests" on public.help_requests for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Realtime publication membership is safe to repeat via exception handling.
do $$ begin alter publication supabase_realtime add table public.alerts; exception when duplicate_object then null; when others then null; end $$;
do $$ begin alter publication supabase_realtime add table public.help_requests; exception when duplicate_object then null; when others then null; end $$;

-- Profile access needed by the app's resident directory and self profile reads.
drop policy if exists "Allow anon all on profiles" on public.profiles;
drop policy if exists "Users read own profile and admins read all" on public.profiles;
create policy "Users read own profile and admins read all" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists "Users update own profile and admins update all" on public.profiles;
create policy "Users update own profile and admins update all" on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
