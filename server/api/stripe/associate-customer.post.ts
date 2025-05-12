import Stripe from 'stripe';

export default defineEventHandler(async (event) => {
  try {
    const config = useRuntimeConfig();
    const stripe = new Stripe(config.stripeSecretKey, {
      apiVersion: '2025-06-30.basil'
    });

    const body = await readBody(event);
    const { paymentIntentId, email } = body;

    if (!paymentIntentId || !email) {
      throw createError({
        statusCode: 400,
        message: 'Payment intent ID and email are required'
      });
    }

    // Retrieve the payment intent
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (!paymentIntent) {
      throw createError({
        statusCode: 404,
        message: 'Payment intent not found'
      });
    }

    // Create or retrieve customer
    let customer;
    const customers = await stripe.customers.list({
      email: email,
      limit: 1
    });

    if (customers.data.length > 0) {
      customer = customers.data[0];
    } else {
      customer = await stripe.customers.create({
        email: email
      });
    }

    // Update payment intent with customer
    await stripe.paymentIntents.update(paymentIntentId, {
      customer: customer.id
    });

    return {
      success: true,
      customerId: customer.id
    };
  } catch (error: any) {
    console.error('Error associating customer:', error);
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to associate customer with payment'
    });
  }
}); 