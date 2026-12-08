# ARUS

ARUS is a role-based community flood monitoring and preparedness web application built with React, Vite, and Supabase.

## Current application workflows

- **User**: views flood/weather information, shared water-level status and alerts; submits an Emergency Help Request; submits a separate Community Flood Report; views shelter information and the status/location updates for their own accepted rescue request.
- **Admin**: monitors shared sensor state and BMKG forecast information; manages thresholds, shelters, alerts and resident/help-request operations; reviews Community Flood Reports and can explicitly share verified reports with SAR.
- **SAR**: handles Emergency Help Requests through the rescue status flow and can share device GPS while the dashboard is open; views only Community Flood Reports that Admin has verified and explicitly shared, as preparedness information (not rescue tasks).

### Important workflow distinction

**Emergency Help Request** is a request for actual assistance/evacuation and enters the rescue workflow.

**Community Flood Report** is situational information. It must be reviewed by Admin; only a verified report explicitly shared by Admin is shown to SAR, as read-only preparedness information. It must not be treated as an automatically assigned rescue mission.

## Technology

- React 18
- Vite 6
- Supabase Auth, Postgres, Row Level Security, Storage and Realtime
- BMKG forecast integration
- Browser Geolocation and browser notification/audio APIs

## Local development

Requirements:
- Node.js LTS (use a currently supported LTS release)
- npm
- A configured Supabase project

1. Clone/download the project.
2. In the project directory, install dependencies:
   ```bash
   npm install
   ```
3. Create a local `.env` file in the project root (do not commit it):
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Production build

```bash
npm ci
npm run build
npm run preview
```

`npm ci` uses the committed lockfile and installs platform-appropriate optional dependencies. Do not copy `node_modules` from another operating system into the deployment environment.

## Environment variables

Only the browser-safe Supabase project URL and publishable/anon key belong in Vite's `VITE_` environment variables. **Never put a Supabase service-role key or other privileged secret in a `VITE_` variable or client-side source code.**

Configure the same two variables in the hosting provider's project environment settings, then trigger a fresh deployment after changing them.

## Supabase setup and deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Database migrations must be applied to the intended Supabase project before deploying a frontend that depends on them. Do not blindly rerun historical migrations against a live database; first compare the migration files with the migrations already applied.

## Documentation

- [Deployment preparation and checklist](docs/DEPLOYMENT.md)
- [Manual regression checklist](docs/TESTING_CURRENT.md)
- [Workflow separation](docs/WORKFLOW.md)
- [SAR live tracking](docs/SAR_LIVE_TRACKING.md)
- [RLS hardening](docs/INSTALL_RLS_HARDENING.md)
- [Shared thresholds](../supabase/migrations/20261208_shared_thresholds.sql)
- [Shared sensor state](../supabase/migrations/20261208_shared_sensor_state.sql)

## Security and repository hygiene

Do not include `.env`, `.env.local`, `node_modules/`, or `dist/` in source ZIPs or version control. The `.gitignore` should exclude them. If a privileged key was ever committed or shared, rotate it in Supabase immediately. A browser anon/publishable key is intended for client use only when RLS and storage policies are correctly configured.
