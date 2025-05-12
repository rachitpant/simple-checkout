import Stripe from 'stripe';
import { CartItem, Product } from '~~/types';

const config = useRuntimeConfig();
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
});

const CART_COOKIE_NAME = 'dandy_breeze_shopping_cart';

export default defineEventHandler(async (event) => {
    const stripeCustomerId = await getUserSession(event).then(session => session.user?.stripeCustomerId) || undefined;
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

      amount = Math.round(amount * 100); // Convert to cents

      return await stripe.paymentIntents.create({
        amount,
        currency: 'USD',
        customer: stripeCustomerId,
        payment_method_types: ['card'],
        metadata: {
          cartItems: JSON.stringify(simplifiedCartItems),
        },
      });
    } else {
      throw createError({
        statusCode: 400,
        message: 'No cart cookie received.',
      });
    }
});