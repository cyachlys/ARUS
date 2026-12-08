-- ARUS shared thresholds: Supabase is the single source of truth.
-- Run in Supabase SQL Editor as project database owner.
-- Requires public.is_admin() from 20261208_rls_hardening.sql.

BEGIN;

ALTER TABLE public.thresholds ENABLE ROW LEVEL SECURITY;

-- Ensure a single valid row exists without overwriting existing Admin settings.
INSERT INTO public.thresholds (id, waspada, siaga, bahaya, updated_at)
VALUES (1, 150, 200, 250, now())
ON CONFLICT (id) DO NOTHING;

-- Enforce valid values at database level as well as in the UI.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.thresholds'::regclass
      AND conname = 'thresholds_values_positive_range'
  ) THEN
    ALTER TABLE public.thresholds
      ADD CONSTRAINT thresholds_values_positive_range
      CHECK (
        waspada BETWEEN 1 AND 1000
        AND siaga BETWEEN 1 AND 1000
        AND bahaya BETWEEN 1 AND 1000
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.thresholds'::regclass
      AND conname = 'thresholds_order_valid'
  ) THEN
    ALTER TABLE public.thresholds
      ADD CONSTRAINT thresholds_order_valid
      CHECK (waspada < siaga AND siaga < bahaya);
  END IF;
END $$;

REVOKE ALL PRIVILEGES ON TABLE public.thresholds FROM anon, authenticated;
GRANT SELECT ON TABLE public.thresholds TO authenticated;
GRANT INSERT, UPDATE ON TABLE public.thresholds TO authenticated;

DO $$
DECLARE pol record;
BEGIN
  FOR pol IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'thresholds'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.thresholds', pol.policyname);
  END LOOP;
END $$;

CREATE POLICY thresholds_read_authenticated
ON public.thresholds FOR SELECT TO authenticated
USING (true);

CREATE POLICY thresholds_admin_insert
ON public.thresholds FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

CREATE POLICY thresholds_admin_update
ON public.thresholds FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.thresholds;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN undefined_object THEN NULL;
END $$;

COMMIT;
