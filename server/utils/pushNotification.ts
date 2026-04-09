import { eq } from 'drizzle-orm'
import { buildPushPayload } from '@block65/webcrypto-web-push'
import { useDB } from '~~/server/database'
import { pushSubscriptions } from '~~/server/database/schema'

interface PushMessage {
  title: string
  body: string
  icon?: string
  url?: string
  tag?: string
}

/**
 * Send a push notification to all admin subscribers.
 * Silently handles failures (expired subscriptions, network errors).
 */
export async function sendPushToAdmins(message: PushMessage) {
  const config = useRuntimeConfig()
  const vapidPublicKey = config.public.vapidPublicKey
  const vapidPrivateKey = config.vapidPrivateKey

  if (!vapidPublicKey || !vapidPrivateKey) {
    console.warn('VAPID keys not configured — skipping push notification')
    return
  }

  const db = useDB()
  const subscriptions = await db.select().from(pushSubscriptions).all()

  if (subscriptions.length === 0) return

  const payload = JSON.stringify(message)

  const results = await Promise.allSettled(
    subscriptions.map(async (sub) => {
      try {
        const subscription = {
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.keyP256dh,
            auth: sub.keyAuth
          }
        }

        const pushPayload = await buildPushPayload(
          {
            data: payload,
            options: { urgency: 'high', ttl: 60 * 60 }
          },
          subscription,
          {
            subject: 'mailto:admin@restaurant.com',
            publicKey: vapidPublicKey,
            privateKey: vapidPrivateKey
          }
        )

        const response = await fetch(sub.endpoint, pushPayload)

        // 410 Gone or 404 = subscription expired, remove it
        if (response.status === 410 || response.status === 404) {
          await db.delete(pushSubscriptions)
            .where(eq(pushSubscriptions.id, sub.id))
        }
      }
      catch (error) {
        console.error(`Push notification failed for subscription ${sub.id}:`, error)
      }
    })
  )

  return results
}
