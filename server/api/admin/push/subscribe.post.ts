import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { pushSubscriptions } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const subscriptionSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string(),
    auth: z.string()
  })
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const body = await readBody(event)
  const validated = subscriptionSchema.parse(body)

  const db = useDB()

  // Upsert: remove existing, then insert
  await db.delete(pushSubscriptions)
    .where(eq(pushSubscriptions.endpoint, validated.endpoint))

  await db.insert(pushSubscriptions).values({
    endpoint: validated.endpoint,
    keyP256dh: validated.keys.p256dh,
    keyAuth: validated.keys.auth
  })

  return { success: true }
})
