# ARUS RLS Hardening Patch

## Contents
- `supabase/migrations/20261208_rls_hardening.sql`

## Apply
1. Back up the Supabase project first (recommended).
2. Open Supabase Dashboard → SQL Editor.
3. Paste and run `20261208_rls_hardening.sql` as the project database owner.
4. Confirm the query completes successfully before testing the app.

## Important behavior
- Residents can create a pending Emergency Help Request and read only their own request.
- Admin can read all help requests and resolves them through the existing `admin_resolve_help_request()` RPC.
- SAR can read rescue requests and update only status/progress/GPS operational columns.
- Community Flood Reports are visible to SAR only when `status = 'verified'` and `sent_to_sar = true`. The legacy `is_emergency` flag no longer bypasses Admin validation.
- Authenticated users can read thresholds; only Admin can write them.
- SAR evidence access is scoped to evidence attached to rescue requests or verified/shared reports.

## Test checklist
- User: submit a help request; verify own request appears; try to read another user's request (must be denied/hidden).
- User: submit a Community Flood Report; verify it is pending and not visible to SAR.
- Admin: view/verify/reject a community report; share verified report with SAR.
- SAR: verify only verified/shared community reports appear; confirm rescue request status and GPS updates still work.
- Admin: resolve a help request; confirm existing Admin resolve flow still works.
- SAR/User: confirm direct threshold writes are denied; Admin threshold write is allowed at the database policy level.

## Rollback
There is no automatic rollback script because the migration deliberately replaces existing policies and privileges. If rollback is needed, restore the project backup or ask for a tailored rollback after checking the live policy state.
