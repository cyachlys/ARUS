import React, { useCallback, useEffect, useState } from 'react';
import { BellRing, BellOff, Smartphone, ShieldCheck, AlertTriangle, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY?.trim();

function urlBase64ToUint8Array(value) {
  const padding = '='.repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(base64);
  return Uint8Array.from([...raw].map((char) => char.charCodeAt(0)));
}

function isIOSDevice() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

function isInstalledPWA() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

export default function PushNotificationSettings({ userId, lang = 'id' }) {
  const isId = lang === 'id';
  const [permission, setPermission] = useState(() => ('Notification' in window ? Notification.permission : 'unsupported'));
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [iosNeedsInstall, setIosNeedsInstall] = useState(() => isIOSDevice() && !isInstalledPWA());

  const supported = typeof window !== 'undefined'
    && 'Notification' in window
    && 'serviceWorker' in navigator
    && 'PushManager' in window;

  const refreshSubscription = useCallback(async () => {
    if (!supported) return;
    try {
      const registration = await navigator.serviceWorker.getRegistration('/');
      const subscription = await registration?.pushManager.getSubscription();
      setSubscribed(Boolean(subscription));
      setPermission(Notification.permission);
      setIosNeedsInstall(isIOSDevice() && !isInstalledPWA());
    } catch (error) {
      console.warn('Unable to inspect push subscription:', error);
    }
  }, [supported]);

  useEffect(() => {
    if (!supported) return undefined;
    let active = true;
    navigator.serviceWorker.register('/sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(() => { if (active) refreshSubscription(); })
      .catch((error) => console.warn('Service worker registration failed:', error));
    return () => { active = false; };
  }, [supported, refreshSubscription]);

  const enableNotifications = async () => {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      if (!supported) throw new Error(isId
        ? 'Browser ini belum mendukung Web Push. Coba Safari terbaru (iPhone) atau Chrome (Android).'
        : 'This browser does not support Web Push. Try the latest Safari (iPhone) or Chrome (Android).');
      if (!window.isSecureContext) throw new Error(isId
        ? 'Notifikasi membutuhkan HTTPS (localhost diperbolehkan untuk pengujian).'
        : 'Notifications require HTTPS (localhost is allowed for testing).');
      if (!vapidPublicKey) throw new Error(isId
        ? 'Konfigurasi VAPID belum lengkap. Hubungi administrator ARUS.'
        : 'VAPID is not configured. Contact the ARUS administrator.');
      if (iosNeedsInstall) throw new Error(isId
        ? 'Di iPhone, buka ARUS melalui Safari, pilih Bagikan → Tambahkan ke Layar Utama, lalu buka ARUS dari ikon Home Screen.'
        : 'On iPhone, open ARUS in Safari, tap Share → Add to Home Screen, then launch ARUS from its Home Screen icon.');
      if (!supabase) throw new Error('Supabase is not configured.');

      // Permission request is initiated directly by this button click (required by browsers).
      const permissionResult = await Notification.requestPermission();
      setPermission(permissionResult);
      if (permissionResult !== 'granted') throw new Error(isId
        ? 'Izin notifikasi belum diberikan. Aktifkan izin notifikasi ARUS di pengaturan browser/perangkat.'
        : 'Notification permission was not granted. Enable ARUS notifications in browser/device settings.');

      const registration = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
        });
      }

      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData?.user || authData.user.id !== userId) {
        throw new Error(isId ? 'Sesi login tidak valid. Silakan login ulang.' : 'Your login session is invalid. Please sign in again.');
      }

      const json = subscription.toJSON();
      const { error: saveError } = await supabase.from('push_subscriptions').upsert({
        user_id: authData.user.id,
        endpoint: subscription.endpoint,
        p256dh: json.keys?.p256dh,
        auth: json.keys?.auth,
        user_agent: navigator.userAgent,
        updated_at: new Date().toISOString()
      }, { onConflict: 'endpoint' });
      if (saveError) throw saveError;

      setSubscribed(true);
      setMessage(isId
        ? 'Notifikasi ARUS aktif di perangkat ini. Kamu akan menerima peringatan saat perangkat terhubung ke internet.'
        : 'ARUS notifications are enabled on this device. Alerts can arrive while it is connected to the internet.');
    } catch (error) {
      console.error('Enable push notifications failed:', error);
      setMessage(error?.message || (isId ? 'Gagal mengaktifkan notifikasi.' : 'Could not enable notifications.'));
      await refreshSubscription();
    } finally {
      setBusy(false);
    }
  };

  const disableNotifications = async () => {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      const registration = await navigator.serviceWorker.getRegistration('/');
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        const endpoint = subscription.endpoint;
        const { error } = await supabase.from('push_subscriptions').delete().eq('endpoint', endpoint).eq('user_id', userId);
        if (error) throw error;
        await subscription.unsubscribe();
      }
      setSubscribed(false);
      setMessage(isId ? 'Notifikasi ARUS dinonaktifkan di perangkat ini.' : 'ARUS notifications are disabled on this device.');
    } catch (error) {
      console.error('Disable push notifications failed:', error);
      setMessage(error?.message || (isId ? 'Gagal menonaktifkan notifikasi.' : 'Could not disable notifications.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="glass-panel rounded-3xl p-4 sm:p-5 space-y-3" aria-labelledby="arus-push-title">
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 shrink-0 rounded-2xl bg-forest-100 dark:bg-forest-800 text-forest-700 dark:text-forest-200 flex items-center justify-center">
          <BellRing className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 id="arus-push-title" className="font-bold text-sm text-forest-950 dark:text-ivory-50">
            {isId ? 'Notifikasi Darurat di HP' : 'Emergency Phone Notifications'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-forest-700 dark:text-ivory-300">
            {isId
              ? 'Aktifkan agar peringatan Waspada, Siaga, dan Bahaya dapat muncul meskipun ARUS tidak sedang dibuka.'
              : 'Enable alerts so Waspada, Siaga, and Bahaya notifications can appear while ARUS is not open.'}
          </p>
        </div>
        <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${subscribed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}`}>
          {subscribed ? (isId ? 'AKTIF' : 'ON') : (isId ? 'NONAKTIF' : 'OFF')}
        </span>
      </div>

      {iosNeedsInstall && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-3 flex gap-2 text-xs text-amber-950 dark:text-amber-100">
          <Smartphone className="w-4 h-4 shrink-0 mt-0.5" />
          <p>{isId
            ? 'Untuk iPhone: buka situs ARUS di Safari → Bagikan → Tambahkan ke Layar Utama → buka dari ikon ARUS. Setelah itu aktifkan notifikasi di sini.'
            : 'For iPhone: open ARUS in Safari → Share → Add to Home Screen → launch the ARUS icon. Then enable notifications here.'}</p>
        </div>
      )}

      {!supported && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-100 flex gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {isId ? 'Browser ini belum mendukung Push Notification.' : 'This browser does not support Push Notifications.'}
        </div>
      )}

      {message && (
        <div role="status" className="rounded-2xl bg-forest-50 dark:bg-forest-900/60 p-3 text-xs leading-relaxed text-forest-800 dark:text-ivory-100 flex gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0" />{message}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {subscribed ? (
          <button type="button" onClick={disableNotifications} disabled={busy} className="min-h-11 px-4 rounded-xl border border-forest-300 dark:border-forest-700 text-forest-800 dark:text-ivory-100 text-xs font-bold flex items-center gap-2 disabled:opacity-60">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <BellOff className="w-4 h-4" />}
            {isId ? 'Matikan notifikasi perangkat ini' : 'Disable on this device'}
          </button>
        ) : (
          <button type="button" onClick={enableNotifications} disabled={busy || !supported} className="min-h-11 px-4 rounded-xl bg-forest-700 hover:bg-forest-600 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-60">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <BellRing className="w-4 h-4" />}
            {isId ? 'Aktifkan notifikasi HP' : 'Enable phone notifications'}
          </button>
        )}
        <span className="text-[10px] text-forest-600 dark:text-ivory-400">
          {permission === 'denied'
            ? (isId ? 'Izin diblokir di pengaturan browser' : 'Permission blocked in browser settings')
            : (isId ? 'Perlu izin dari perangkat' : 'Device permission required')}
        </span>
      </div>
    </section>
  );
}
