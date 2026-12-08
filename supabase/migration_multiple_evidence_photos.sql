-- ARUS: allow up to 3 evidence photos per Emergency Help Request and Community Flood Report.
-- Safe to run more than once. Existing photo_path values are preserved.

ALTER TABLE public.help_requests
  ADD COLUMN IF NOT EXISTS photo_paths text[] NOT NULL DEFAULT '{}';

ALTER TABLE public.incident_reports
  ADD COLUMN IF NOT EXISTS photo_paths text[] NOT NULL DEFAULT '{}';

-- Preserve compatibility with existing single-photo records.
UPDATE public.help_requests
SET photo_paths = ARRAY[photo_path]
WHERE photo_path IS NOT NULL
  AND COALESCE(array_length(photo_paths, 1), 0) = 0;

UPDATE public.incident_reports
SET photo_paths = ARRAY[photo_path]
WHERE photo_path IS NOT NULL
  AND COALESCE(array_length(photo_paths, 1), 0) = 0;
