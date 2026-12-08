# ARUS — Deployment Preparation

This guide is a deployment checklist, not proof that the live deployment has passed. Complete each check against the actual Supabase project and hosting account.

## 1. Clean source package

Before sharing or committing the project:
- Exclude `.env`, `.env.local`, `.env.*.local`.
- Exclude `node_modules/` and `dist/`.
- Keep `package.json` and `package-lock.json`.
- Keep source files, `supabase/` migrations and documentation.
- Confirm `.gitignore` includes the exclusions above.

The reviewed upload contained `.env`, `node_modules/` and `dist/`. The `.env` file was not copied into this documentation pack. Do not include it in future ZIPs.

## 2. Environment variables

Set these variables locally and in the hosting provider:

| Variable | Value |
|---|---|
| `VITE_SUPABASE_URL` | Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase publishable/anon key |

Important:
- These values are embedded into the browser bundle because they use the `VITE_` prefix.
- Use only the public publishable/anon key, never the service-role key.
- Do not paste secrets into source files, screenshots, public repositories, or support chats.
- After changing hosting environment variables, rebuild/redeploy the frontend.

## 3. Supabase project readiness

Check the intended production Supabase project:
- Authentication is enabled and signup/email-confirmation behavior is configured as intended.
- Authentication Site URL and allowed redirect URLs include the deployed app domain(s).
- Required tables, functions, indexes, constraints and RLS policies exist.
- Required Realtime tables are enabled where the app subscribes to changes.
- Storage bucket `arus-evidence` exists and its upload/read policies match the current RLS design.
- Test accounts have the correct `profiles.role` values (`user`, `admin`, `sar`).
- No client-facing account has service-role privileges.

### Migration caution

The repository contains historical and incremental SQL files. Do not run every SQL file again as a batch on an existing project. Some migrations replace policies or assume earlier tables/functions already exist.

For the already-used project, compare its applied schema/policies with these current migration files and apply only migrations that are genuinely missing. In particular, the shared-threshold migration depends on `public.is_admin()` from the RLS hardening migration. Apply migrations using the Supabase SQL Editor as the database owner, and verify each result before proceeding.

Relevant current migration files include:
- `supabase/migrations/20261202_secure_profiles.sql`
- `supabase/migrations/20261208_rls_hardening.sql`
- `supabase/migrations/20261208_shared_sensor_state.sql`
- `supabase/migrations/20261208_shared_thresholds.sql`
- `supabase/migration_community_reports_preparedness.sql`
- `supabase/migration_sar_live_tracking.sql`
- `supabase/migration_shelters_supabase.sql`
- `supabase/migration_multiple_evidence_photos.sql`

The list above is a reference, not a safe one-click execution order. Confirm prerequisites and current database state first.

## 4. Build and deploy

From a clean checkout on the target operating system:

```bash
npm ci
npm run build
npm run preview
```

Expected Vite output is a generated `dist/` directory. Deploy the contents of `dist/` using the hosting provider's Vite/static-site instructions.

Typical settings:
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm ci`

Do not upload `node_modules/` or `.env` as deployment artifacts.

## 5. Production smoke test

Run the checklist in [TESTING_CURRENT.md](TESTING_CURRENT.md) against the deployed domain, not only localhost.

At minimum verify:
- User/Admin/SAR sign-in and role routing.
- User can submit their own emergency request and cannot read another user's request.
- SAR can accept and progress rescue requests; GPS sharing is permission-based and may pause when the browser is backgrounded.
- Community reports remain separate from rescue requests; SAR sees only verified and explicitly shared reports.
- Admin threshold updates persist in Supabase and synchronize to other sessions.
- Sensor state, alerts and shelters synchronize and remain accessible according to role.
- Evidence photos are visible only to authorized roles.
- Logout confirmation and logout behavior work.
- No critical browser-console errors or failed Supabase requests.

## 6. Operational limitations to disclose

- BMKG panel is a forecast/information source; it is not a live river water-level sensor.
- Browser GPS depends on permission, device accuracy, network connectivity and the SAR dashboard remaining active. Mobile browsers may suspend location updates in the background.
- Browser audio/notifications depend on user permission and browser/device policies.
- This application should support, not replace, official emergency services and local responder instructions.

## 7. Release record

Record before declaring production-ready:
- Deployment URL:
- Hosting project:
- Supabase project reference (never include keys):
- Commit/release identifier:
- Build result and date:
- Migration verification:
- User/Admin/SAR smoke-test result:
- Known issues:
- Person responsible for rollback:
