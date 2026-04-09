import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { pushSubscriptions } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const unsubscribeSchema = z.object({
  endpoint: z.string().url()
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const body = await readBody(event)
  const validated = unsubscribeSchema.parse(body)

  const db = useDB()
  await db.delete(pushSubscriptions)
    .where(eq(pushSubscriptions.endpoint, validated.endpoint))

  return { success: true }
})
