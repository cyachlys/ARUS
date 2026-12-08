-- ARUS: SAR live GPS tracking + resident emergency progress
-- Safe additive migration: existing help_requests rows and photos are preserved.

ALTER TABLE public.help_requests
  ADD COLUMN IF NOT EXISTS assigned_at timestamptz,
  ADD COLUMN IF NOT EXISTS en_route_at timestamptz,
  ADD COLUMN IF NOT EXISTS in_progress_at timestamptz,
  ADD COLUMN IF NOT EXISTS sar_latitude double precision,
  ADD COLUMN IF NOT EXISTS sar_longitude double precision,
  ADD COLUMN IF NOT EXISTS sar_location_updated_at timestamptz;

-- Extend the existing workflow without removing its current statuses.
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
    ADD CONSTRAINT help_requests_status_tracking_check
    CHECK (status IN ('pending', 'assigned', 'on_the_way', 'in_progress', 'handled'));
END $$;

-- Keep the existing authenticated user/SAR policies. The app already uses
-- own-row SELECT for residents and SAR UPDATE permissions for mission status.
GRANT SELECT, UPDATE ON TABLE public.help_requests TO authenticated;

COMMENT ON COLUMN public.help_requests.sar_latitude IS 'Latest explicitly shared SAR device latitude for this active help request';
COMMENT ON COLUMN public.help_requests.sar_longitude IS 'Latest explicitly shared SAR device longitude for this active help request';
COMMENT ON COLUMN public.help_requests.sar_location_updated_at IS 'Timestamp of the latest SAR GPS update; use to detect stale locations';

-- Realtime is already enabled for help_requests in the ARUS setup. This block
-- makes the migration safe if publication membership is missing.
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.help_requests;
EXCEPTION WHEN duplicate_object THEN NULL;
WHEN others THEN NULL;
END $$;
