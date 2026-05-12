import Stripe from 'stripe'
import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { orders, refunds, restaurantSettings } from '~~/server/database/schema'
import { requirePermission } from '~~/server/utils/auth'
import { getStripeOptionsForOrder } from '~~/server/utils/stripeUtils'
import { sendOrderCancelledEmail } from '~~/server/services/orderEmail'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'orderEdit')
  const db = useDB()

  try {
    const orderId = parseInt(getRouterParam(event, 'id') as string)

    if (!orderId) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid order ID'
      })
    }

    // Get the order
    const order = await db.query.orders.findFirst({
      where: eq(orders.id, orderId)
    })

    if (!order) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Order not found'
      })
    }

    // Check if order can be cancelled
    if (order.status === 'cancelled') {
      throw createError({
        statusCode: 400,
        statusMessage: 'Order is already cancelled'
      })
    }

    let refundProcessed = false
    let refundAmount = 0

    // Process refund if payment intent exists
    if (order.paymentIntentId) {
      try {
        const stripeOptions = await getStripeOptionsForOrder(order)
        const refund = await stripe.refunds.create({
          payment_intent: order.paymentIntentId,
          // No amount specified - Stripe will refund the remaining balance
          reason: 'requested_by_customer',
          metadata: {
            orderId: orderId.toString(),
            reason: 'Order cancelled by admin'
          }
        }, stripeOptions)

        // Insert refund record with the actual refunded amount from Stripe
        await db.insert(refunds).values({
          orderId: orderId,
          amount: refund.amount / 100,
          refundReference: refund.id,
          source: 'cancel',
          reason: 'Order cancelled by admin',
          refundInitiatedOn: new Date()
        })

        refundProcessed = true
        refundAmount = refund.amount / 100
        console.log(`✅ Refunded cancelled order ${orderId}: ${refund.id} ($${refundAmount.toFixed(2)})`)
      }
      catch (refundError: any) {
        console.error(`❌ Failed to process refund for order ${orderId}:`, refundError.message)
        // Continue with cancellation even if refund fails
      }
    }

    // Update order status to cancelled
    await db
      .update(orders)
      .set({
        status: 'cancelled',
        updatedAt: new Date()
      })
      .where(eq(orders.id, orderId))

    // Send cancellation email if customer email exists
    if (order.email) {
      try {
        const settings = await db.select({ restaurantName: restaurantSettings.restaurantName }).from(restaurantSettings).get()
        await sendOrderCancelledEmail(event, {
          customerName: order.name || 'Customer',
          customerEmail: order.email,
          orderId: order.displayOrderId || orderId.toString(),
          restaurantName: settings?.restaurantName || 'Restaurant',
          refundProcessed,
          refundAmount: `$${refundAmount.toFixed(2)}`
        })
      }
      catch (emailError) {
        console.error('Failed to send cancellation email:', emailError)
      }
    }

    return {
      success: true,
      refundProcessed,
      refundAmount
    }
  }
  catch (error: any) {
    console.error('Error cancelling order:', error)
    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to cancel order'
    })
  }
})
