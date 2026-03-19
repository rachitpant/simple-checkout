
import { useDB } from '~~/server/database';
import { orders, orderItems } from '~~/server/database/schema';
import { desc, gte, lte, and } from 'drizzle-orm';
import { eq } from 'drizzle-orm';
import { requireAdminSession } from '~~/server/utils/auth';

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);

  const db = useDB();
  const query = getQuery(event);

  // Date range filtering
  const range = query.range as string | undefined;

  let startDate: Date | undefined;
  let endDate: Date | undefined;

  if (range === 'today') {
    const now = new Date();
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  } else if (range === 'week') {
    const now = new Date();
    const dayOfWeek = now.getDay();
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
    endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  } else if (range === 'month') {
    const now = new Date();
    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  }
  // 'all-time' or no range = no date filter

  try {
    const conditions = [];
    if (startDate) conditions.push(gte(orders.createdAt, startDate));
    if (endDate) conditions.push(lte(orders.createdAt, endDate));

    const ordersResult = await db
      .select({
        id: orders.id,
        userId: orders.userId,
        status: orders.status,
        orderTotal: orders.orderTotal,
        originalAmount: orders.originalAmount,
        couponCode: orders.couponCode,
        couponDiscountAmount: orders.couponDiscountAmount,
        orderType: orders.orderType,
        pickupTime: orders.pickupTime,
        phoneNumber: orders.phoneNumber,
        email: orders.email,
        name: orders.name,
        paymentIntentId: orders.paymentIntentId,
        errorMessage: orders.errorMessage,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
      })
      .from(orders)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(orders.createdAt))
      .all();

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
