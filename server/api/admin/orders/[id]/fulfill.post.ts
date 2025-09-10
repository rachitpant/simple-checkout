
import { useDB } from '~~/server/database';
import { orders } from '~~/server/database/schema';
import { eq } from 'drizzle-orm';
import { requireAdminSession } from '~~/server/utils/auth';

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
  const db = useDB();
  try {
    const orderId = parseInt(getRouterParam(event, 'id') as string)
    
    if (!orderId) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid order ID'
      })
    }

    // Update order status to completed
    await db
      .update(orders)
      .set({ 
        status: 'completed',
        updatedAt: new Date()
      })
      .where(eq(orders.id, orderId));

    return { success: true };
  } catch (error) {
    console.error('Error fulfilling order:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fulfill order'
    })
  }
})
