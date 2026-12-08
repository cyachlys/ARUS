# ARUS Push Notifications (Android + iPhone)

This patch adds opt-in Web Push notifications for resident (`user`) accounts. Admin manual broadcasts are sent through a Supabase Edge Function to subscribed resident devices. The alert log is saved first; a temporary push-provider failure does not remove the saved log.

## Important behavior and limitations

- Android: supported in current Chrome-based browsers when ARUS is served over HTTPS and the resident grants permission.
- iPhone/iPad: Web Push requires iOS/iPadOS 16.4 or later and ARUS must be added to the Home Screen from Safari, then opened from its Home Screen icon. The user must grant notification permission.
- The browser/device must have internet access and notification settings must allow ARUS. Delivery can be delayed by OS power management or push-service availability.
- A successful response means the push service accepted the request, not that a person saw or read it.
- This patch does not create a native App Store / Play Store application. It adds installable PWA Web Push.
- Automatic threshold logs from the current simulated water sensor are intentionally NOT broadcast to phones. Only an explicit Admin manual alert triggers push, to avoid sending real emergency notifications from simulated readings.
- Alerts are sent to opted-in devices belonging to profiles with role `user`. Admin and SAR accounts are excluded.

## 1. Apply the database migration

Run `supabase/migrations/20261208_web_push_notifications.sql` in Supabase SQL Editor, or apply it with your normal Supabase migration workflow.

The migration creates `public.push_subscriptions` with Row Level Security. Residents can only manage their own device subscriptions. The Edge Function uses the service role key server-side to read opted-in resident subscriptions.

## 2. Generate VAPID keys

Generate one VAPID key pair. For example, with Node.js/npm available:

```bash
npx --yes web-push generate-vapid-keys
```

Keep the **private** key secret. Do not commit it, put it in frontend code, or share it in screenshots.

## 3. Configure the frontend public key

Add the VAPID **public** key to the project's local `.env` file (do not upload `.env` to GitHub):

```env
VITE_VAPID_PUBLIC_KEY=PASTE_VAPID_PUBLIC_KEY_HERE
```

Restart the Vite dev server after changing `.env`. For production, add the same variable to the hosting provider's environment variables and rebuild/redeploy the frontend.

## 4. Configure Supabase Edge Function secrets

From the ARUS project root, set the following Supabase secrets using the same key pair:

```bash
supabase secrets set VAPID_PUBLIC_KEY="YOUR_PUBLIC_KEY" VAPID_PRIVATE_KEY="YOUR_PRIVATE_KEY" VAPID_SUBJECT="mailto:YOUR_REAL_ADMIN_EMAIL"
```

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are provided to deployed Supabase Edge Functions by the platform. Never expose the service role key in the browser.

## 5. Deploy the Edge Function

```bash
supabase functions deploy send-push-notification
```

The function validates the caller's Supabase session and requires `profiles.role = 'admin'` before sending. It targets resident profiles only and removes expired subscriptions when a push provider returns 404/410.

## 6. Deploy ARUS over HTTPS

Push requires a secure context. Production hosting must use HTTPS. The patch includes:

- `public/sw.js` — service worker that displays notifications and handles notification clicks.
- `public/manifest.webmanifest` — installable PWA metadata.
- `public/icons/` — PWA and iOS Home Screen icons.

The service worker is registered when a resident opens the Push Notification panel in the Pesan page and enables notifications.

## 7. Resident opt-in

1. Sign in with a resident (`user`) account.
2. Open **Pesan**.
3. Tap **Aktifkan notifikasi HP** and grant permission.
4. On iPhone, first open ARUS in Safari, choose **Share → Add to Home Screen**, launch ARUS from the new Home Screen icon, then enable notifications in Pesan.

Each browser/device must opt in separately. If the same resident uses two devices, both can receive the alert.

## 8. Test safely

1. Subscribe one Android device and/or one iPhone Home Screen web app.
2. Sign in as Admin in a separate browser/device.
3. Use the Admin manual broadcast form with a clearly marked test message (for example, `UJI COBA — bukan keadaan darurat`).
4. Confirm the phone notification appears and opens ARUS to the Pesan page when tapped.
5. Confirm the Admin result says the push was accepted by the push service; do not interpret this as read confirmation.
6. Confirm automatic water-sensor simulation threshold logs do not send phone notifications.

Do not test with an alarming message that could be mistaken for a real emergency.

## Troubleshooting

- **VAPID not configured:** check `VITE_VAPID_PUBLIC_KEY`, redeploy frontend, and set matching Supabase VAPID secrets.
- **Function unavailable:** deploy `send-push-notification` and inspect Supabase Edge Function logs.
- **No subscribed devices:** each resident must enable notifications on each device.
- **iPhone button asks to install:** add ARUS to Home Screen from Safari and open the installed web app.
- **Permission denied:** change ARUS notification permission in browser/iOS settings; a website cannot override a denial.
- **Local HTTP testing:** use `localhost`; other non-HTTPS origins will not support Push.
