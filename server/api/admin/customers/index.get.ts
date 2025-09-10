
import { useDB } from '~~/server/database';
import { users } from '~~/server/database/schema';
import { desc } from 'drizzle-orm';
import { requireAdminSession } from '~~/server/utils/auth';

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
  
  const db = useDB();
  
  try {
    // Fetch all users/customers
    const customersResult = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
        // Add any other customer-related fields from your schema
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .all();

    // Transform the data to match the Customer interface
    const customers = customersResult.map(customer => ({
      id: customer.id.toString(),
      name: customer.name || '',
      email: customer.email || '',
      phone: customer.phone || '',
      joinDate: new Date(customer.createdAt).toISOString(),
      orderCount: 0, // TODO: Calculate from orders table
      totalSpent: 0, // TODO: Calculate from orders table
      lastOrderDate: null, // TODO: Get from orders table
      notes: '', // TODO: Add notes field to schema if needed
      isSubscriber: false, // TODO: Determine from subscription data
      subscription: undefined // TODO: Fetch subscription data if exists
    }));

    return { data: customers };
  } catch (error) {
    console.error('Error fetching customers:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch customers'
    });
  }
});
