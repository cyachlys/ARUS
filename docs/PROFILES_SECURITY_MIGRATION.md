# ARUS Profiles Security Migration

## What this patch changes

- `anon` no longer has direct table privileges on `public.profiles`.
- `authenticated` can read only rows allowed by RLS (own profile, or all profiles when `public.is_admin()` is true).
- Authenticated users can directly update only `name`, `phone`, `area`, `rt`, and `needs`.
- `role`, `title_role`, `safety_status`, `consent`, `id`, `email`, and registration metadata are not directly updateable by client sessions.
- Admin help-request resolution uses the `admin_resolve_help_request` SECURITY DEFINER RPC to update the request and the related safety status.
- The existing `handle_new_user()` registration trigger is not changed.

## Apply

1. Back up/export the `profiles` table before applying any permission migration.
2. Open Supabase SQL Editor.
3. Run `supabase/migrations/20261202_secure_profiles.sql` as the database owner.
4. Do not run the SQL from an `anon` or ordinary authenticated session.

## Smoke tests

1. Register a new test account: profile should still be created with `role = 'user'`.
2. Log in as a regular user and update name, phone, area, RT, and needs: changes should persist after refresh and re-login.
3. As a regular user, attempt a direct update to `role` or `safety_status`: it should be rejected by database privileges.
4. As a regular user, try selecting another user's profile: no other profile row should be returned.
5. As Admin, open the resident directory: non-admin resident profiles should remain visible.
6. As Admin, resolve a help request: request should become handled and the linked profile safety status should become safe.
7. As SAR, verify the existing rescue workflow still works. SAR should not receive a general profiles directory unless explicitly authorized by a separate RLS policy.

## Notes

- The migration does not delete or rewrite profile rows.
- The existing Admin RLS predicate depends on `public.is_admin()`.
- Any future Admin role-management UI must use a separate Admin-only SECURITY DEFINER RPC; do not grant direct UPDATE on `role` or `title_role` to `authenticated`.
- Do not include `.env`, service-role keys, or other secrets in shared ZIP files.
