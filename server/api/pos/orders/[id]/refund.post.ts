import { eq, asc } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { orders, posPayments, refunds } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'
import { getStripeOptionsForOrder } from '~~/server/utils/stripeUtils'
import { logOrderEvent, posActor } from '~~/server/utils/orderAudit'

// Refund a specific payment on an order from the POS (transaction popup → Refund).
// paymentId null = the online / order-level charge; a value = that pos_payments
// row. A real Stripe reversal happens when the target has a payment intent (the
// online charge, or a Terminal charge once that lands); cash and pre-Terminal
// counter card payments are recorded without a Stripe call. Gated on `refunds`.
const bodySchema = z.object({
  paymentId: z.number().int().nullable(),
  amount: z.number().positive(),
  reason: z.string().max(500).optional()
})
const round2 = (n: number) => Math.round(n * 100) / 100

export default defineEventHandler(async (event) => {
  const { device, posUser } = await requirePosUser(event)
  let perms: Record<string, boolean> = {}
  try {
    perms = JSON.parse(posUser.permissions)
  }
  catch { /* empty */ }
  if (posUser.role !== 'admin' && !perms.refunds) {
    throw createError({ statusCode: 403, message: 'You need the refunds permission.' })
  }

  const id = parseInt(event.context.params!.id ?? '', 10)
  if (!Number.isFinite(id)) throw createError({ statusCode: 400, message: 'Bad order id' })
  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, message: 'Invalid refund: ' + parsed.error.issues[0]?.message })
  const { paymentId, amount, reason } = parsed.data

  const db = useDB()
  const order = await db.select().from(orders).where(eq(orders.id, id)).get()
  if (!order) throw createError({ statusCode: 404, message: 'Order not found' })

  const payRows = await db.select().from(posPayments).where(eq(posPayments.orderId, id)).orderBy(asc(posPayments.id)).all()
  const refundRows = await db.select().from(refunds).where(eq(refunds.orderId, id)).all()
  const refundedAgainst = (pid: number | null) =>
    round2(refundRows.filter(r => (r.posPaymentId ?? null) === pid).reduce((s, r) => s + r.amount, 0))

  const isOnline = order.orderType === 'online'
  const posSum = round2(payRows.reduce((s, p) => s + p.amount, 0))
  const priorCollected = isOnline
    ? (order.amountCollected ?? order.orderTotal)
    : (order.status === 'completed' ? round2(order.orderTotal - posSum) : 0)
  const collectedTotal = round2(priorCollected + posSum)

  // Resolve the target payment: its Stripe intent + how much is still refundable.
  let stripeIntent: string | null = null
  let collectedForTarget = 0
  let label = ''
  if (paymentId == null) {
    stripeIntent = order.paymentIntentId ?? null
    collectedForTarget = priorCollected
    label = isOnline ? 'online charge' : 'counter charge'
  }
  else {
    const p = payRows.find(r => r.id === paymentId)
    if (!p) throw createError({ statusCode: 404, message: 'Payment not found on this order' })
    stripeIntent = p.stripePaymentIntentId ?? null
    collectedForTarget = p.amount
    label = `${p.method} payment`
  }
  const refundable = round2(collectedForTarget - refundedAgainst(paymentId ?? null))
  if (refundable <= 0) throw createError({ statusCode: 409, message: `Nothing left to refund on this ${label}` })
  if (amount > refundable + 0.001) {
    throw createError({ statusCode: 409, message: `Only $${refundable.toFixed(2)} is refundable on this ${label}` })
  }

  // Real Stripe reversal when the payment has an intent; otherwise record-only.
  let refundReference: string | null = null
  let viaStripe = false
  if (stripeIntent) {
    const stripe = await useStripe(event)
    const stripeOptions = await getStripeOptionsForOrder(order)
    const refund = await stripe.refunds.create({
      payment_intent: stripeIntent,
      amount: Math.round(amount * 100),
      reason: 'requested_by_customer',
      // source flag lets the webhook skip this refund (we record it inline here),
      // independent of the human reason — the primary guard is refundReference.
      metadata: { orderId: String(id), reason: reason ?? 'POS refund', source: 'pos_inline' }
    }, stripeOptions)
    refundReference = refund.id
    viaStripe = true
  }

  const actor = posActor(device, posUser)
  await db.insert(refunds).values({
    orderId: id, amount, refundReference, source: 'manual',
    reason: reason ?? 'POS refund', actorId: actor.actorId, actorName: actor.actorName,
    posPaymentId: paymentId ?? null, refundInitiatedOn: new Date()
  })
  await logOrderEvent(db, id, actor, 'refund_issued', {
    detail: { amount, paymentId: paymentId ?? null, target: label, reason: reason ?? null, viaStripe, refundReference },
    amount: -amount
  })

  // Only a FULL refund flips status (dropping it from the active list); partial
  // refunds are recorded without disturbing an in-progress order.
  const totalRefunded = round2(refundRows.reduce((s, r) => s + r.amount, 0) + amount)
  let status = order.status
  if (totalRefunded >= collectedTotal - 0.001 && collectedTotal > 0) {
    status = 'refunded'
    await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, id)).run()
  }

  return { id, refunded: amount, refundReference, viaStripe, totalRefunded, refundable: round2(refundable - amount), status }
})
