-- ARUS: Community Flood Reports are preparedness information, not rescue missions.
-- Run once in Supabase SQL Editor after the existing Community Reports migration.
-- Existing reports and Emergency Help Request records are preserved.

ALTER TABLE public.incident_reports
  ADD COLUMN IF NOT EXISTS shared_with_sar_at timestamptz;

CREATE INDEX IF NOT EXISTS incident_reports_verified_sar_idx
  ON public.incident_reports(status, sent_to_sar, created_at DESC);

-- A SAR account may read only reports that Admin has verified and explicitly shared.
DROP POLICY IF EXISTS incident_reports_select_access ON public.incident_reports;
CREATE POLICY incident_reports_select_access ON public.incident_reports
  FOR SELECT TO authenticated
  USING (
    reporter_id = auth.uid()
    OR public.is_admin()
    OR (public.is_sar() AND status = 'verified' AND sent_to_sar = true)
  );

GRANT SELECT, INSERT, UPDATE ON public.incident_reports TO authenticated;
