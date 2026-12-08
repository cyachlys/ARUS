# ARUS SAR Live GPS Tracking

## What changes
- SAR mission status now follows: `pending` -> `assigned` (confirmed) -> `on_the_way` -> `in_progress` -> `handled`.
- SAR operators explicitly enable GPS sharing from the SAR dashboard.
- While the SAR dashboard remains open, browser geolocation updates the latest SAR coordinates on active accepted help requests.
- User dashboard subscribes to their own `help_requests` and displays progress, last SAR location, last update time, and safety guidance while `on_the_way` or `in_progress`.
- If GPS is unavailable or stale, status tracking remains available and the UI does not pretend the location is live.

## Install
1. Back up the database.
2. Run `supabase/migration_sar_live_tracking.sql` in Supabase SQL Editor.
3. Replace `src/components/sar/SARDashboard.jsx` and `src/components/user/UserHome.jsx` with the versions in this patch.
4. Keep your existing `.env` and `node_modules`.
5. Run `npm run dev`.

## Important limitations
- GPS sharing requires explicit permission and the SAR dashboard to remain open in the browser. Mobile browsers may suspend geolocation when the tab is backgrounded or the device is locked.
- The displayed location is the SAR device location, not a guaranteed vehicle/team location. The team should keep the device with the responding unit.
- Coordinates are updated per active assigned request. For multi-team deployments, a separate `sar_missions` / team-device model is recommended.
- The user sees a Google Maps link to the last reported position, plus the timestamp. A stale timestamp is labelled as potentially outdated.
- Emergency safety guidance is general. It must not replace instructions from local emergency responders.
