// Store only the offline shell. Always leave app pages, scripts and APIs on the network.
const OFFLINE_CACHE = 'swadika-offline-v3';
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(OFFLINE_CACHE).then(async (cache) => {
    const response = await fetch('/offline', {cache:'reload'});
    if (!response.ok || new URL(response.url).origin !== self.location.origin) throw new Error('Offline page unavailable');
    await cache.put('/offline', response);
    await self.skipWaiting();
  }));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then(async (names) => {
    await Promise.all(names.filter((name) => name.startsWith('swadika-') && name !== OFFLINE_CACHE).map((name) => caches.delete(name)));
    await self.clients.claim();
  }));
});
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.method !== 'GET' ||
      event.request.mode !== 'navigate' || url.pathname.startsWith('/api/')) return;
  event.respondWith(fetch(event.request).catch(async () => (await caches.open(OFFLINE_CACHE)).match('/offline')
    .then((offline) => offline || new Response('Swadika Delights is offline.', {status:503}))));
});

// Push notification event
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  
  const options = {
    body: data.body || 'Your order update is here!',
    icon: '/swadikalogo.png',
    badge: '/swadikalogo.png',
    vibrate: [200, 100, 200],
    data: {
      url: data.url || '/orders'
    },
    actions: [
      { action: 'view', title: 'View Order' },
      { action: 'close', title: 'Close' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'Swadika Update', options)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'view') {
    event.waitUntil(
      clients.openWindow(event.notification.data.url)
    );
  }
});

// Background sync for offline orders
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-orders') {
    event.waitUntil(syncOrders());
  }
});

async function syncOrders() {
  // Sync pending orders when back online
  const cache = await caches.open('swadika-pending-orders');
  const requests = await cache.keys();
  
  return Promise.all(
    requests.map(request => 
      fetch(request)
        .then(() => cache.delete(request))
        .catch(err => console.error('Sync failed:', err))
    )
  );
}
