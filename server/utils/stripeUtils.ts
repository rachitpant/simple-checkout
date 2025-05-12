import { UserRow } from '~~/types';
import { useDB } from '~~/server/database';
import {  users as userTable } from '~~/server/database/schema';
import Stripe from 'stripe';
import { eq } from 'drizzle-orm';

const config = useRuntimeConfig();
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
});

export async function getStripeCustomer(email: string,name?: string, phone?: string): Promise<string> {

  const lowercaseEmail = email.toLowerCase();
  const user: UserRow | null | undefined = await useDB().query.users.findFirst({
    where: (users, { eq }) => eq(users.email, lowercaseEmail)
  });
  // if customer id exists in the database, return it
  if (user && user.stripeCustomerId) {
    return user.stripeCustomerId;
  }
  // if customer id does not exist in the database, search for it in stripe
  const customer = await stripe.customers.search
  ({
    query: `email:'${lowercaseEmail}'`,
    limit: 1
  });
  if (customer.data.length > 0) {
    const stripeCustomerId = customer.data[0].id;
    // save customer id in the database
    await useDB().update(userTable)
      .set({ stripeCustomerId })
      .where(eq(userTable.email, lowercaseEmail));
    return stripeCustomerId;
  } else {
    // if customer does not exist in stripe, create it
    const customerData: Stripe.CustomerCreateParams = {
      email: lowercaseEmail,
    };

    // Conditionally add name and phone if they are provided
    if (name) customerData.name = name;
    if (phone) customerData.phone = phone;

    const newCustomer = await stripe.customers.create(customerData);
    // save customer id in the database
    await useDB().update(userTable)
     .set({ stripeCustomerId: newCustomer.id })
     .where(eq(userTable.email, lowercaseEmail));
    return newCustomer.id;
  }
}