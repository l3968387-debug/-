// Notification click, close & persistence handlers imported into the Workbox Service Worker
const PERSISTENT_TIMES_TAG = 'haqibat-persistent-times';
let allowAutoRepin = true;

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'DISABLE_PINNED_TIMES') {
    allowAutoRepin = false;
  } else if (data.type === 'ENABLE_PINNED_TIMES') {
    allowAutoRepin = true;
  }
});

self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  const action = event.action;

  // Keep the persistent prayer-times bar pinned when the user taps it to open the app
  if (notification.tag !== PERSISTENT_TIMES_TAG) {
    notification.close();
  }

  event.waitUntil(
    self.clients.matchAll({type: 'window', includeUncontrolled: true}).then((clientList) => {
      if (action === 'stop') {
        for (const client of clientList) {
          client.postMessage({type: 'STOP_ADHAN'});
        }
        return undefined;
      }

      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({type: 'OPEN_PRAYERS'});
          return client.focus();
        }
      }

      if (self.clients.openWindow) {
        return self.clients.openWindow('/');
      }
      return undefined;
    })
  );
});

// Best-effort re-pin if the user swipes or clears the persistent prayer-times notification
self.addEventListener('notificationclose', (event) => {
  const notification = event.notification;
  if (
    !allowAutoRepin ||
    notification.tag !== PERSISTENT_TIMES_TAG ||
    !notification.data ||
    !notification.data.keepPinned
  ) {
    return;
  }

  event.waitUntil(
    self.registration.showNotification(notification.title, {
      body: notification.body,
      icon: notification.icon || '/pwa-192x192.png',
      badge: notification.badge || '/badge-96x96.png',
      dir: 'rtl',
      lang: 'ar',
      tag: PERSISTENT_TIMES_TAG,
      renotify: false,
      silent: true,
      requireInteraction: true,
      actions: [{action: 'open', title: 'فتح المواقيت'}],
      data: {url: '/', keepPinned: true},
    })
  );
});
