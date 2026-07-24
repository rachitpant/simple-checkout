import { eq, asc } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders, orderItems, menuItems, refunds, posPayments } from '~~/server/database/schema'
import { requirePosUser } from '~~/server/utils/posAuth'

// Full transaction detail for the POS order screen: charges (with tax
// breakdown, coupon, service charge, tip), payments collected, refunds, and the
// derived balance. Mirrors the web admin order detail. See docs/BUILD_CONTRACT.md.
const round2 = (n: number) => Math.round(n * 100) / 100
function parseJSON<T>(s: string | null | undefined, fallback: T): T {
  try { return s ? JSON.parse(s) : fallback } catch { return fallback }
}

type TaxLine = { categoryName?: string, rate?: number, taxAmount?: number }
const refundTypeLabel: Record<string, string> = { edit: 'Order edit', manual: 'Manual', cancel: 'Cancel' }

export default defineEventHandler(async (event) => {
  await requirePosUser(event)
  const id = parseInt(event.context.params!.id ?? '', 10)
  if (!Number.isFinite(id)) throw createError({ statusCode: 400, message: 'Bad order id' })

  const db = useDB()
  const order = await db.select().from(orders).where(eq(orders.id, id)).get()
  if (!order) throw createError({ statusCode: 404, message: 'Order not found' })

  const [rows, refundRows, payRows] = await Promise.all([
    db.select({
      id: orderItems.id, menuItemId: orderItems.menuItemId, quantity: orderItems.quantity,
      unitPrice: orderItems.price, specialInstructions: orderItems.specialInstructions,
      taxDetails: orderItems.taxDetails, name: menuItems.name
    }).from(orderItems).leftJoin(menuItems, eq(orderItems.menuItemId, menuItems.id))
      .where(eq(orderItems.orderId, id)).all(),
    db.select().from(refunds).where(eq(refunds.orderId, id)).orderBy(asc(refunds.id)).all(),
    db.select().from(posPayments).where(eq(posPayments.orderId, id)).orderBy(asc(posPayments.id)).all()
  ])

  const isOnline = order.orderType === 'online'
  let tables: string[] = []
  try { tables = order.tables ? JSON.parse(order.tables) : [] } catch { tables = [] }
  const service = isOnline ? 'online' : (tables.length > 0 ? 'dinein' : 'takeout')
  const pickup = order.pickupTime
    ? new Date(order.pickupTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : null

  // ── Charges ──────────────────────────────────────────────
  const subtotal = order.originalAmount ?? round2(order.orderTotal - (order.taxAmount ?? 0) - (order.tipAmount ?? 0))
  const serviceCharge = order.serviceChargeAmount ?? 0
  const tip = order.tipAmount ?? 0
  // Displayed tax = item tax + tax charged on the service charge + tax on the tip.
  const tax = round2((order.taxAmount ?? 0) + (order.serviceChargeTaxAmount ?? 0) + (order.tipTaxAmount ?? 0))
  const taxBreakdown = [
    ...parseJSON<TaxLine[]>(order.taxDetails, []).map(t => ({ name: t.categoryName ?? 'Tax', rate: t.rate ?? 0, amount: t.taxAmount ?? 0 })),
    ...parseJSON<TaxLine[]>(order.serviceChargeTaxDetails, []).map(t => ({ name: `${t.categoryName ?? 'Tax'} · on service charge`, rate: t.rate ?? 0, amount: t.taxAmount ?? 0 })),
    ...parseJSON<TaxLine[]>(order.tipTaxDetails, []).map(t => ({ name: `${t.categoryName ?? 'Tax'} · on tip`, rate: t.rate ?? 0, amount: t.taxAmount ?? 0 })),
  ].filter(t => t.amount > 0)
  const coupon = order.couponCode && (order.couponDiscountAmount ?? 0) > 0
    ? { code: order.couponCode, amount: order.couponDiscountAmount ?? 0 } : null

  // ── Payments / refunds / balance ─────────────────────────
  // The online checkout charge is tracked apart from POS counter payments so a
  // POS add-on to a paid order surfaces a real balance. amountCollected snapshots
  // the online charge at the first POS edit (before that, it's the live total).
  const posSum = round2(payRows.reduce((s, p) => s + p.amount, 0))
  const priorCollected = isOnline
    ? (order.amountCollected ?? order.orderTotal)
    : (order.status === 'completed' ? round2(order.orderTotal - posSum) : 0)
  const collectedTotal = round2(priorCollected + posSum)
  // How much has already been refunded against a given payment (null = the online
  // / order-level charge). Drives each payment's remaining refundable amount.
  const refundedAgainst = (pid: number | null) =>
    round2(refundRows.filter(r => (r.posPaymentId ?? null) === pid).reduce((s, r) => s + r.amount, 0))
  // Each collected payment carries a refund target for the transaction popup:
  // paymentId null = the online/order-level charge; a value = that pos_payments
  // row. `stripe` = a real Stripe reversal is possible (else it's record-only).
  const collected: { method: string, label: string, amount: number, paymentId: number | null, refundable: number, stripe: boolean }[] = []
  if (isOnline && priorCollected > 0) collected.push({ method: 'online', label: 'Paid online', amount: priorCollected, paymentId: null, refundable: round2(priorCollected - refundedAgainst(null)), stripe: !!order.paymentIntentId })
  else if (!isOnline && priorCollected > 0) collected.push({ method: order.paymentMethod || 'card', label: `Paid at counter · ${order.paymentMethod || 'card'}`, amount: priorCollected, paymentId: null, refundable: round2(priorCollected - refundedAgainst(null)), stripe: !!order.paymentIntentId })
  for (const p of payRows) collected.push({ method: p.method, label: `Paid at counter · ${p.method}`, amount: p.amount, paymentId: p.id, refundable: round2(p.amount - refundedAgainst(p.id)), stripe: !!p.stripePaymentIntentId })

  const refundList = refundRows.map(r => ({
    id: r.id, amount: r.amount, reason: r.reason ?? '',
    type: r.source, typeLabel: refundTypeLabel[r.source] ?? 'Refund',
    arn: r.arn ?? r.refundReference ?? '', at: new Date(r.refundInitiatedOn).getTime()
  }))
  const refunded = round2(refundList.reduce((s, r) => s + r.amount, 0))
  const netKept = round2(collectedTotal - refunded)
  // Balance is owed only when the current total exceeds what's been collected —
  // i.e. an unpaid onsite order, or a POS add-on to a paid order.
  const balanceDue = round2(Math.max(0, order.orderTotal - collectedTotal))
  // Over-collected: a POS edit reduced the total below what was paid, so the
  // restaurant owes back the excess (net of any refund already given). Mutually
  // exclusive with balanceDue. Drives the "Refund balance" CTA.
  const refundOwed = round2(Math.max(0, collectedTotal - refunded - order.orderTotal))
  const fullyPaid = balanceDue <= 0 && refundOwed <= 0 && collectedTotal > 0

  return {
    id: order.id,
    displayId: order.displayOrderId ?? `#${order.id}`,
    source: isOnline ? (pickup ? `Online · pickup ${pickup}` : 'Online') : (order.name || 'Onsite'),
    status: order.status,
    orderType: order.orderType,
    service, isOnline, tables,
    guests: order.guests ?? (tables.length > 0 ? 2 : 0),
    readyInMinutes: isOnline && order.pickupTime
      ? Math.max(0, Math.round((new Date(order.pickupTime).getTime() - Date.now()) / 60000)) : null,

    subtotal, coupon, adminDiscount: order.adminDiscount ?? 0,
    tax, taxBreakdown, serviceCharge, tip,
    total: order.orderTotal,

    collected, collectedTotal,
    paidOnline: isOnline ? priorCollected : 0,
    refunds: refundList, refunded, netKept, balanceDue, refundOwed,
    paid: fullyPaid,
    processorFee: order.stripeFee ?? 0,
    netAfterFees: round2(collectedTotal - (order.stripeFee ?? 0) - refunded),
    chargeId: order.stripeChargeId ?? null,

    ageMinutes: Math.max(0, Math.round((Date.now() - new Date(order.createdAt).getTime()) / 60000)),
    // Server-side version token: the POS caches this as the baseline for an
    // unsent edit draft; on reopen it drops the draft if the server has moved on.
    updatedAt: new Date(order.updatedAt).getTime(),
    items: rows.map(r => ({
      id: r.id, menuItemId: r.menuItemId, name: r.name ?? 'Item',
      quantity: r.quantity, unitPrice: r.unitPrice, lineTotal: round2(r.unitPrice * r.quantity),
      tax: parseJSON<TaxLine[]>(r.taxDetails, []).map(t => ({ name: t.categoryName ?? 'Tax', amount: t.taxAmount ?? 0 })),
      specialInstructions: r.specialInstructions
    }))
  }
})
