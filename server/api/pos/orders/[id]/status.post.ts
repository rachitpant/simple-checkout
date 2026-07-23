import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { orders } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// Advance a POS order's fulfillment status (e.g. online order Picked up →
// completed). The local D1's valid_order CHECK predates the 'ready' status, so
// only 'completed'/'cancelled' are accepted here for now.
const bodySchema = z.object({ status: z.enum(['completed', 'cancelled']) })

export default defineEventHandler(async (event) => {
  await requirePosUser(event)
  const id = parseInt(event.context.params!.id ?? '', 10)
  if (!Number.isFinite(id)) throw createError({ statusCode: 400, message: 'Bad order id' })

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, message: 'status required' })

  const updated = await useDB().update(orders)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(eq(orders.id, id))
    .returning().get()
  if (!updated) throw createError({ statusCode: 404, message: 'Order not found' })
  return { ok: true }
})
