# ARUS Shelters Migration

## What changed
- `fetchShelters()` reads the `public.shelters` table and refreshes the browser cache.
- Legacy local shelter rows are imported only from an authenticated Admin session.
- The import uses `ON CONFLICT (id) DO NOTHING`, so existing Supabase shelter rows are never overwritten.
- A browser-local marker prevents stale local cache entries from being re-imported after a shelter is deleted.
- Create, update, and delete operations now write to Supabase and refresh the displayed list.
- User and SAR roles can read shelters; only Admin can manage them.

## Supabase setup
Run `supabase/migration_shelters_supabase.sql` once in the Supabase SQL Editor.
The migration is repeatable and does not delete or rewrite shelter rows.

## Manual test
1. Log in as Admin and confirm existing shelters appear.
2. Add a test shelter and confirm it appears in `public.shelters`.
3. Refresh the page and confirm it remains.
4. Log in as User and SAR; confirm both can view the shelter list.
5. Log in as Admin and delete only the test shelter; refresh and confirm it stays deleted.
