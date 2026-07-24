import { eq, inArray } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { orders, orderItems, refunds, coupons, restaurantSettings, menuItems } from '~~/server/database/schema'
import { requirePermission } from '~~/server/utils/auth'
import { sendOrderUpdatedEmail } from '~~/server/services/orderEmail'
import { getStripeOptionsForOrder } from '~~/server/utils/stripeUtils'
import { logOrderEvent, webActor } from '~~/server/utils/orderAudit'

const editSchema = z.object({
  reason: z.enum(['kitchen', 'customer']),
  note: z.string().optional().default(''),
  items: z.array(z.object({
    orderItemId: z.number().int().positive(),
    newQuantity: z.number().int().min(0)
  })).min(1)
})

function scaleJsonAmounts(json: string | null | undefined, ratio: number): string | null {
  if (!json) return null
  try {
    const parsed = JSON.parse(json)
    if (!Array.isArray(parsed)) return json
    return JSON.stringify(parsed.map((entry: any) => ({
      ...entry,
      taxAmount: typeof entry.taxAmount === 'number' ? entry.taxAmount * ratio : entry.taxAmount,
      taxableAmount: typeof entry.taxableAmount === 'number' ? entry.taxableAmount * ratio : entry.taxableAmount
    })))
  }
  catch { return json }
}

export default defineEventHandler(async (event) => {
  const stripe = await useStripe(event)
  const { user } = await requirePermission(event, 'orderEdit')
  const db = useDB()

  const orderId = parseInt(getRouterParam(event, 'id') as string)
  if (!orderId) throw createError({ statusCode: 400, message: 'Invalid order ID' })

  const body = await readBody(event)
  const { reason, note, items: editedItems } = editSchema.parse(body)

  // Load order
  const order = await db.select().from(orders).where(eq(orders.id, orderId)).get()
  if (!order) throw createError({ statusCode: 404, message: 'Order not found' })
  if (order.status === 'cancelled' || order.status === 'refunded') {
    throw createError({ statusCode: 400, message: 'Cannot edit a cancelled or fully refunded order' })
  }

  // Load current order items and existing refunds
  const currentItems = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId)).all()
  const existingRefunds = await db.select().from(refunds).where(eq(refunds.orderId, orderId)).all()
  const previousRefundsTotal = existingRefunds.reduce((sum, r) => sum + r.amount, 0)

  // Effective order total = original Stripe charge minus any previous refunds
  // (orderTotal is never overwritten, so it always reflects the original charge)
  const effectiveCurrentTotal = Math.round((order.orderTotal - previousRefundsTotal) * 100) / 100

  // Build a map of edits: orderItemId → newQuantity
  const editMap = new Map(editedItems.map(e => [e.orderItemId, e.newQuantity]))

  // Validate: can only decrease quantity
  for (const item of currentItems) {
    const newQty = editMap.get(item.id)
    if (newQty !== undefined && newQty > item.quantity) {
      throw createError({ statusCode: 400, message: `Cannot increase quantity for item ${item.id}` })
    }
  }

  // Calculate new subtotal
  const newSubtotal = currentItems.reduce((sum, item) => {
    const newQty = editMap.has(item.id) ? editMap.get(item.id)! : item.quantity
    return sum + item.price * newQty
  }, 0)

  const originalSubtotal = order.originalAmount || currentItems.reduce((s, i) => s + i.price * i.quantity, 0)

  // Coupon recalculation
  let newCouponDiscount = 0
  let newCouponCode = order.couponCode || null

  if (order.couponCode) {
    const coupon = await db.select().from(coupons).where(eq(coupons.code, order.couponCode)).get()
    if (coupon) {
      const belowMinimum = coupon.minimumAmount != null && newSubtotal < coupon.minimumAmount

      if (belowMinimum) {
        // Remove coupon entirely
        newCouponCode = null
        newCouponDiscount = 0
      }
      else if (coupon.discountType === 'percentage' && coupon.percentageDiscount) {
        newCouponDiscount = newSubtotal * (coupon.percentageDiscount / 100)
        if (coupon.maxDiscountAmount) newCouponDiscount = Math.min(newCouponDiscount, coupon.maxDiscountAmount)
      }
      else if (coupon.discountType === 'flat' && coupon.flatDiscountAmount) {
        newCouponDiscount = Math.min(coupon.flatDiscountAmount, newSubtotal)
      }
    }
  }

  // Tip: proportional
  const subtotalRatio = originalSubtotal > 0 ? newSubtotal / originalSubtotal : 0
  const newTipAmount = Math.round((order.tipAmount || 0) * subtotalRatio * 100) / 100
  const newTipTaxAmount = Math.round((order.tipTaxAmount || 0) * subtotalRatio * 100) / 100

  // Service charge: re-apply original rate
  const scRate = originalSubtotal > 0 ? (order.serviceChargeAmount || 0) / originalSubtotal : 0
  const newServiceCharge = Math.round(newSubtotal * scRate * 100) / 100
  const scScaleRatio = (order.serviceChargeAmount || 0) > 0 ? newServiceCharge / (order.serviceChargeAmount || 1) : 0
  const scTaxRatio = (order.serviceChargeAmount || 0) > 0
    ? (order.serviceChargeTaxAmount || 0) / (order.serviceChargeAmount || 1)
    : 0
  const newServiceChargeTax = Math.round(newServiceCharge * scTaxRatio * 100) / 100
  const newServiceChargeTaxDetails = scaleJsonAmounts(order.serviceChargeTaxDetails, scScaleRatio)
  const newTipTaxDetails = scaleJsonAmounts(order.tipTaxDetails, subtotalRatio)

  // Tax: sum scaled per-item tax details
  let newTaxAmount = 0
  const newTaxDetails: any[] = []
  const taxCategoryMap = new Map<string, { categoryName: string, rate: number, taxableAmount: number, taxAmount: number, categoryId: number }>()

  for (const item of currentItems) {
    const newQty = editMap.has(item.id) ? editMap.get(item.id)! : item.quantity
    if (newQty === 0 || !item.taxDetails) continue
    const itemRatio = newQty / item.quantity
    try {
      const parsed = JSON.parse(item.taxDetails as string)
      for (const t of parsed) {
        const key = `${t.categoryId}`
        const existing = taxCategoryMap.get(key)
        if (existing) {
          existing.taxAmount += t.taxAmount * itemRatio
          existing.taxableAmount += t.taxableAmount * itemRatio
        }
        else {
          taxCategoryMap.set(key, {
            categoryId: t.categoryId,
            categoryName: t.categoryName,
            rate: t.rate,
            taxableAmount: t.taxableAmount * itemRatio,
            taxAmount: t.taxAmount * itemRatio
          })
        }
      }
    }
    catch { /* skip malformed */ }
  }
  for (const entry of taxCategoryMap.values()) {
    entry.taxAmount = Math.round(entry.taxAmount * 100) / 100
    entry.taxableAmount = Math.round(entry.taxableAmount * 100) / 100
    newTaxDetails.push(entry)
    newTaxAmount += entry.taxAmount
  }
  newTaxAmount = Math.round(newTaxAmount * 100) / 100

  // New total before adminDiscount
  let newTotal = newSubtotal - newCouponDiscount + newTaxAmount + newTipAmount + newTipTaxAmount + newServiceCharge + newServiceChargeTax
  newTotal = Math.round(newTotal * 100) / 100

  // adminDiscount: cap against effectiveCurrentTotal (not original orderTotal)
  // This handles the edge case where coupon removal pushes newTotal above what the customer currently owes
  let adminDiscount = 0
  if (newTotal > effectiveCurrentTotal) {
    adminDiscount = Math.round((newTotal - effectiveCurrentTotal) * 100) / 100
    newTotal = effectiveCurrentTotal
  }

  const refundAmount = Math.round((effectiveCurrentTotal - newTotal) * 100) / 100

  // Issue Stripe refund if meaningful
  let stripeRefundId: string | null = null
  if (refundAmount >= 0.50 && order.paymentIntentId) {
    const stripeOptions = await getStripeOptionsForOrder(order)
    const stripeRefund = await stripe.refunds.create({
      payment_intent: order.paymentIntentId,
      amount: Math.round(refundAmount * 100),
      reason: 'requested_by_customer',
      metadata: {
        orderId: orderId.toString(),
        reason: `Restaurant updated the order - ${reason === 'kitchen' ? 'Kitchen unavailability' : 'Customer requested'}`
      }
    }, stripeOptions)
    stripeRefundId = stripeRefund.id
  }

  // Persist refund record
  const actor = webActor(user)
  if (refundAmount >= 0.01) {
    await db.insert(refunds).values({
      orderId,
      amount: refundAmount,
      refundReference: stripeRefundId,
      source: 'edit',
      reason: `Restaurant updated the order - ${reason === 'kitchen' ? 'Kitchen unavailability' : 'Customer requested'}${note ? ` (${note})` : ''}`,
      actorId: actor.actorId,
      actorName: actor.actorName,
      refundInitiatedOn: new Date()
    })
  }

  // Update/delete order items and scale their tax details
  for (const item of currentItems) {
    const newQty = editMap.has(item.id) ? editMap.get(item.id)! : item.quantity
    if (newQty === 0) {
      await db.delete(orderItems).where(eq(orderItems.id, item.id))
    }
    else if (newQty !== item.quantity) {
      const itemRatio = newQty / item.quantity
      await db.update(orderItems).set({
        quantity: newQty,
        taxDetails: scaleJsonAmounts(item.taxDetails, itemRatio),
        tipTaxDetails: scaleJsonAmounts(item.tipTaxDetails, itemRatio),
        serviceChargeTaxDetails: scaleJsonAmounts(item.serviceChargeTaxDetails, itemRatio),
        updatedAt: new Date()
      }).where(eq(orderItems.id, item.id))
    }
  }

  // Audit trail: record which lines this web edit removed / reduced, and the
  // refund it triggered, attributed to the signed-in admin. Web edits can only
  // decrease, so there is never an items_added here.
  const nameRows = await db.select({ id: menuItems.id, name: menuItems.name }).from(menuItems)
    .where(inArray(menuItems.id, [...new Set(currentItems.map(i => i.menuItemId))])).all()
  const nameById = new Map(nameRows.map(r => [r.id, r.name]))
  const removedLines = currentItems.filter(i => editMap.get(i.id) === 0)
    .map(i => ({ menuItemId: i.menuItemId, name: nameById.get(i.menuItemId) ?? `Item ${i.menuItemId}`, qty: i.quantity }))
  const changedLines = currentItems.filter(i => editMap.has(i.id) && editMap.get(i.id)! !== 0 && editMap.get(i.id)! !== i.quantity)
    .map(i => ({ menuItemId: i.menuItemId, name: nameById.get(i.menuItemId) ?? `Item ${i.menuItemId}`, from: i.quantity, to: editMap.get(i.id)! }))
  if (removedLines.length) await logOrderEvent(db, orderId, actor, 'items_removed', { detail: { items: removedLines } })
  if (changedLines.length) await logOrderEvent(db, orderId, actor, 'qty_changed', { detail: { items: changedLines } })
  if (refundAmount >= 0.01) {
    await logOrderEvent(db, orderId, actor, 'refund_issued', {
      detail: { amount: refundAmount, source: 'edit', reason, note: note || null, stripeRefundId }, amount: -refundAmount
    })
  }

  // Update order
  await db.update(orders).set({
    originalAmount: Math.round(newSubtotal * 100) / 100,
    couponCode: newCouponCode,
    couponDiscountAmount: Math.round(newCouponDiscount * 100) / 100,
    taxAmount: newTaxAmount,
    taxDetails: newTaxDetails.length > 0 ? JSON.stringify(newTaxDetails) : order.taxDetails,
    tipAmount: newTipAmount,
    tipTaxAmount: newTipTaxAmount,
    tipTaxDetails: newTipTaxDetails,
    serviceChargeAmount: newServiceCharge,
    serviceChargeTaxAmount: newServiceChargeTax,
    serviceChargeTaxDetails: newServiceChargeTaxDetails,
    adminDiscount,
    // orderTotal intentionally NOT updated — it always holds the original Stripe charge.
    // Refunds in the refunds table capture what was returned. Net = orderTotal - sum(refunds).
    isEdited: true,
    editedAt: new Date(),
    editReason: reason,
    editNote: note || null,
    updatedAt: new Date()
  }).where(eq(orders.id, orderId))

  // Update Stripe PI metadata
  if (order.paymentIntentId) {
    try {
      const piStripeOptions = await getStripeOptionsForOrder(order)
      await stripe.paymentIntents.update(order.paymentIntentId, {
        metadata: {
          originalAmount: (Math.round(newSubtotal * 100) / 100).toFixed(2),
          taxAmount: newTaxAmount.toFixed(2),
          taxDetails: JSON.stringify(newTaxDetails),
          tipAmount: newTipAmount.toFixed(2),
          tipTaxAmount: newTipTaxAmount.toFixed(2),
          serviceChargeAmount: newServiceCharge.toFixed(2),
          serviceChargeTaxAmount: newServiceChargeTax.toFixed(2),
          couponCode: newCouponCode || '',
          couponDiscountAmount: (Math.round(newCouponDiscount * 100) / 100).toFixed(2),
          adminDiscount: adminDiscount.toFixed(2),
          editedAt: new Date().toISOString(),
          editReason: reason
        }
      }, piStripeOptions)
    }
    catch (e) {
      console.error('Failed to update Stripe PI metadata after edit:', e)
    }
  }

  // Send email notification
  try {
    if (order.email) {
      // Fetch updated items for email
      const updatedItems = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId)).all()
      const allRefunds = await db.select().from(refunds).where(eq(refunds.orderId, orderId)).all()

      // Get restaurant settings
      const settings = await db.select({
        restaurantName: restaurantSettings.restaurantName,
        tipLabel: restaurantSettings.tipLabel,
        mandatoryGratuityRate: restaurantSettings.mandatoryGratuityRate
      }).from(restaurantSettings).get()
      const restaurantName = settings?.restaurantName || 'My Restaurant'
      const serviceChargeLabel = `${settings?.tipLabel || 'Gratuity'} (${settings?.mandatoryGratuityRate || 0}%)`

      const emailItems = updatedItems.map(item => ({
        name: item.menuItemId.toString(), // name resolved client-side; server resolves below
        options: '',
        specialInstructions: item.specialInstructions || '',
        quantity: item.quantity,
        lineTotal: (item.price * item.quantity).toFixed(2)
      }))

      // Resolve names from menuItems
      const { menuItems } = await import('~~/server/database/schema')
      const menuItemIds = [...new Set(updatedItems.map(i => i.menuItemId))]
      const menuRows = menuItemIds.length > 0
        ? await db.select({ id: menuItems.id, name: menuItems.name }).from(menuItems).where(inArray(menuItems.id, menuItemIds)).all()
        : []
      const nameMap = new Map(menuRows.map(r => [r.id, r.name]))

      const resolvedItems = updatedItems.map(item => {
        let options = ''
        if (item.selectedOptions) {
          try {
            const opts = JSON.parse(item.selectedOptions as string)
            options = opts.map((g: any) => `${g.groupName}: ${g.choices.map((c: any) => c.name).join(', ')}`).join(' | ')
          }
          catch { /* ignore */ }
        }
        return {
          name: nameMap.get(item.menuItemId) || `Item ${item.menuItemId}`,
          options,
          specialInstructions: item.specialInstructions || '',
          quantity: item.quantity,
          lineTotal: (item.price * item.quantity).toFixed(2)
        }
      })

      // Build tax lines for email
      const taxLines = newTaxDetails.filter(t => t.taxAmount > 0).map((t: any) => ({
        categoryName: t.categoryName,
        taxAmount: t.taxAmount.toFixed(2)
      }))

      // Prior refunds (excluding this one)
      const priorRefunds = allRefunds.slice(0, -1).map(r => ({
        amount: r.amount.toFixed(2),
        reason: r.reason || 'Refund'
      }))

      await sendOrderUpdatedEmail(event, {
        customerName: order.name,
        customerEmail: order.email,
        orderId: order.displayOrderId || orderId.toString(),
        restaurantName,
        editReason: reason === 'kitchen' ? 'Kitchen unavailability' : 'Customer requested',
        editNote: note || '',
        items: resolvedItems,
        subtotal: (Math.round(newSubtotal * 100) / 100).toFixed(2),
        couponCode: newCouponCode || '',
        discountAmount: newCouponDiscount > 0 ? (Math.round(newCouponDiscount * 100) / 100).toFixed(2) : '',
        adminDiscountAmount: adminDiscount > 0 ? adminDiscount.toFixed(2) : '',
        taxLines,
        totalTaxAmount: newTaxAmount > 0 ? newTaxAmount.toFixed(2) : '',
        tipAmount: newTipAmount > 0 ? newTipAmount.toFixed(2) : '',
        tipTaxAmount: newTipTaxAmount > 0 ? newTipTaxAmount.toFixed(2) : '',
        serviceChargeAmount: newServiceCharge > 0 ? newServiceCharge.toFixed(2) : '',
        serviceChargeLabel,
        totalAmount: newTotal.toFixed(2),
        refundAmount: refundAmount >= 0.01 ? refundAmount.toFixed(2) : '',
        priorRefunds,
        pickupTime: order.pickupTime ? new Date(order.pickupTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''
      })
    }
  }
  catch (emailErr) {
    console.error('Failed to send order updated email:', emailErr)
  }

  return { success: true, refundAmount, newTotal }
})
