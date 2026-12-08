-- ARUS Evacuation Shelters -> Supabase migration
-- Safe to run more than once. Does not delete or overwrite existing shelter rows.
-- Existing browser-local shelters are imported once by the app using
-- ON CONFLICT (id) DO NOTHING; Supabase rows remain authoritative.

BEGIN;

CREATE TABLE IF NOT EXISTS public.shelters (
  id text PRIMARY KEY,
  name text NOT NULL,
  area text NOT NULL DEFAULT 'RW 03',
  address text NOT NULL,
  capacity integer NOT NULL DEFAULT 100,
  elevation text,
  contact text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.shelters ALTER COLUMN area SET DEFAULT 'RW 03';

ALTER TABLE public.shelters ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.shelters TO authenticated;

-- Remove previous shelter policies so there is no leftover anonymous write access.
DO $$
DECLARE pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'shelters'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.shelters', pol.policyname);
  END LOOP;
END
$$;

-- All signed-in app roles can view evacuation locations.
CREATE POLICY "shelters_read_authenticated"
ON public.shelters
FOR SELECT
TO authenticated
USING (true);

-- Only an authenticated admin can create, edit, or delete shelters.
CREATE POLICY "shelters_admin_manage"
ON public.shelters
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.shelters;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN undefined_object THEN NULL;
END
$$;

COMMIT;
