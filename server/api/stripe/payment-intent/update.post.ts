import Stripe from 'stripe';
import { CartItem, MenuItem } from '~~/types';
import { calculateCouponDiscount } from '~~/server/utils/couponUtils';
import { validateSelectedOptions, getOptionsSurcharge } from '~~/server/utils/optionUtils';
import { useDB } from '~~/server/database';
import { pendingCarts } from '~~/server/database/schema';

const config = useRuntimeConfig();
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
});

const CART_PAYMENT_INTENT_COOKIE_NAME = 'store_payment_intent';
const CART_COOKIE_NAME = 'store_shopping_cart';
const CART_COUPON_CODE_COOKIE_NAME = 'store_cart_coupon_code';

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

    // Fetch current inventory and timezone
    const [inventory, timezone] = await Promise.all([
      $fetch<MenuItem[]>('/api/inventory'),
      getRestaurantTimezone(),
    ]);

    // Verify prices and create simplified cart items
    const simplifiedCartItems = [];
    let amount = 0;
    for (const item of cartItems) {
      const menuItem = item.menuItem || (item as any).product; // backward compat for old cart cookies
      const inventoryItem = inventory.find(p => p.id === menuItem.id);
      if (!inventoryItem || inventoryItem.price !== menuItem.price) {
        throw createError({
          statusCode: 422,
          message: `Price mismatch or item not found for item ${menuItem.id}`,
        });
      }
      if (!isItemCurrentlyAvailable(inventoryItem, timezone)) {
        throw createError({
          statusCode: 422,
          message: `Item "${inventoryItem.name}" is not currently available`,
        });
      }

      let optionsSurcharge = 0;
      if (item.selectedOptions && item.selectedOptions.length > 0) {
        optionsSurcharge = validateSelectedOptions(inventoryItem.options, item.selectedOptions);
      }

      const unitPrice = inventoryItem.price + optionsSurcharge;
      amount += unitPrice * item.quantity;
      simplifiedCartItems.push({
        menuItemId: menuItem.id,
        price: unitPrice,
        quantity: item.quantity,
        ...(item.selectedOptions ? { selectedOptions: item.selectedOptions } : {}),
        ...(item.specialInstructions ? { specialInstructions: item.specialInstructions } : {}),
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


    const result = await stripe.paymentIntents.update(paymentIntentId, {
      amount: amountInCents,
      customer: stripeCustomerId,
      metadata: {
        couponCode: couponCode || '',
        couponDiscountAmount:  couponResult?.discountAmount?.toFixed(2) || "0.00",
        originalAmount: amount.toFixed(2),
      },
    });

    // Upsert cart items in DB (no size limit, unlike Stripe metadata 500-char limit)
    const db = useDB()
    await db.insert(pendingCarts).values({
      paymentIntentId,
      cartItems: JSON.stringify(simplifiedCartItems),
    }).onConflictDoUpdate({
      target: pendingCarts.paymentIntentId,
      set: { cartItems: JSON.stringify(simplifiedCartItems) },
    })

    return result
});
