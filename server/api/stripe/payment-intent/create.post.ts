import Stripe from 'stripe';
import { CartItem, MenuItem } from '~~/types';
import { validateSelectedOptions, getOptionsSurcharge } from '~~/server/utils/optionUtils';
import { useDB } from '~~/server/database';
import { pendingCarts } from '~~/server/database/schema';

const config = useRuntimeConfig();
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
});

const CART_COOKIE_NAME = 'store_shopping_cart';
const CART_COUPON_CODE_COOKIE_NAME = 'store_cart_coupon_code';
export default defineEventHandler(async (event) => {
    const stripeCustomerId = await getUserSession(event).then(session => session.user?.stripeCustomerId) || undefined;
    // make sure coupon is removed.
    // Remove coupon code from cookies if its invalid.
    setCookie(event, CART_COUPON_CODE_COOKIE_NAME, '', {
      maxAge: 0,
      path: '/',
    });
    const cartCookie = getCookie(event, CART_COOKIE_NAME);
    if (cartCookie) {
      const cartItems = (JSON.parse(cartCookie) || []) as CartItem[];
      if (cartItems.length === 0) {
        throw createError({
          statusCode: 400,
          statusMessage: 'CART_EMPTY',
          message: 'Cart is empty',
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

        // Validate and compute option surcharge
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

      amount = Math.round(amount * 100); // Convert to cents

      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'USD',
        customer: stripeCustomerId,
        payment_method_types: ['card'],
        metadata: {
          couponCode: '',
          couponDiscountAmount: "0.00",
          originalAmount: (amount/100).toFixed(2),
        },
      });

      // Store cart items in DB (no size limit, unlike Stripe metadata 500-char limit)
      const db = useDB()
      await db.insert(pendingCarts).values({
        paymentIntentId: paymentIntent.id,
        cartItems: JSON.stringify(simplifiedCartItems),
      })

      return paymentIntent
    } else {
      throw createError({
        statusCode: 400,
        message: 'No cart cookie received.',
      });
    }
});
