import { eq } from 'drizzle-orm'
import Stripe from 'stripe'
import { z } from 'zod'
import { orders, refunds, restaurantSettings } from '~~/server/database/schema'
import { useDB } from '~~/server/database'
import { requirePermission } from '~~/server/utils/auth'
import { sendManualRefundEmail } from '~~/server/services/orderEmail'
import { getStripeOptionsForOrder } from '~~/server/utils/stripeUtils'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

const refundSchema = z.object({
  amount: z.number().positive(),
  reason: z.string().optional().default('Manual refund by admin')
})

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'orderRefund')
  const db = useDB()

  try {
    const orderId = parseInt(getRouterParam(event, 'id') as string)

    if (!orderId) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid order ID'
      })
    }

    // Validate request body
    const body = await readBody(event)
    const { amount, reason } = refundSchema.parse(body)
    const finalReason = !reason || reason.trim() === ''
      ? 'Manual refund by admin'
      : reason.includes('Manual refund by admin')
        ? reason
        : `${reason} - Manual refund by admin`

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

    // Check if order can be refunded
    if (order.status === 'cancelled') {
      throw createError({
        statusCode: 400,
        statusMessage: 'Cannot refund a cancelled order, please try doing this through Stripe if you believe there is a balance.'
      })
    }

    // Get existing refunds to calculate remaining balance
    const existingRefunds = await db.query.refunds.findMany({
      where: eq(refunds.orderId, orderId)
    })

    const totalRefunded = existingRefunds.reduce((sum, refund) => sum + refund.amount, 0)
    const remainingBalance = order.orderTotal - totalRefunded

    // Validate refund amount
    const stipeRefundAmount = (amount >= remainingBalance) ? undefined : Math.round(amount * 100)

    let refundProcessed = false
    let stripeRefundId = null

    // Process refund through Stripe if payment intent exists
    if (order.paymentIntentId) {
      try {
        const stripeOptions = await getStripeOptionsForOrder(order)
        const refund = await stripe.refunds.create({
          payment_intent: order.paymentIntentId,
          amount: stipeRefundAmount,
          reason: 'requested_by_customer',
          metadata: {
            orderId: orderId.toString(),
            reason: finalReason
          }
        }, stripeOptions)
        stripeRefundId = refund.id

        // Insert refund record
        await db.insert(refunds).values({
          orderId: orderId,
          amount: refund.amount / 100,
          refundReference: stripeRefundId,
          source: 'manual',
          reason: finalReason,
          refundInitiatedOn: new Date()
        })

        refundProcessed = true
        console.log(`✅ Stripe refund created: ${refund.id} for order ${orderId} ($${amount.toFixed(2)})`)
      }
      catch (stripeError: any) {
        console.error(`❌ Failed to process Stripe refund for order ${orderId}:`, stripeError.message)
        throw createError({
          statusCode: 500,
          statusMessage: `Stripe refund failed: ${stripeError.message}`
        })
      }
    }

    // Calculate new total refunded amount
    const newTotalRefunded = totalRefunded + amount

    // Determine new order status
    let newOrderStatus: 'refunded' | 'partly-refunded' | 'completed' = 'completed'
    if (order.status !== 'completed') {
      if (newTotalRefunded >= order.orderTotal) {
        newOrderStatus = 'refunded'
      }
      else {
        newOrderStatus = 'partly-refunded'
      }

      // Update order status
      await db
        .update(orders)
        .set({
          status: newOrderStatus,
          updatedAt: new Date()
        })
        .where(eq(orders.id, orderId))
    }

    // Send refund notification email
    if (order.email) {
      try {
        const settings = await db.select({
          restaurantName: restaurantSettings.restaurantName
        }).from(restaurantSettings).get()
        const restaurantName = settings?.restaurantName || 'My Restaurant'

        const pickupTime = order.pickupTime
          ? new Date(order.pickupTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
          : ''

        await sendManualRefundEmail(event, {
          customerName: order.name,
          customerEmail: order.email,
          orderId: order.displayOrderId || orderId.toString(),
          restaurantName,
          refundAmount: amount.toFixed(2),
          reason: finalReason,
          pickupTime
        })
      }
      catch (emailErr) {
        console.error('Failed to send manual refund email:', emailErr)
      }
    }

    return {
      success: true,
      refundProcessed,
      refundAmount: amount,
      stripeRefundId,
      newOrderStatus
    }
  }
  catch (error: any) {
    console.error('Error processing refund:', error)

    if (error.statusCode) {
      throw error // Re-throw createError errors
    }

    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to process refund'
    })
  }
})
