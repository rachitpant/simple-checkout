import { useDB } from '~~/server/database';
import { coupons } from '~~/server/database/schema';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';
import { requireAdminSession } from '~~/server/utils/auth';

const createCouponSchema = createInsertSchema(coupons)

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
  
  try {
    const body = await readBody(event);
    const validatedData = createCouponSchema.parse(body);

    const newCoupon = await useDB().insert(coupons)
      .values({
        ...validatedData,
        usageCount: 0,
        aggregatedDiscountTracker: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()
      .get();

    setResponseStatus(event, 201);
    return { data: newCoupon };
  } catch (error: any) {

    // Handle unique constraint violation for coupon code
    if (error.message?.includes('UNIQUE constraint failed')) {
      throw createError({
        statusCode: 422,
        message: 'A coupon with this code already exists.',
      });
    }

    if (error instanceof z.ZodError) {
      throw createError({
        statusCode: 400,
        message: `Validation failed: ${error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join(', ')}`,
        cause: error.errors
      });
    }


    
    throw createError({
      statusCode: 500,
      message: 'Unable to create coupon: ' + (error instanceof Error ? error.message : 'Unknown error'),
    });
  }
});