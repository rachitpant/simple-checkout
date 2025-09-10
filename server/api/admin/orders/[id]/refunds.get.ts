import { useDB } from '~~/server/database';
import { refunds } from '~~/server/database/schema';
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

    // Fetch all refunds for this order
    return await db
      .select()
      .from(refunds)
      .where(eq(refunds.orderId, orderId))
      .orderBy(refunds.refundInitiatedOn);
  } catch (error) {
    console.error('Error fetching order refunds:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch order refunds'
    })
  }
})
