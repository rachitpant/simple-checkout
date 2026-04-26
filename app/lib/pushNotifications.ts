import { onMounted, onUnmounted } from 'vue'

export function usePushNotifications() {
  const config = useRuntimeConfig()
  const isSupported = ref(false)
  const isSubscribed = ref(false)
  const loading = ref(false)
  let initialized = false

  async function init() {
    if (initialized || !import.meta.client) return
    initialized = true
    isSupported.value = 'serviceWorker' in navigator && 'PushManager' in window
    if (isSupported.value) {
      await checkSubscription()
    }
  }

  async function checkSubscription() {
    try {
      const registration = await navigator.serviceWorker.getRegistration('/sw.js')
      if (registration) {
        const subscription = await registration.pushManager.getSubscription()
        isSubscribed.value = !!subscription
      }
    }
    catch {
      // Silently fail
    }
  }

  async function subscribe() {
    if (!isSupported.value) return
    loading.value = true
    try {
      const registration = await navigator.serviceWorker.register('/sw.js')
      await navigator.serviceWorker.ready

      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        loading.value = false
        return
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(config.public.vapidPublicKey)
      })

      const subJson = subscription.toJSON()
      await $fetch('/api/admin/push/subscribe', {
        method: 'POST',
        body: {
          endpoint: subJson.endpoint,
          keys: subJson.keys
        }
      })

      isSubscribed.value = true
    }
    catch (error) {
      console.error('Failed to subscribe to push notifications:', error)
    }
    finally {
      loading.value = false
    }
  }

  async function unsubscribe() {
    if (!isSupported.value) return
    loading.value = true
    try {
      const registration = await navigator.serviceWorker.getRegistration('/sw.js')
      if (registration) {
        const subscription = await registration.pushManager.getSubscription()
        if (subscription) {
          await $fetch('/api/admin/push/unsubscribe', {
            method: 'POST',
            body: { endpoint: subscription.endpoint }
          })
          await subscription.unsubscribe()
        }
      }
      isSubscribed.value = false
    }
    catch (error) {
      console.error('Failed to unsubscribe from push notifications:', error)
    }
    finally {
      loading.value = false
    }
  }

  // Auto-init on client
  if (import.meta.client) {
    init()
  }

  return {
    isSupported,
    isSubscribed,
    loading,
    subscribe,
    unsubscribe
  }
}

/**
 * Listen for new-order messages relayed from the service worker.
 * When the SW receives a push notification it broadcasts to all open tabs;
 * this composable fires the provided callback so pages can refresh live.
 */
export function useOrderUpdates(onNewOrder: (data?: Record<string, string>) => void) {
  if (!import.meta.client) return

  function handleMessage(event: MessageEvent) {
    if (event.data?.type === 'new-order') {
      onNewOrder(event.data.data)
    }
  }

  onMounted(() => {
    navigator.serviceWorker?.addEventListener('message', handleMessage)
  })

  onUnmounted(() => {
    navigator.serviceWorker?.removeEventListener('message', handleMessage)
  })
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}
