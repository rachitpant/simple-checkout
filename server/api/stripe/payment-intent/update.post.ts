import Stripe from 'stripe';
import { CartItem, Product } from '~~/types';
import { calculateCouponDiscount } from '~~/server/utils/couponUtils';

const config = useRuntimeConfig();
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
});

const CART_PAYMENT_INTENT_COOKIE_NAME = 'dandy_breeze_payment_intent';
const CART_COOKIE_NAME = 'dandy_breeze_shopping_cart';
const CART_COUPON_CODE_COOKIE_NAME = 'dandy_breeze_cart_coupon_code';

export default defineEventHandler(async (event) => {
    const cartCookie = getCookie(event, CART_COOKIE_NAME);
    const cartItems = cartCookie ? (JSON.parse(cartCookie) || []) as CartItem[] : [];
    const couponCode = getCookie(event, CART_COUPON_CODE_COOKIE_NAME);

    if(getHeader(event, 'referer')?.includes('order-status')){
      throw createError({
        statusCode: 400,
        statusMessage: 'INVALID_STATE',
        message: 'Payment intent cannot be updated from the order status page',
      });
    }
    // Ensure cart is not empty
    if (cartItems.length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'CART_EMPTY',
        message: 'Cart is empty',
      });
    }

    const paymentIntentId = getCookie(event, CART_PAYMENT_INTENT_COOKIE_NAME);

    const stripeCustomerId = await getUserSession(event).then(session => session.user?.stripeCustomerId) || undefined;

    if (!paymentIntentId || paymentIntentId.length == 0) {
      throw createError({
        statusCode: 400,
        message: 'No active payment intent found',
      });
    }

    // Fetch current inventory
    const inventory = await $fetch<Product[]>('/api/inventory');

    // Verify prices and create simplified cart items
    const simplifiedCartItems = [];
    let amount = 0;
    for (const item of cartItems) {
      const inventoryItem = inventory.find(p => p.id === item.product.id);
      if (!inventoryItem || inventoryItem.price !== item.product.price) {
        throw createError({
          statusCode: 422,
          message: `Price mismatch or product not found for item ${item.product.id}`,
        });
      }
      amount += inventoryItem.price * item.quantity;
      simplifiedCartItems.push({
        productId: item.product.id,
        price: inventoryItem.price,
        quantity: item.quantity
      });
    }

    let amountInCents = Math.round(amount * 100); // Convert to cents
    let couponResult: CouponCalculationResult= {} as CouponCalculationResult;
    if( couponCode && couponCode.length > 0){
      couponResult = await calculateCouponDiscount(couponCode, amount);
      if (couponResult.isValid){
        const finalAmount = Math.max(0.5, amount - couponResult.discountAmount);
        amountInCents = Math.round(finalAmount * 100);
      } else {
        // Remove coupon code from cookies if its invalid.
        setCookie(event, CART_COUPON_CODE_COOKIE_NAME, '', {
          maxAge: 0,
          path: '/',
        });
      }

    }


    return await stripe.paymentIntents.update(paymentIntentId, {
      amount: amountInCents,
      customer: stripeCustomerId,
      metadata: {
        cartItems: JSON.stringify(simplifiedCartItems),
        couponCode: couponCode || '',
        couponDiscountAmount:  couponResult?.discountAmount?.toFixed(2) || "0.00",
        originalAmount: amount.toFixed(2),
      },
    });
});
