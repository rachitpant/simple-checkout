import { eq, and, sql } from 'drizzle-orm';
import { useDB } from '~~/server/database';
import { coupons } from '~~/server/database/schema';

export interface CouponCalculationResult {
  isValid: boolean;
  discountAmount: number;
  couponCode: string;
  errorMessage?: string;
}

export async function calculateCouponDiscount(
  couponCode: string,
  cartTotal: number
): Promise<CouponCalculationResult> {
  try {
    const db = useDB();
    // Find the coupon
    const coupon = await db
      .select()
      .from(coupons)
      .where(eq(coupons.code, couponCode.toUpperCase()))
      .get();

    if (!coupon) {
      return {
        isValid: false,
        discountAmount: 0,
        couponCode,
        errorMessage: 'Invalid coupon code'
      };
    }

    // Check if coupon is active
    if (!coupon.isActive) {
      return {
        isValid: false,
        discountAmount: 0,
        couponCode,
        errorMessage: 'This coupon is no longer active'
      };
    }

    // Check expiration date
    if (coupon.validUntil && new Date(coupon.validUntil) < new Date()) {
      return {
        isValid: false,
        discountAmount: 0,
        couponCode,
        errorMessage: 'This coupon has expired'
      };
    }

    // Check usage limit
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return {
        isValid: false,
        discountAmount: 0,
        couponCode,
        errorMessage: 'This coupon has reached its usage limit'
      };
    }

    // Check minimum amount requirement
    if (coupon.minimumAmount && cartTotal < coupon.minimumAmount) {
      return {
        isValid: false,
        discountAmount: 0,
        couponCode,
        errorMessage: `Minimum order amount of $${coupon.minimumAmount.toFixed(2)} required`
      };
    }

    // Calculate discount amount
    let discountAmount = 0;

    if (coupon.discountType === 'percentage') {
      discountAmount = (cartTotal * coupon.percentageDiscount!) / 100;
      
      // Apply max discount cap if set
      if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
        discountAmount = coupon.maxDiscountAmount;
      }
    } else if (coupon.discountType === 'flat') {
      discountAmount = coupon.flatDiscountAmount!;
      
      // Don't allow discount to exceed cart total
      if (discountAmount > cartTotal) {
        discountAmount = cartTotal;
      }
    }

    // Round to 2 decimal places
    discountAmount = Math.round(discountAmount * 100) / 100;

    return {
      isValid: true,
      discountAmount,
      couponCode: coupon.code
    };

  } catch (error) {
    console.error('Error calculating coupon discount:', error);
    return {
      isValid: false,
      discountAmount: 0,
      couponCode,
      errorMessage: 'Error processing coupon'
    };
  }
}

export async function incrementCouponUsage(couponCode: string, discountAmount: number): Promise<void> {
  try {
    const db = useDB();
    await db
      .update(coupons)
      .set({
        usageCount: sql<number>`${coupons.usageCount} + 1`,
        aggregatedDiscountTracker: sql`${coupons.aggregatedDiscountTracker} + ${discountAmount}`,
        updatedAt: new Date()
      })
      .where(eq(coupons.code, couponCode.toUpperCase()));
  } catch (error) {
    console.error('Error incrementing coupon usage:', error);
    throw error;
  }
}