-- ARUS: direct SAR visibility for community flood reports marked emergency.
-- Additive migration: existing reports and statuses are preserved.
ALTER TABLE public.incident_reports
  ADD COLUMN IF NOT EXISTS is_emergency boolean NOT NULL DEFAULT false;

-- SAR can read reports explicitly forwarded by Admin OR marked emergency by the reporter.
DROP POLICY IF EXISTS incident_reports_select_access ON public.incident_reports;
CREATE POLICY incident_reports_select_access
ON public.incident_reports
FOR SELECT TO authenticated
USING (
  reporter_id = auth.uid()
  OR public.is_admin()
  OR (public.is_sar() AND (sent_to_sar = true OR is_emergency = true))
);

-- Ensure authenticated users can read their own reports; Admin-only updates remain unchanged.
GRANT SELECT, INSERT ON public.incident_reports TO authenticated;
