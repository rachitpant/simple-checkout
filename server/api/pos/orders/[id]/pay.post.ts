import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { orders } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// Record payment for a POS order and close it out. Card capture via Stripe
// Terminal is a separate task — for now this records the tender + tip and
// marks the order completed. orderTotal becomes the grand total charged
// (existing subtotal+tax, plus tip). See docs/BUILD_CONTRACT.md.
const bodySchema = z.object({
  method: z.enum(['card', 'cash']),
  tipAmount: z.number().min(0).max(100000).default(0)
})

const round2 = (n: number) => Math.round(n * 100) / 100

export default defineEventHandler(async (event) => {
  await requirePosUser(event)
  const id = parseInt(event.context.params!.id ?? '', 10)
  if (!Number.isFinite(id)) throw createError({ statusCode: 400, message: 'Bad order id' })

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, message: 'method + tipAmount required' })
  const { method, tipAmount } = parsed.data

  const db = useDB()
  const order = await db.select().from(orders).where(eq(orders.id, id)).get()
  if (!order) throw createError({ statusCode: 404, message: 'Order not found' })
  if (order.orderType !== 'onsite') {
    throw createError({ statusCode: 409, message: 'Only onsite POS orders can be tendered here' })
  }
  if (order.status === 'completed') {
    throw createError({ statusCode: 409, message: 'Order already paid' })
  }

  const tip = round2(tipAmount)
  const grandTotal = round2(order.orderTotal + tip)

  const updated = await db.update(orders)
    .set({ status: 'completed', tipAmount: tip, orderTotal: grandTotal, paymentMethod: method, updatedAt: new Date() })
    .where(eq(orders.id, id))
    .returning()
    .get()

  return { id: updated.id, status: updated.status, total: updated.orderTotal, tip, method }
})
