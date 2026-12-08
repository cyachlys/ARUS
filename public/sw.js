/* ARUS Web Push Service Worker */
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data?.text?.() || 'Ada pembaruan peringatan ARUS.' };
  }

  const level = String(payload.level || '').toUpperCase();
  const title = payload.title || (level ? `ARUS — ${level}` : 'ARUS — Peringatan Banjir');
  const options = {
    body: payload.body || 'Buka ARUS untuk melihat detail peringatan.',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: payload.tag || (payload.alertId ? `arus-alert-${payload.alertId}` : `arus-${Date.now()}`),
    renotify: level === 'BAHAYA',
    requireInteraction: level === 'BAHAYA',
    timestamp: payload.timestamp ? new Date(payload.timestamp).getTime() : Date.now(),
    data: {
      url: payload.url || '/?page=alerts',
      alertId: payload.alertId || null,
      level
    },
    vibrate: level === 'BAHAYA' ? [300, 150, 300, 150, 600] : [150, 100, 150]
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = new URL(event.notification.data?.url || '/?page=alerts', self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) {
        await client.focus();
        if ('navigate' in client) await client.navigate(targetUrl);
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(targetUrl);
  })());
});

self.addEventListener('pushsubscriptionchange', (event) => {
  // Browsers may rotate subscriptions. A fresh opt-in from the app will persist
  // the renewed endpoint; avoid silently creating an unowned subscription here.
  console.info('ARUS push subscription changed; reopen ARUS to refresh subscription.');
});
