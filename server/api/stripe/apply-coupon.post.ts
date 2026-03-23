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
  const body = await readBody(event);
  const { couponCode } = body;

  if (!couponCode || typeof couponCode !== 'string') {
    throw createError({
      statusCode: 400,
      message: 'Coupon code is required',
    });
  }

  const cartCookie = getCookie(event, CART_COOKIE_NAME);
  const cartItems = cartCookie ? (JSON.parse(cartCookie) || []) as CartItem[] : [];

  if (cartItems.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'CART_EMPTY',
      message: 'Cart is empty',
    });
  }

  const paymentIntentId = getCookie(event, CART_PAYMENT_INTENT_COOKIE_NAME);
  const stripeCustomerId = await getUserSession(event).then(session => session.user?.stripeCustomerId) || undefined;

  if (!paymentIntentId || paymentIntentId.length === 0) {
    throw createError({
      statusCode: 400,
      message: 'No active payment intent found',
    });
  }

  // Fetch current inventory, timezone, and calculate cart total
  const [inventory, timezone] = await Promise.all([
    $fetch<MenuItem[]>('/api/inventory'),
    getRestaurantTimezone(),
  ]);
  const simplifiedCartItems = [];
  let cartTotal = 0;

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
    cartTotal += unitPrice * item.quantity;
    simplifiedCartItems.push({
      menuItemId: menuItem.id,
      price: unitPrice,
      quantity: item.quantity,
      ...(item.selectedOptions ? { selectedOptions: item.selectedOptions } : {}),
      ...(item.specialInstructions ? { specialInstructions: item.specialInstructions } : {}),
    });
  }

  // Calculate coupon discount
  const couponResult = await calculateCouponDiscount(couponCode, cartTotal);

  if (!couponResult.isValid) {
    throw createError({
      statusCode: 400,
      message: couponResult.errorMessage || 'Invalid coupon',
    });
  }

  // Calculate final amount after discount
  const finalAmount = Math.max(0.5, cartTotal - couponResult.discountAmount);
  const finalAmountCents = Math.round(finalAmount * 100);

  // Update payment intent with new amount and coupon metadata
  const result = await stripe.paymentIntents.update(paymentIntentId, {
    amount: finalAmountCents,
    customer: stripeCustomerId,
    metadata: {
      couponCode: couponResult.couponCode,
      couponDiscountAmount: couponResult.discountAmount.toFixed(2),
      originalAmount: cartTotal.toFixed(2),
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
