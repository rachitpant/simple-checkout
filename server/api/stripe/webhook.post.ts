import type { H3Event } from 'h3'
import { getRequestWebStream } from 'h3'
import type Stripe from 'stripe'
import { eq, and, isNull } from 'drizzle-orm'
import type { BatchItem } from 'drizzle-orm/batch'
import { useDB } from '~~/server/database'
import { orders, orderItems, menuItems, users, refunds, pendingCarts, restaurantSettings } from '~~/server/database/schema'
import { sendOrderConfirmationEmail, formatSelectedOptions, formatPickupTime } from '~~/server/services/orderEmail'
import { incrementCouponUsage } from '~~/server/utils/couponUtils'
import { logOrderEvent } from '~~/server/utils/orderAudit'
import type { PendingCartItem } from '~~/types'

/**
 * Read raw request body for Stripe webhook signature verification
 * On Cloudflare Workers, we must read the body before h3 parses it
 */
async function getRawRequestBody(event: H3Event): Promise<string> {
  try {
    const stream = getRequestWebStream(event)

    if (stream) {
      const reader = stream.getReader()
      const decoder = new TextDecoder()
      const chunks: string[] = []

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(decoder.decode(value, { stream: true }))
      }
      chunks.push(decoder.decode())
      return chunks.join('')
    }
    else {
      const body = await readRawBody(event, false)
      return body?.toString() || ''
    }
  }
  catch (err) {
    console.error('Error reading request body:', (err as Error).message)
    const body = await readRawBody(event, false)
    return body?.toString() || ''
  }
}

export default defineEventHandler(async (event) => {
  const stripe = await useStripe(event)
  // Mode-aware: live secret is set by the go-live toggle (STRIPE_WEBHOOK_SECRET_LIVE)
  const webhookSecret = getStripeWebhookSecret(event)
  if (!webhookSecret) {
    throw createError({ statusCode: 500, message: 'Stripe webhook secret not configured' })
  }

  const sig = getHeader(event, 'stripe-signature')
  const rawBody = await getRawRequestBody(event)

  if (!sig || !rawBody) {
    throw createError({
      statusCode: 400,
      message: 'Missing signature or body'
    })
  }

  // Verify webhook signature
  let stripeEvent: Stripe.Event

  try {
    stripeEvent = await stripe.webhooks.constructEventAsync(
      rawBody,
      sig,
      webhookSecret
    )
  }
  catch (err) {
    console.error('Webhook signature verification failed:', (err as Error).message)
    throw createError({
      statusCode: 400,
      message: 'Webhook signature verification failed'
    })
  }

  switch (stripeEvent.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = stripeEvent.data.object as Stripe.PaymentIntent
      await handlePaymentSuccess(event, paymentIntent)
      break

    case 'payment_intent.payment_failed':
      const failedIntent = stripeEvent.data.object as Stripe.PaymentIntent
      console.warn('Payment failed', failedIntent.last_payment_error?.message)
      break

    case 'charge.updated': {
      const charge = stripeEvent.data.object as Stripe.Charge
      await handleChargeUpdated(event, charge)
      break
    }

    case 'refund.created':
      const refund = stripeEvent.data.object as Stripe.Refund
      await handleRefundCreated(refund)
      break

    case 'refund.updated':
      const updatedRefund = stripeEvent.data.object as Stripe.Refund
      await handleRefundUpdated(updatedRefund)
      break

    default:
      console.log(`Unhandled event type: ${stripeEvent.type}`)
  }

  return { received: true }
})

async function handlePaymentSuccess(event: H3Event, paymentIntent: Stripe.PaymentIntent) {
  const stripe = await useStripe(event)
  const db = useDB()

  try {
    console.log('PaymentIntent was successful!', paymentIntent.id)

    // Idempotency: skip if an order already exists for this payment intent
    const existingOrder = await db.select({ id: orders.id })
      .from(orders)
      .where(eq(orders.paymentIntentId, paymentIntent.id))
      .get()
    if (existingOrder) {
      console.log(`Order ${existingOrder.id} already exists for payment intent ${paymentIntent.id}, skipping`)
      return existingOrder
    }

    const pendingCart = await db.select().from(pendingCarts)
      .where(eq(pendingCarts.paymentIntentId, paymentIntent.id))
      .get()

    if (!pendingCart) {
      throw new Error('No cart items found for payment intent')
    }

    // Prefer validatedCartItems (server-validated prices), fall back to cartItems
    const itemsJson = pendingCart.validatedCartItems || pendingCart.cartItems
    const cartItems: PendingCartItem[] = JSON.parse(itemsJson)

    if (!cartItems || cartItems.length === 0) {
      throw new Error('Cart items are empty')
    }

    const originalAmountStr = paymentIntent.metadata?.originalAmount
    const couponCode = paymentIntent.metadata?.couponCode || ''
    const couponDiscountAmountStr = paymentIntent.metadata?.couponDiscountAmount || '0.00'
    const taxAmountStr = paymentIntent.metadata?.taxAmount || '0.00'
    const taxDetailsStr = paymentIntent.metadata?.taxDetails || '[]'
    const tipAmountStr = paymentIntent.metadata?.tipAmount || '0.00'
    const tipTaxAmountStr = paymentIntent.metadata?.tipTaxAmount || '0.00'
    const tipTaxDetailsStr = paymentIntent.metadata?.tipTaxDetails || '[]'
    const serviceChargeAmountStr = paymentIntent.metadata?.serviceChargeAmount || '0.00'
    const serviceChargeTaxAmountStr = paymentIntent.metadata?.serviceChargeTaxAmount || '0.00'
    const serviceChargeTaxDetailsStr = paymentIntent.metadata?.serviceChargeTaxDetails || '[]'
    const pickupTimeStr = paymentIntent.metadata?.pickupTime || ''
    let errorMessage: string = ''

    // Get customer information
    let customerId: string | null = null
    if (typeof paymentIntent.customer === 'string') {
      customerId = paymentIntent.customer
    }
    let user = null
    if (customerId) {
      // Find user by Stripe customer ID
      user = await db.query.users.findFirst({
        where: eq(users.stripeCustomerId, customerId)
      })

      if (!user) {
        console.log(`User not found for Stripe customer ID: ${customerId}`)
      }
    }

    // Get contact details: prioritize checkout form values (metadata), then billing details, then user record
    let customerName = paymentIntent.metadata?.contactName || ''
    let customerEmail = paymentIntent.metadata?.contactEmail || ''
    let customerPhone = paymentIntent.metadata?.contactPhone || ''

    const webhookSettings = await db.select({ stripeAccountId: restaurantSettings.stripeAccountId }).from(restaurantSettings).limit(1).then(r => r[0])
    const stripeOptions = webhookSettings?.stripeAccountId ? { stripeAccount: webhookSettings.stripeAccountId } : {}

    if ((!customerName || !customerEmail) && paymentIntent.payment_method) {
      let paymentMethod: Stripe.PaymentMethod

      if (typeof paymentIntent.payment_method === 'string') {
        paymentMethod = await stripe.paymentMethods.retrieve(paymentIntent.payment_method, stripeOptions)
      }
      else {
        paymentMethod = paymentIntent.payment_method
      }

      customerName = customerName || paymentMethod.billing_details?.name || user?.name || ''
      customerEmail = customerEmail || paymentMethod.billing_details?.email || user?.email || ''
      customerPhone = customerPhone || paymentMethod.billing_details?.phone || user?.phone || ''
    }

    const currentMenuItems = await db.select()
      .from(menuItems)
      .where(and(
        eq(menuItems.available, true),
        eq(menuItems.hidden, false)
      )).all()
    const menuItemMap = new Map(currentMenuItems.map(p => [p.id, p]))

    // Calculate total amount (should match payment intent amount)
    const calculatedOriginalTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    const metadataOriginalAmount = parseFloat(originalAmountStr)
    if (Math.abs(calculatedOriginalTotal - metadataOriginalAmount) > 0.01) {
      errorMessage
        = `Original amount mismatch. Calculated: $${calculatedOriginalTotal}, `
          + `Metadata: $${metadataOriginalAmount}`
    }

    let discountAmount = 0
    if (couponCode && couponDiscountAmountStr) {
      discountAmount = parseFloat(couponDiscountAmountStr)
    }
    const taxAmount = parseFloat(taxAmountStr)
    const tipAmount = parseFloat(tipAmountStr)
    const tipTaxAmount = parseFloat(tipTaxAmountStr)
    const serviceChargeAmount = parseFloat(serviceChargeAmountStr)
    const serviceChargeTaxAmount = parseFloat(serviceChargeTaxAmountStr)
    const expectedFinalAmount = Math.max(0.5, calculatedOriginalTotal - discountAmount + taxAmount + tipAmount + tipTaxAmount + serviceChargeAmount + serviceChargeTaxAmount)
    const actualPaymentAmount = paymentIntent.amount / 100 // Convert from cents

    if (Math.abs(expectedFinalAmount - actualPaymentAmount) > 0.60) {
      errorMessage
        += `Payment amount mismatch. Expected: $${expectedFinalAmount}, `
          + `Actual: $${actualPaymentAmount}, Original: $${calculatedOriginalTotal}, `
          + `Discount: $${discountAmount}`
    }

    // Prepare email cart items with product details
    const emailCartItems = cartItems.map((cartItem) => {
      const itemId = cartItem.menuItemId
      const item = menuItemMap.get(itemId)
      const lineTotal = (cartItem.price * cartItem.quantity).toFixed(2)
      return {
        name: item?.name || 'Unknown Item',
        options: formatSelectedOptions(cartItem.selectedOptions),
        specialInstructions: cartItem.specialInstructions || '',
        quantity: cartItem.quantity,
        lineTotal
      }
    })

    // Parse tax details into per-category lines for the email
    let taxLines: { categoryName: string, taxAmount: string }[] = []
    let totalTaxAmount = 0
    try {
      const parsed: { categoryName: string, taxAmount: number }[] = JSON.parse(taxDetailsStr)
      taxLines = parsed
        .filter(t => t.taxAmount > 0)
        .map(t => ({ categoryName: t.categoryName, taxAmount: t.taxAmount.toFixed(2) }))
      totalTaxAmount = parsed.reduce((sum, t) => sum + (t.taxAmount > 0 ? t.taxAmount : 0), 0)
    }
    catch { /* leave empty */ }

    // Build service charge label from restaurant settings
    let serviceChargeLabel = 'Gratuity'
    try {
      const settings = await useDB().select({
        tipLabel: restaurantSettings.tipLabel,
        mandatoryGratuityRate: restaurantSettings.mandatoryGratuityRate
      }).from(restaurantSettings).get()
      if (settings) {
        serviceChargeLabel = `${settings.tipLabel} (${settings.mandatoryGratuityRate}%)`
      }
    }
    catch { /* use default */ }

    let newOrder = null
    let orderCreationError = null
    let displayOrderId: string | null = null

    try {
      // Create order first
      // Convert HH:MM pickup time to a Date in restaurant's timezone
      let pickupTimeDate: Date | null = null
      if (pickupTimeStr) {
        const [hours, minutes] = pickupTimeStr.split(':').map(Number)
        if (!isNaN(hours) && !isNaN(minutes)) {
          const timezone = await getRestaurantTimezone()
          const now = getRestaurantNow(timezone)
          // Build a date in the restaurant's local timezone, then convert to UTC
          const year = now.getFullYear()
          const month = now.getMonth()
          const day = now.getDate()
          // TZDate constructor interprets the components in the given timezone
          const { TZDate } = await import('@date-fns/tz')
          pickupTimeDate = new TZDate(year, month, day, hours, minutes, 0, 0, timezone)
        }
      }

      [newOrder] = await db.insert(orders).values({
        userId: user?.id,
        status: 'pending',
        orderTotal: paymentIntent.amount / 100,
        originalAmount: metadataOriginalAmount,
        couponCode: couponCode || null,
        couponDiscountAmount: discountAmount,
        taxAmount,
        taxDetails: taxDetailsStr,
        tipAmount,
        tipTaxAmount,
        tipTaxDetails: tipTaxDetailsStr !== '[]' ? tipTaxDetailsStr : null,
        serviceChargeAmount,
        serviceChargeTaxAmount,
        serviceChargeTaxDetails: serviceChargeTaxDetailsStr !== '[]' ? serviceChargeTaxDetailsStr : null,
        orderType: 'online',
        errorMessage,
        phoneNumber: customerPhone,
        email: customerEmail,
        name: customerName,
        paymentIntentId: paymentIntent.id,
        stripeAccountId: webhookSettings?.stripeAccountId || null,
        ...(pickupTimeDate ? { pickupTime: pickupTimeDate } : {})
      }).returning()

      // Generate unguessable display order ID from payment intent ID
      const hash = paymentIntent.id
        .split('')
        .reduce((acc, char) => ((acc << 5) - acc + char.charCodeAt(0)) | 0, 0)
      const shortHash = Math.abs(hash).toString(36).toUpperCase().slice(0, 5).padStart(5, '0')
      displayOrderId = `${newOrder.id}-${shortHash}`

      await db.update(orders)
        .set({ displayOrderId })
        .where(eq(orders.id, newOrder.id))

      if (couponCode && couponCode.length > 0 && discountAmount > 0) {
        await incrementCouponUsage(couponCode, discountAmount)
      }

      // Prepare order items for batch execution
      const orderItemsInserts: BatchItem<'sqlite'>[] = []

      for (const cartItem of cartItems) {
        const itemId = cartItem.menuItemId
        const item = menuItemMap.get(itemId)!

        // Prepare order item insert
        orderItemsInserts.push(
          db.insert(orderItems).values({
            orderId: newOrder.id,
            menuItemId: itemId,
            image: item.image,
            quantity: cartItem.quantity,
            price: cartItem.price,
            selectedOptions: cartItem.selectedOptions ? JSON.stringify(cartItem.selectedOptions) : null,
            specialInstructions: cartItem.specialInstructions || null,
            taxDetails: cartItem.taxDetails ? JSON.stringify(cartItem.taxDetails) : null,
            tipTaxDetails: cartItem.tipTaxDetails ? JSON.stringify(cartItem.tipTaxDetails) : null,
            serviceChargeTaxDetails: cartItem.serviceChargeTaxDetails ? JSON.stringify(cartItem.serviceChargeTaxDetails) : null
          }) as BatchItem<'sqlite'>
        )
      }

      // Execute all order items in batch
      await db.batch([orderItemsInserts[0], ...orderItemsInserts.slice(1)])

      // Audit: the customer's online checkout is the start of this order's
      // timeline. Never let a logging failure fail the webhook (Stripe retries).
      try {
        await logOrderEvent(db, newOrder.id, { actorType: 'customer', actorId: null, actorName: customerName || 'Online customer' }, 'placed', {
          detail: {
            service: 'online',
            name: customerName || null,
            items: cartItems.map(ci => ({ menuItemId: ci.menuItemId, name: menuItemMap.get(ci.menuItemId)?.name, qty: ci.quantity, price: ci.price }))
          },
          amount: newOrder.orderTotal ?? paymentIntent.amount / 100
        })
      }
      catch (auditError) {
        console.error('Failed to write placed audit event:', auditError)
      }

      // Clean up pending cart now that order is created
      if (pendingCart) {
        await db.delete(pendingCarts)
          .where(eq(pendingCarts.cartRefId, pendingCart.cartRefId))
      }

      // Update payment intent metadata with order ID
      try {
        await stripe.paymentIntents.update(paymentIntent.id, {
          metadata: {
            ...paymentIntent.metadata,
            orderId: displayOrderId
          }
        }, stripeOptions)
      }
      catch (stripeError) {
        console.error('Failed to update payment intent metadata:', stripeError)
      }

      // Save Stripe charge ID and processing fee
      try {
        const chargeId = typeof paymentIntent.latest_charge === 'string'
          ? paymentIntent.latest_charge
          : (paymentIntent.latest_charge as Stripe.Charge | null)?.id
        if (chargeId) {
          const charge = await stripe.charges.retrieve(chargeId, { expand: ['balance_transaction'] }, stripeOptions)
          const balanceTx = charge.balance_transaction as Stripe.BalanceTransaction | null
          await db.update(orders)
            .set({
              stripeChargeId: chargeId,
              stripeFee: balanceTx?.fee != null ? balanceTx.fee / 100 : null
            })
            .where(eq(orders.id, newOrder.id))
        }
      }
      catch (feeError) {
        console.error('Failed to fetch Stripe charge/fee:', feeError)
      }

      console.log(`Order ${newOrder.id} created successfully for payment intent ${paymentIntent.id}`)
    }
    catch (error) {
      console.error('Error creating order:', error)
      orderCreationError = error
      // Continue to send email even if order creation failed
    }

    // Send order confirmation email
    try {
      if (customerEmail) {
        await sendOrderConfirmationEmail(event, {
          customerName: customerName || 'Valued Customer',
          customerEmail,
          accountEmail: user?.email,
          orderId: displayOrderId || newOrder?.id?.toString(),
          items: emailCartItems,
          subtotal: calculatedOriginalTotal.toFixed(2),
          couponCode: couponCode || '',
          discountAmount: discountAmount > 0 ? discountAmount.toFixed(2) : '',
          taxLines,
          tipAmount: tipAmount > 0 ? tipAmount.toFixed(2) : '',
          tipTaxAmount: tipTaxAmount > 0 ? tipTaxAmount.toFixed(2) : '',
          serviceChargeAmount: serviceChargeAmount > 0 ? serviceChargeAmount.toFixed(2) : '',
          serviceChargeTaxAmount: serviceChargeTaxAmount > 0 ? serviceChargeTaxAmount.toFixed(2) : '',
          totalTaxAmount: totalTaxAmount > 0 ? totalTaxAmount.toFixed(2) : '',
          serviceChargeLabel,
          totalAmount: (paymentIntent.amount / 100).toFixed(2),
          pickupTime: formatPickupTime(pickupTimeStr)
        })
      }
      else {
        console.warn('No customer email available for order confirmation')
      }
    }
    catch (emailError) {
      console.error('Failed to send order confirmation email:', emailError)
      // Don't throw here as the payment was successful
    }

    // Send push notification to admins
    try {
      const itemsSummary = emailCartItems.slice(0, 2)
        .map(i => `${i.name} x${i.quantity}`)
        .join(', ')
      const moreItems = emailCartItems.length > 2 ? ` and ${emailCartItems.length - 2} more` : ''

      await sendPushToAdmins({
        title: `New order from ${customerName || 'Guest'}!`,
        body: `Order #${displayOrderId || newOrder?.id} — $${(paymentIntent.amount / 100).toFixed(2)}\n${itemsSummary}${moreItems}`,
        url: `/admin/orders/${newOrder?.id}`,
        tag: `order-${newOrder?.id}`
      })
    }
    catch (pushError) {
      console.error('Failed to send push notification:', pushError)
    }

    // If order creation failed, throw the error after attempting to send email
    if (orderCreationError) {
      throw orderCreationError
    }

    return newOrder
  }
  catch (error) {
    console.error('Error processing payment success:', error)
    throw error
  }
}

async function handleRefundCreated(refund: Stripe.Refund) {
  const db = useDB()

  try {
    console.log('Refund created:', refund.id)
    // Idempotency (primary): any refund initiated inline — POS or web admin
    // endpoints — is already recorded with its Stripe refund id, and Stripe may
    // also redeliver this event. If we already have a row for this refund, do
    // nothing: recording again double-counts the refund and wrongly flips status.
    const alreadyRecorded = await db.query.refunds.findFirst({
      where: eq(refunds.refundReference, refund.id)
    })
    if (alreadyRecorded) {
      console.log('Refund already recorded, skipping webhook insert:', refund.id)
      return
    }
    // Belt-and-suspenders: also skip admin-initiated refunds by reason (covers a
    // race where the event arrives before the inline insert commits).
    const refundReason = refund.metadata?.reason
    if (refund.metadata?.source === 'pos_inline'
      || refundReason === 'Order cancelled'
      || refundReason === 'Order cancelled by admin'
      || refundReason?.includes('Manual refund by admin')
      || refundReason?.includes('Restaurant updated the order')) {
      console.log('Skipping adding refund to table in webhook. Refund id:', refund.id)
      console.log('Skipped refund reason:', refund.metadata?.reason)
      return // Do not process refunds for admin-initiated refunds, entries are inserted from the endpoint.
    }
    // Get the order associated with this refund
    const order = await db.query.orders.findFirst({
      where: eq(orders.paymentIntentId, refund.payment_intent as string)
    })

    if (!order) {
      console.warn(`No order found for refund ${refund.id}`)
      return
    }

    const existingRefunds = await db.query.refunds.findMany({
      where: eq(refunds.orderId, order.id)
    })

    // Calculate total existing refund amount
    const existingRefundAmount = existingRefunds.reduce((sum, r) => sum + r.amount, 0)

    // Add current refund amount
    const currentRefundAmount = refund.amount / 100 // Convert from cents
    const totalRefundAmount = existingRefundAmount + currentRefundAmount

    // Determine new order status based on total refund amount
    let newOrderStatus: 'cancelled' | 'refunded' | 'partly-refunded'

    if (totalRefundAmount >= order.orderTotal) {
      newOrderStatus = 'refunded'
    }
    else {
      newOrderStatus = 'partly-refunded'
    }

    // Update order status to cancelled
    await db.update(orders)
      .set({
        status: newOrderStatus,
        updatedAt: new Date()
      })
      .where(eq(orders.id, order.id))

    // Insert refund record
    await db.insert(refunds).values({
      orderId: order.id,
      amount: refund.amount / 100,
      reason: refund.metadata?.reason || refund.reason || 'other',
      refundReference: refund.id,
      arn: getRefundArn(refund)
    })

    console.log(`Refund processed for order ${order.id}`)
  }
  catch (error) {
    console.error('Error processing refund:', error)
    throw error
  }
}

function getRefundArn(refund: Stripe.Refund): string | null {
  const details = refund.destination_details as { card?: { reference?: string, reference_type?: string } } | null
  const card = details?.card
  if (card?.reference_type === 'acquirer_reference_number') return card.reference ?? null
  return null
}

async function handleRefundUpdated(refund: Stripe.Refund) {
  const arn = getRefundArn(refund)
  if (!arn) return

  const db = useDB()
  await db.update(refunds)
    .set({ arn })
    .where(eq(refunds.refundReference, refund.id))
}

async function handleChargeUpdated(event: H3Event, charge: Stripe.Charge) {
  if (!charge.id || !charge.balance_transaction) return

  const stripe = await useStripe(event)
  const db = useDB()
  const settings = await db.select({ stripeAccountId: restaurantSettings.stripeAccountId }).from(restaurantSettings).limit(1).then(r => r[0])
  const stripeOptions = settings?.stripeAccountId ? { stripeAccount: settings.stripeAccountId } : {}

  let fee: number | null = null
  if (typeof charge.balance_transaction === 'string') {
    const balanceTx = await stripe.balanceTransactions.retrieve(charge.balance_transaction, {}, stripeOptions)
    fee = balanceTx.fee
  }
  else {
    fee = (charge.balance_transaction as Stripe.BalanceTransaction).fee
  }

  if (fee == null) return

  await db.update(orders)
    .set({ stripeFee: fee / 100 })
    .where(and(eq(orders.stripeChargeId, charge.id), isNull(orders.stripeFee)))
}
