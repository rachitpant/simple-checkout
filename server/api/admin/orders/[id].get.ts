import { eq, asc } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders, orderItems, posPayments, refunds } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const round2 = (n: number) => Math.round(n * 100) / 100

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid order ID' })
  }

  const db = useDB()

  const order = await db.select().from(orders).where(eq(orders.id, id)).get()
  if (!order) {
    throw createError({ statusCode: 404, message: 'Order not found' })
  }

  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id)).all()

  // Payment summary — mirrors server/api/pos/orders/[id]/index.get.ts so the web
  // and POS agree on what was collected and what balance (if any) is still owed.
  // A POS add-on to a paid online order raises orderTotal above what was charged,
  // surfacing a balance; amountCollected snapshots the original online charge.
  const payRows = await db.select().from(posPayments)
    .where(eq(posPayments.orderId, id)).orderBy(asc(posPayments.id)).all()
  const refundRows = await db.select().from(refunds).where(eq(refunds.orderId, id)).all()

  const isOnline = order.orderType === 'online'
  const posSum = round2(payRows.reduce((s, p) => s + p.amount, 0))
  const priorCollected = isOnline
    ? (order.amountCollected ?? order.orderTotal)
    : (order.status === 'completed' ? round2(order.orderTotal - posSum) : 0)
  const collectedTotal = round2(priorCollected + posSum)
  const refunded = round2(refundRows.reduce((s, r) => s + r.amount, 0))
  const balanceDue = round2(Math.max(0, order.orderTotal - collectedTotal))
  // Over-collected after a POS edit reduced the total below what was paid — the
  // restaurant owes this back (net of refunds already given). A web-admin edit
  // auto-refunds so it never lands here; POS edits don't, so we surface it.
  const refundOwed = round2(Math.max(0, collectedTotal - refunded - order.orderTotal))

  const payment = {
    paidOnline: isOnline ? priorCollected : 0,
    paidAtCounter: isOnline ? posSum : round2(priorCollected + posSum),
    collectedTotal,
    refunded,
    balanceDue,
    refundOwed,
    fullyPaid: balanceDue <= 0 && refundOwed <= 0 && collectedTotal > 0,
    posPayments: payRows.map(p => ({ method: p.method, amount: p.amount })),
    hasAddOnBalance: balanceDue > 0 && collectedTotal > 0,
    hasRefundOwed: refundOwed > 0
  }

  return { data: { ...order, items, payment } }
})
