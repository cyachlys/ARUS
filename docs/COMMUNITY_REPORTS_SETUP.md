# ARUS Community Flood Report Workflow

## Workflow
1. User submits a Community Flood Report with the observed condition, address, optional GPS, water-depth estimate, and up to three photos.
2. The report is saved with `status = pending` and `sent_to_sar = false`.
3. Admin reviews the report and either verifies or rejects it.
4. Only after verification, Admin may choose **Bagikan Info Kesiapsiagaan ke SAR**. This sets `sent_to_sar = true` and records `shared_with_sar_at`.
5. SAR sees verified, shared reports as read-only preparedness information. These reports are not rescue missions and do not create or change Emergency Help Requests.

## Important separation
- **Community Flood Report:** community observation -> Admin validation -> optional sharing to SAR for preparedness.
- **Emergency Help Request:** direct request for rescue/evacuation -> SAR accepts and updates its rescue progress.

SAR should respond to rescue requests only through Emergency Help Request. Community reports are situational awareness, not automatic rescue tasks.

## Setup
1. Back up your Supabase database.
2. Run `supabase/migration_community_reports.sql` in Supabase SQL Editor. The migration is safe to re-run for the added timestamp column and policies.
3. Replace the source files from this patch in their matching paths. Keep your `.env` and `node_modules`.
4. Run `npm run dev`.

## Test checklist
1. As User, submit a normal Community Flood Report.
2. Confirm Admin sees it as **Menunggu verifikasi**.
3. Confirm SAR cannot see it yet.
4. As Admin, click **Verifikasi Laporan**. Confirm it is verified but still not visible to SAR.
5. As Admin, click **Bagikan Info Kesiapsiagaan ke SAR**.
6. Confirm SAR can now see the report, location, water-depth estimate, and photos, with a note that it is preparedness information only.
7. Confirm SAR has no accept/start/complete rescue controls on this report.
8. Separately submit an Emergency Help Request and confirm the existing SAR assignment, status progress, and GPS tracking still work unchanged.
