import { useDB } from '~~/server/database';
import { coupons } from '~~/server/database/schema';
import type { UpdateCouponData, Coupon } from '~~/types';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { requireAdminSession } from '~~/server/utils/auth';

const updateCouponSchema = z.object({
  validUntil: z.string().optional().transform(val => val ? new Date(val) : undefined),
  isActive: z.boolean(),
});

const unableToUpdateCouponError = createError({
  statusCode: 422,
  message: 'Unable to update the coupon. Please check your input values.',
});

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
  
  try {
    const id = parseInt(event.context.params!.id);
    
    if (isNaN(id)) {
      throw createError({
        statusCode: 400,
        message: 'Invalid coupon ID.',
      });
    }

    const body = await readBody(event);
    const { isActive, validUntil } = updateCouponSchema.parse(body);

    const updatedCoupon = await useDB().update(coupons)
      .set({
        isActive,
        validUntil,
        updatedAt: new Date(),
      })
      .where(eq(coupons.id, id))
      .returning()
      .get();

    if (!updatedCoupon) {
      throw createError({
        statusCode: 404,
        message: 'Coupon not found.',
      });
    }

    setResponseStatus(event, 200);
    return { data: updatedCoupon as Coupon };
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      throw createError({
        statusCode: 400,
        message: `Validation failed: ${error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join(', ')}`,
        cause: error.errors
      });
    }
    
    if (error.statusCode) {
      throw error;
    }
    
    throw createError({
      statusCode: 500,
      message: 'Unable to update coupon: ' + (error instanceof Error ? error.message : 'Unknown error'),
    });
  }
});