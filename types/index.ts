import { coupons, products, users, orders, orderItems, weeks, refunds } from '~~/server/database/schema';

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
export type Order = typeof orders.$inferSelect;
export type Refund = typeof refunds.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Week = typeof weeks.$inferSelect;

// Extended order type with related data
export interface OrderWithItems extends Order {
  items: OrderItem[]
}

// Week display type for dropdown
export interface WeekOption {
  value: string
  label: string
  weekId?: number
}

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

export interface CancelOrderResponse {
  success: boolean;
  refundProcessed: boolean;
  refundAmount: number;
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
