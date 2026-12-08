# ARUS — Multiple Evidence Photos

## What changed
- Emergency Help Request and Community Flood Report accept up to 3 images per submission.
- Each image is limited to 8 MB and must be an image file.
- Users can remove a selected preview before submitting.
- After submission, the UI provides no photo removal action; uploaded evidence is retained as part of the submitted record.
- `photo_path` remains populated with the first image for backward compatibility. New code also writes all image paths to `photo_paths`.
- Admin and SAR views display all available evidence photos, including legacy single-photo records.
- If database insertion fails after upload, the app attempts to clean up uploaded files; cleanup is best-effort and does not affect the reported submission error.

## Installation
1. Back up the Supabase database.
2. In Supabase SQL Editor, run `supabase/migration_multiple_evidence_photos.sql`.
3. Replace the corresponding project source files with this ZIP's files. Keep your own `.env` file; it is intentionally not included.
4. Run `npm install` if dependencies need restoring, then `npm run dev`.

## Test checklist
1. Submit an Emergency Help Request with 1, 2, and 3 photos.
2. Confirm a fourth photo cannot be selected and that a selected photo can be removed before submission.
3. Submit and confirm all photos appear in Admin and SAR.
4. Repeat for Community Flood Report and confirm all photos appear in Admin; after forwarding, confirm SAR sees them.
5. Refresh the app and confirm submitted photos remain visible.
6. Confirm older records with only `photo_path` still display.

The migration preserves existing `photo_path` values and backfills `photo_paths` for existing records.
