
import Stripe from 'stripe';
import { eq, and, inArray } from 'drizzle-orm';
import { useDB } from '~~/server/database';
import { orders, weeks, refunds } from '~~/server/database/schema';
import { requireAdminSession } from '~~/server/utils/auth';

const config = useRuntimeConfig();
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
});

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
  try {
    const body = await readBody(event);
    const { unpickedOrderIds = [], refundUnfulfilledOrders = false } = body;

    const db = useDB();

    // Get the currently active week
    const activeWeek = await db.query.weeks.findFirst({
      where: eq(weeks.status, 'active'),
      orderBy: (weeks, { desc }) => [desc(weeks.endDate)]
    });

    if (!activeWeek) {
      throw createError({
        statusCode: 404,
        message: 'No active week found to close'
      });
    }

    // Get all pending orders for the current week
    const pendingOrders = await db.query.orders.findMany({
      where: and(
        eq(orders.weekId, activeWeek.id),
        eq(orders.status, 'pending')
      )
    });

    // If no pending orders, just close the week (empty week is valid)
    if (pendingOrders.length === 0) {
      await db.update(weeks)
        .set({
          status: 'closed',
          updatedAt: new Date()
        })
        .where(eq(weeks.id, activeWeek.id));

      console.log(`✅ Week ${activeWeek.id} closed successfully (no orders)`);

      return {
        success: true,
        weekId: activeWeek.id,
        summary: {
          completedOrders: 0,
          unpickedOrders: 0,
          refundedOrders: 0
        }
      };
    }

    // Separate orders into picked up and unpicked
    const pickedUpOrderIds = pendingOrders
      .filter(order => !unpickedOrderIds.includes(order.id))
      .map(order => order.id);

    const unpickedOrders = pendingOrders.filter(order => 
      unpickedOrderIds.includes(order.id)
    );

    // Start transaction-like operations
    const updates = [];

    // Mark picked up orders as completed
    if (pickedUpOrderIds.length > 0) {
      updates.push(
        db.update(orders)
          .set({ 
            status: 'completed',
            updatedAt: new Date()
          })
          .where(inArray(orders.id, pickedUpOrderIds))
      );
    }

    // Handle unpicked orders
    if (unpickedOrders.length > 0) {
      if (refundUnfulfilledOrders) {
        // Process refunds for unpicked orders
        const refundPromises = unpickedOrders.map(async (order) => {
          try {
            // Only refund if there's a payment intent ID
            if (order.paymentIntentId) {
              const refund = await stripe.refunds.create({
                payment_intent: order.paymentIntentId,
                reason: 'requested_by_customer',
                metadata: {
                  orderId: order.id.toString(),
                  reason: 'Order not picked up - week closed'
                }
              });

              // Insert refund record
              await db.insert(refunds).values({
                orderId: order.id,
                orderItemId: null, // Full order refund
                amount: refund.amount / 100, // Convert from cents to dollars
                refundReference: refund.id,
                reason: 'Order not picked up - week closed',
                refundInitiatedOn: new Date()
              });

              console.log(`✅ Refunded order ${order.id}: ${refund.id}`);
              return { orderId: order.id, refundId: refund.id, success: true };
            } else {
              console.warn(`⚠️ Order ${order.id} has no payment intent ID, skipping refund`);
              return { orderId: order.id, success: false, reason: 'No payment intent ID' };
            }
          } catch (error: any) {
            console.error(`❌ Failed to refund order ${order.id}:`, error.message);
            return { orderId: order.id, success: false, error: error.message };
          }
        });

        const refundResults = await Promise.allSettled(refundPromises);
        
        // Mark refunded orders as cancelled
        updates.push(
          db.update(orders)
            .set({ 
              status: 'cancelled',
              updatedAt: new Date()
            })
            .where(inArray(orders.id, unpickedOrderIds))
        );
      } else {
        // Keep unpicked orders as pending (no status change needed)
        console.log(`Keeping ${unpickedOrders.length} unpicked orders as pending`);
      }
    }

    // Close the week
    updates.push(
      db.update(weeks)
        .set({ 
          status: 'closed',
          updatedAt: new Date()
        })
        .where(eq(weeks.id, activeWeek.id))
    );

    // Execute all updates
    if (updates.length > 0) {
      await db.batch([updates[0], ...updates.slice(1)]);
    }

    console.log(`✅ Week ${activeWeek.id} closed successfully`);
    console.log(`📊 Summary: ${pickedUpOrderIds.length} completed, ${unpickedOrders.length} unpicked`);

    return {
      success: true,
      weekId: activeWeek.id,
      summary: {
        completedOrders: pickedUpOrderIds.length,
        unpickedOrders: unpickedOrders.length,
        refundedOrders: refundUnfulfilledOrders ? unpickedOrders.length : 0
      }
    };

  } catch (error: any) {
    console.error('Error closing week:', error);
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to close week'
    });
  }
});
