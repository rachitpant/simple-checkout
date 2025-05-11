import { products, users } from '~~/server/database/schema';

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


/*Errors*/

export class ProductUnavailableError extends Error {
  // Explicitly declare the name property to match Error's type
  name: string = 'ProductUnavailableError';

  constructor(message: string) { // Use lowercase 'string' type, not 'String'
    super(message);

    // Set the prototype explicitly for instanceof to work properly
    Object.setPrototypeOf(this, ProductUnavailableError.prototype);

    // Maintains proper stack trace (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}
