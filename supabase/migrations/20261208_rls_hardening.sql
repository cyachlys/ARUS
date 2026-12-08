-- ARUS RLS hardening (additive / policy-only; preserves existing application rows)
-- Run in Supabase SQL Editor as project database owner.
-- Aligns permissions with the current ARUS workflows:
--   * Residents create/read their own Emergency Help Requests.
--   * SAR reads rescue requests and updates only operational status/GPS fields.
--   * Admin resolves requests through the existing SECURITY DEFINER RPC.
--   * Community Flood Reports reach SAR only after Admin verifies and shares them.
--   * Only Admin can change shared sensor thresholds.

BEGIN;

-- Role helpers are SECURITY DEFINER to avoid recursive profiles RLS evaluation.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id::text = auth.uid()::text AND p.role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_sar()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id::text = auth.uid()::text AND p.role = 'sar'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_sar() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin(), public.is_sar() TO authenticated;

-- ---------------------------------------------------------------------------
-- Emergency Help Requests
-- ---------------------------------------------------------------------------
ALTER TABLE public.help_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public.help_requests FROM anon, authenticated;
GRANT SELECT ON TABLE public.help_requests TO authenticated;
GRANT INSERT (
  user_id, user_name, user_phone, area, rt, needs, notes, timestamp, status,
  address, latitude, longitude, photo_path, photo_paths, people_count, special_needs
) ON TABLE public.help_requests TO authenticated;
-- SAR can update only the operational fields used by SARDashboard.
GRANT UPDATE (
  status, assigned_at, en_route_at, in_progress_at, handled_at, handled_by,
  sar_latitude, sar_longitude, sar_location_updated_at
) ON TABLE public.help_requests TO authenticated;

DO $$
DECLARE pol record;
BEGIN
  FOR pol IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'help_requests'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.help_requests', pol.policyname);
  END LOOP;
END $$;

CREATE POLICY help_requests_resident_insert_own_pending
ON public.help_requests FOR INSERT TO authenticated
WITH CHECK (
  user_id::text = auth.uid()::text
  AND status = 'pending'
  AND handled_by IS NULL
  AND handled_at IS NULL
  AND sar_latitude IS NULL
  AND sar_longitude IS NULL
  AND sar_location_updated_at IS NULL
);

CREATE POLICY help_requests_select_owner_admin_sar
ON public.help_requests FOR SELECT TO authenticated
USING (
  user_id::text = auth.uid()::text
  OR public.is_admin()
  OR public.is_sar()
);

CREATE POLICY help_requests_sar_update_operational
ON public.help_requests FOR UPDATE TO authenticated
USING (public.is_sar() AND status <> 'handled')
WITH CHECK (
  public.is_sar()
  AND status IN ('pending', 'assigned', 'on_the_way', 'in_progress', 'handled')
);

-- Admin resolution remains through admin_resolve_help_request() (SECURITY DEFINER).
-- Residents mark themselves safe through mark_user_safe() (SECURITY DEFINER).

-- ---------------------------------------------------------------------------
-- Community Flood Reports (not rescue tasks)
-- ---------------------------------------------------------------------------
ALTER TABLE public.incident_reports ENABLE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public.incident_reports FROM anon, authenticated;
GRANT SELECT ON TABLE public.incident_reports TO authenticated;
GRANT INSERT (
  reporter_id, reporter_name, reporter_phone, area, rt, address, latitude,
  longitude, water_level_cm, description, photo_path, photo_paths,
  status, sent_to_sar, is_emergency, created_at
) ON TABLE public.incident_reports TO authenticated;
GRANT UPDATE (status, sent_to_sar, verified_at, shared_with_sar_at)
  ON TABLE public.incident_reports TO authenticated;

DO $$
DECLARE pol record;
BEGIN
  FOR pol IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'incident_reports'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.incident_reports', pol.policyname);
  END LOOP;
END $$;

CREATE POLICY incident_reports_insert_own_pending
ON public.incident_reports FOR INSERT TO authenticated
WITH CHECK (
  reporter_id::text = auth.uid()::text
  AND status = 'pending'
  AND sent_to_sar = false
);

CREATE POLICY incident_reports_select_owner_admin_or_shared_sar
ON public.incident_reports FOR SELECT TO authenticated
USING (
  reporter_id::text = auth.uid()::text
  OR public.is_admin()
  OR (public.is_sar() AND status = 'verified' AND sent_to_sar = true)
);

CREATE POLICY incident_reports_admin_update_only
ON public.incident_reports FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------------------------------------------------------------------------
-- Thresholds: authenticated roles may read; Admin alone may write.
-- ---------------------------------------------------------------------------
ALTER TABLE public.thresholds ENABLE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public.thresholds FROM anon, authenticated;
GRANT SELECT ON TABLE public.thresholds TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.thresholds TO authenticated;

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

CREATE POLICY thresholds_admin_manage
ON public.thresholds FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------------------------------------------------------------------------
-- Evidence storage: owners/admins can read their evidence; SAR can read
-- only evidence attached to a rescue request or a verified/shared report.
-- Upload remains restricted to the caller's own UUID folder.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS arus_evidence_upload_own ON storage.objects;
DROP POLICY IF EXISTS arus_evidence_read_owner_admin_sar ON storage.objects;
DROP POLICY IF EXISTS arus_evidence_read_scoped ON storage.objects;

CREATE POLICY arus_evidence_upload_own
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'arus-evidence'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY arus_evidence_read_scoped
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'arus-evidence'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR public.is_admin()
    OR (
      public.is_sar()
      AND (
        EXISTS (
          SELECT 1 FROM public.help_requests hr
          WHERE hr.photo_path = name OR name = ANY(COALESCE(hr.photo_paths, ARRAY[]::text[]))
        )
        OR EXISTS (
          SELECT 1 FROM public.incident_reports ir
          WHERE ir.status = 'verified' AND ir.sent_to_sar = true
            AND (ir.photo_path = name OR name = ANY(COALESCE(ir.photo_paths, ARRAY[]::text[])))
        )
      )
    )
  )
);

COMMIT;

-- Notes:
-- 1) The legacy is_emergency column may remain for compatibility, but it no
--    longer grants SAR visibility. Only verified + sent_to_sar reports are shown.
-- 2) Existing rows are not deleted or rewritten.
-- 3) The thresholds table remains protected even though the current UI stores
--    threshold preferences locally; syncing thresholds to Supabase is a separate
--    feature and is intentionally not changed by this security patch.
