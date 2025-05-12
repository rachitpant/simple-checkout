import Stripe from 'stripe';

const config = useRuntimeConfig();
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
});

export default defineEventHandler(async (event) => {
  try {
    const id = event.context.params?.id;

    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'Payment Intent ID is required',
      });
    }

    // Retrieve the payment intent
    const paymentIntent = await stripe.paymentIntents.retrieve(id);

    if (!paymentIntent) {
      throw createError({
        statusCode: 404,
        message: 'Payment Intent not found',
      });
    }
    return paymentIntent;

  } catch (error) {
    if (error instanceof Stripe.errors.StripeError) {
      throw createError({
        statusCode: error.statusCode || 500,
        message: error.message,
      });
    }
    throw createError({
      statusCode: 500,
      message: 'Failed to retrieve payment intent: ' + (error instanceof Error ? error.message : 'Unknown error'),
    });
  }
});