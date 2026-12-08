-- ARUS: secure profiles access without changing existing profile rows.
-- Run in Supabase SQL Editor as the project database owner.

BEGIN;

-- Remove broad table privileges from client roles. Keep postgres/service_role untouched.
REVOKE ALL PRIVILEGES ON TABLE public.profiles FROM anon;
REVOKE ALL PRIVILEGES ON TABLE public.profiles FROM authenticated;

-- Authenticated clients may read rows permitted by RLS and update only
-- non-privileged profile fields. They cannot change role/title_role,
-- safety_status, consent, id, email, or registration metadata directly.
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT UPDATE (name, phone, area, rt, needs)
  ON TABLE public.profiles TO authenticated;

-- Rebuild profiles policies to remove overlapping/legacy policies.
DO $$
DECLARE pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.profiles', pol.policyname);
  END LOOP;
END
$$;

CREATE POLICY profiles_select_self_or_admin
ON public.profiles
FOR SELECT
TO authenticated
USING (id = auth.uid() OR public.is_admin());

CREATE POLICY profiles_update_self_or_admin_safe_fields
ON public.profiles
FOR UPDATE
TO authenticated
USING (id = auth.uid() OR public.is_admin())
WITH CHECK (id = auth.uid() OR public.is_admin());

-- Admin-only resolution RPC. This keeps safety_status updates out of direct
-- client UPDATE privileges while preserving the existing Admin workflow.
CREATE OR REPLACE FUNCTION public.admin_resolve_help_request(
  p_request_id text,
  p_admin_name text DEFAULT 'Pengurus RT/RW'
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_user_id uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  SELECT hr.user_id
    INTO v_user_id
  FROM public.help_requests AS hr
  WHERE hr.id = p_request_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  UPDATE public.help_requests
  SET status = 'handled',
      handled_by = COALESCE(NULLIF(p_admin_name, ''), 'Pengurus RT/RW'),
      handled_at = now()
  WHERE id = p_request_id;

  IF v_user_id IS NOT NULL THEN
    UPDATE public.profiles
    SET safety_status = 'safe'
    WHERE id = v_user_id;
  END IF;

  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_resolve_help_request(text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_resolve_help_request(text, text) FROM anon;
GRANT EXECUTE ON FUNCTION public.admin_resolve_help_request(text, text) TO authenticated;

COMMIT;

-- Registration trigger handle_new_user() is intentionally unchanged.
-- Its SECURITY DEFINER function continues creating profiles on auth.users INSERT.
