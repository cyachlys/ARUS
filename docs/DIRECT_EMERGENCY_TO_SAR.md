# ARUS Direct Emergency Flood Reports to SAR

## What changes
- User can mark a Community Flood Report as an immediate emergency.
- The report is still saved once in `public.incident_reports`.
- Admin continues to see every report and can verify/reject it.
- SAR can immediately see reports where `is_emergency = true`, even while `status = 'pending'`.
- Reports not marked emergency remain Admin-only until Admin forwards them (`sent_to_sar = true`).

## Install
1. Back up the database.
2. Run `supabase/migration_direct_emergency_to_sar.sql` in Supabase SQL Editor.
3. Replace the three source files in the matching paths:
   - `src/components/user/CommunityReportModal.jsx`
   - `src/lib/incidentReports.js`
   - `src/components/IncidentReportsPanel.jsx`
4. Keep your existing `.env`; do not replace it.
5. Run `npm run dev`.

## Test
1. Submit a normal flood report without checking the emergency box. Confirm Admin sees it and SAR does not.
2. Submit a test report with the emergency box checked. Confirm both Admin and SAR see the same report.
3. Confirm SAR sees the red emergency label while Admin still sees it as awaiting verification.
4. Verify/reject or forward the report from Admin and confirm the state is reflected after refresh.

The emergency checkbox should only be used when there is an immediate threat or residents need urgent assistance. It is a priority signal, not an automatic confirmation that the report is true.
