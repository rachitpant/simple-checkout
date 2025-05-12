import Stripe from 'stripe';

const config = useRuntimeConfig();
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
});

export default defineEventHandler(async (event) => {
  try {
    // Get user session
    const { user } =  useUserSession();
    if (!user?.email) {
      throw createError({
        statusCode: 401,
        message: 'Unauthorized'
      });
    }

    // Get customer ID from database or create new customer
    // This is a placeholder - you'll need to implement your own customer management
    const customerId = 'cus_123'; // Replace with actual customer ID lookup

    // Fetch saved payment methods
    const paymentMethods = await stripe.paymentMethods.list({
      customer: customerId,
      type: 'card'
    });

    return {
      cards: paymentMethods.data.map(method => ({
        id: method.id,
        last4: method.card?.last4,
        brand: method.card?.brand,
        expMonth: method.card?.exp_month,
        expYear: method.card?.exp_year,
        isDefault: false // You'll need to implement your own default card logic
      }))
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      message: 'Failed to fetch saved cards'
    });
  }
}); 