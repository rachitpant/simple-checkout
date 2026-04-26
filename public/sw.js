// Service Worker for push notifications

// Take over immediately when a new SW version is installed
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

self.addEventListener('push', (event) => {
  if (!event.data) return

  try {
    const data = event.data.json()
    const options = {
      body: data.body || '',
      icon: data.icon || '/favicon.ico',
      badge: '/favicon.ico',
      tag: data.tag || 'order-notification',
      data: { url: data.url || '/admin' },
      requireInteraction: true,
      vibrate: [200, 100, 200]
    }

    event.waitUntil(
      Promise.all([
        self.registration.showNotification(data.title || 'New Notification', options),
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
          clients.forEach(client => client.postMessage({ type: 'new-order', data }))
        })
      ])
    )
  }
  catch (e) {
    // Fallback for non-JSON payloads
    event.waitUntil(
      self.registration.showNotification('New Order', {
        body: event.data.text(),
        icon: '/favicon.ico'
      })
    )
  }
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const url = event.notification.data?.url || '/admin'

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Focus existing tab if one is open
      for (const client of clientList) {
        if (client.url.includes('/admin') && 'focus' in client) {
          client.navigate(url)
          return client.focus()
        }
      }
      // Open new tab
      return self.clients.openWindow(url)
    })
  )
})
