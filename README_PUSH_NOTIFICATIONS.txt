ARUS — PUSH NOTIFICATION PATCH (ANDROID + IPHONE)

Files in this patch are relative to the ARUS project root.

INSTALL
1. Back up your ARUS project.
2. Extract this ZIP into the ARUS project root and allow the listed files to merge/replace.
3. Run the SQL migration:
   supabase/migrations/20261208_web_push_notifications.sql
4. Generate one VAPID key pair:
   npx --yes web-push generate-vapid-keys
5. Add the VAPID PUBLIC key to your local .env:
   VITE_VAPID_PUBLIC_KEY=YOUR_PUBLIC_KEY
   Do not include .env in GitHub or in any ZIP you share.
6. Configure Supabase secrets using the same key pair:
   supabase secrets set VAPID_PUBLIC_KEY="YOUR_PUBLIC_KEY" VAPID_PRIVATE_KEY="YOUR_PRIVATE_KEY" VAPID_SUBJECT="mailto:YOUR_REAL_ADMIN_EMAIL"
7. Deploy the Edge Function:
   supabase functions deploy send-push-notification
8. Deploy ARUS to an HTTPS host. Restart Vite after changing .env.
9. Test using a clearly marked test alert, not an alarming emergency message.

RESIDENT OPT-IN
- Sign in as a user account and open Pesan.
- Tap Aktifkan notifikasi HP and grant browser permission.
- On iPhone/iPad (iOS/iPadOS 16.4+): open ARUS in Safari, Share > Add to Home Screen, launch from the Home Screen icon, then enable notifications in Pesan.
- Each browser/device must opt in separately.

IMPORTANT
- The push system sends only to subscribed role=user devices.
- Only Admin manual broadcasts trigger phone push.
- Automatic threshold logs from the simulated water sensor remain log-only, to avoid broadcasting simulated readings as real emergencies.
- Provider acceptance is not proof that a person saw/read the notification.
- Android/iOS Web Push requires HTTPS and network access. Device settings and OS power management may delay or block notifications.
- This is a PWA Web Push implementation, not native Play Store/App Store applications.

See docs/PUSH_NOTIFICATIONS_SETUP.md for details and troubleshooting.
