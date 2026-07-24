import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { orders, orderItems, posPayments, orderEvents } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'
import { calculateTaxes } from '~~/server/utils/taxCalculation'

// Collect the outstanding balance on a POS order (never the full total — the
// server derives what's still owed). Tax is finalised here: the current line
// set is re-taxed authoritatively right before collecting (mirrors the web's
// payment-page computation and index.put.ts's formula), so a rate change between
// Send to kitchen and payment is captured. The counter payment is recorded in
// pos_payments with who collected it, and a payment_collected audit event is
// appended. Onsite orders close to 'completed'; online orders keep their status.
const bodySchema = z.object({
  method: z.enum(['card', 'cash']),
  tipAmount: z.number().min(0).max(100000).default(0)
})
const round2 = (n: number) => Math.round(n * 100) / 100

export default defineEventHandler(async (event) => {
  const { device, posUser } = await requirePosUser(event)
  const id = parseInt(event.context.params!.id ?? '', 10)
  if (!Number.isFinite(id)) throw createError({ statusCode: 400, message: 'Bad order id' })

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, message: 'method + tipAmount required' })
  const { method, tipAmount } = parsed.data

  const db = useDB()
  const order = await db.select().from(orders).where(eq(orders.id, id)).get()
  if (!order) throw createError({ statusCode: 404, message: 'Order not found' })

  // Finalise tax on the order's current lines (what the customer is actually
  // charged, using the stored line prices). Same total formula as index.put.ts.
  const lines = await db.select().from(orderItems).where(eq(orderItems.orderId, id)).all()
  const cartForTax = lines.map(l => ({ menuItemId: l.menuItemId, unitPrice: l.unitPrice ?? l.price, quantity: l.quantity }))
  const { taxLineItems, itemTaxes, totalTax } = cartForTax.length
    ? await calculateTaxes(cartForTax)
    : { taxLineItems: [], itemTaxes: new Map(), totalTax: 0 }
  const subtotal = round2(cartForTax.reduce((s, l) => s + l.unitPrice * l.quantity, 0))
  const couponDiscount = order.couponDiscountAmount ?? 0
  const preservedExtras = round2((order.serviceChargeAmount ?? 0) + (order.serviceChargeTaxAmount ?? 0)
    + (order.tipAmount ?? 0) + (order.tipTaxAmount ?? 0))
  const baseTotal = round2(subtotal - couponDiscount + totalTax + preservedExtras)

  const payRows = await db.select().from(posPayments).where(eq(posPayments.orderId, id)).all()
  const posSum = round2(payRows.reduce((s, p) => s + p.amount, 0))
  const isOnline = order.orderType === 'online'
  const priorCollected = isOnline
    ? (order.amountCollected ?? baseTotal)
    : (order.status === 'completed' ? round2(baseTotal - posSum) : 0)
  const balance = round2(Math.max(0, baseTotal - round2(priorCollected + posSum)))
  const tip = round2(tipAmount)

  if (balance <= 0 && tip <= 0) {
    throw createError({ statusCode: 409, message: 'Nothing to collect — this order is already paid' })
  }

  const collectedNow = round2(balance + tip)
  // Record the counter payment with attribution. Stripe refs stay null until the
  // Terminal charge is wired (Stage D); cash never has them.
  const roleLabel = posUser.role === 'admin' ? 'Admin' : posUser.role.charAt(0).toUpperCase() + posUser.role.slice(1)
  const payment = await db.insert(posPayments).values({
    orderId: id, method, amount: collectedNow,
    posUserId: posUser.id, collectedByName: `${posUser.displayName} · ${roleLabel}`
  }).returning({ id: posPayments.id }).get()

  // Finalise item-level tax snapshots so the transaction detail is authoritative.
  for (const l of lines) {
    const detail = itemTaxes.get(l.menuItemId)
    await db.update(orderItems).set({ taxDetails: detail ? JSON.stringify(detail) : null, updatedAt: new Date() })
      .where(eq(orderItems.id, l.id)).run()
  }

  const newTotal = round2(baseTotal + tip)
  const status = isOnline ? order.status : 'completed'
  await db.update(orders).set({
    status,
    taxAmount: totalTax,
    taxDetails: JSON.stringify(taxLineItems),
    tipAmount: round2((order.tipAmount ?? 0) + tip),
    orderTotal: newTotal,
    paymentMethod: method,
    updatedAt: new Date()
  }).where(eq(orders.id, id)).run()

  await db.insert(orderEvents).values({
    orderId: id, actorType: 'pos_user', actorId: posUser.id,
    actorName: `${posUser.displayName} · ${roleLabel}`, deviceId: device.id,
    action: 'payment_collected', amount: collectedNow,
    detail: JSON.stringify({ method, balance, tip, paymentId: payment.id })
  }).run()

  return { id, status, total: newTotal, collected: collectedNow, balance, tip, method }
})
