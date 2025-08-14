import { coupons, products, users } from '~~/server/database/schema';

export interface Image {
  url: string;
  caption: string;
}

export type Product = typeof products.$inferSelect;
export type CartItem = {
  product: Product
  quantity: number
}
export type UserRow = typeof users.$inferSelect;

export type Coupon = typeof coupons.$inferSelect;


export type DiscountType = 'percentage' | 'flat';

export interface CreateCouponData {
  code: string
  discountType: DiscountType
  percentageDiscount?: number
  maxDiscountAmount?: number
  flatDiscountAmount?: number
  minimumAmount?: number
  usageLimit?: number
  validUntil?: string
  isActive: boolean
}

export interface UpdateCouponData {
  validUntil?: string
  isActive: boolean
}


/*Errors*/

export class ProductUnavailableError extends Error {
  // Explicitly declare the name property to match Error's type

  constructor(message: string) { // Use lowercase 'string' type, not 'String'
    super(message);

    // Set the prototype explicitly for instanceof to work properly
    Object.setPrototypeOf(this, ProductUnavailableError.prototype);

    // Maintains proper stack trace (only available on V8)
    // if (Error.captureStackTrace) {
    //   Error.captureStackTrace(this, this.constructor);
    // }
  }
}
