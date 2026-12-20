// Notification click & action handlers imported into the Workbox Service Worker
self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  const action = event.action;
  notification.close();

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
