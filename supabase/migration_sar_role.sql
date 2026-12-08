-- ARUS SAR role integration
-- Schema/policy changes only: this script does NOT delete or rewrite existing rows.
-- Review the role/status check constraints in your live database before running.

BEGIN;

-- Extend an existing profiles.role CHECK constraint to include the SAR role.
-- Existing role values are retained; only the allowed set is expanded.
DO $$
DECLARE c RECORD;
BEGIN
  FOR c IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.profiles'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%role%'
  LOOP
    EXECUTE format('ALTER TABLE public.profiles DROP CONSTRAINT %I', c.conname);
  END LOOP;
  ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_role_allowed_check
    CHECK (role IN ('admin', 'user', 'sar'));
END $$;

-- Preserve existing statuses while allowing SAR workflow statuses.
DO $$
DECLARE c RECORD;
BEGIN
  FOR c IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.help_requests'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%status%'
  LOOP
    EXECUTE format('ALTER TABLE public.help_requests DROP CONSTRAINT %I', c.conname);
  END LOOP;
  ALTER TABLE public.help_requests
    ADD CONSTRAINT help_requests_status_allowed_check
    CHECK (status IN ('pending', 'assigned', 'in_progress', 'handled'));
END $$;

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, UPDATE ON TABLE public.help_requests TO authenticated;
GRANT SELECT ON TABLE public.alerts TO authenticated;

DROP POLICY IF EXISTS "help_requests_select_sar" ON public.help_requests;
CREATE POLICY "help_requests_select_sar"
ON public.help_requests FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.profiles p
  WHERE p.id = auth.uid() AND p.role = 'sar'
));

DROP POLICY IF EXISTS "help_requests_update_sar" ON public.help_requests;
CREATE POLICY "help_requests_update_sar"
ON public.help_requests FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.profiles p
  WHERE p.id = auth.uid() AND p.role = 'sar'
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.profiles p
  WHERE p.id = auth.uid() AND p.role = 'sar'
));

DROP POLICY IF EXISTS "alerts_select_authenticated" ON public.alerts;
CREATE POLICY "alerts_select_authenticated"
ON public.alerts FOR SELECT TO authenticated USING (true);

COMMIT;
