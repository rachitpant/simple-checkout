
import { useDB } from '~~/server/database';
import { orders, orderItems, users, weeks } from '~~/server/database/schema';
import { eq, desc, and, SQL } from 'drizzle-orm';
import { requireAdminSession } from '~~/server/utils/auth';

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
  
  const query = getQuery(event);
  const weekFilter = query.week as string;
  
  const db = useDB();
  
  try {
    // Build where conditions array
    const whereConditions: SQL[] = [];

    // Apply week filter if specified
    if (weekFilter && weekFilter !== 'all-time') {
      if (weekFilter === 'current') {
        // Get the active week
        const activeWeek = await db
          .select()
          .from(weeks)
          .where(eq(weeks.status, 'active'))
          .limit(1);
        
        if (activeWeek.length > 0) {
          whereConditions.push(eq(orders.weekId, activeWeek[0].id));
        } else {
          return { data: [] };
        }
      } else {
        // Specific week ID
        const weekId = parseInt(weekFilter);
        if (!isNaN(weekId)) {
          whereConditions.push(eq(orders.weekId, weekId));
        }
      }
    }

    // Build the complete query in one go
    const baseQuery = db
      .select({
        // Order fields
        id: orders.id,
        userId: orders.userId,
        weekId: orders.weekId,
        status: orders.status,
        orderTotal: orders.orderTotal,
        originalAmount: orders.originalAmount,
        couponCode: orders.couponCode,
        couponDiscountAmount: orders.couponDiscountAmount,
        orderType: orders.orderType,
        phoneNumber: orders.phoneNumber,
        email: orders.email,
        name: orders.name,
        paymentIntentId: orders.paymentIntentId,
        errorMessage: orders.errorMessage,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
      })
      .from(orders);

    // Apply where conditions if any exist, otherwise use base query
    const ordersQuery = whereConditions.length > 0 
      ? baseQuery.where(and(...whereConditions)).orderBy(desc(orders.createdAt))
      : baseQuery.orderBy(desc(orders.createdAt));

    // Execute the query
    const ordersResult = await ordersQuery.all();

    // Fetch order items for each order
    const ordersWithItems = await Promise.all(
      ordersResult.map(async (order) => {
        const items = await db
          .select()
          .from(orderItems)
          .where(eq(orderItems.orderId, order.id))
          .all();

        return {
          ...order,
          items
        };
      })
    );

    return { data: ordersWithItems };
  } catch (error) {
    console.error('Error fetching orders:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch orders'
    });
  }
});
