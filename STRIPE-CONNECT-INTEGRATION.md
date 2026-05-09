# Stripe Connect Integration — Reference

This doc covers the implemented architecture. For setup progress, see STRIPE-CONNECT-SETUP.md. For business model and account decisions, see STRIPE-CONNECT-NOTES.md.

---

## How Direct Charges Work

Every Stripe SDK call passes `{ stripeAccount: stripeAccountId }` as the second argument. This routes the request to the connected account — the restaurant is the merchant of record.

```typescript
// Fetch connected account ID from settings
const settings = await db.select({ stripeAccountId: restaurantSettings.stripeAccountId })
  .from(restaurantSettings).limit(1).then(r => r[0])
const stripeOptions = settings?.stripeAccountId ? { stripeAccount: settings.stripeAccountId } : {}

// All Stripe calls use this pattern
const paymentIntent = await stripe.paymentIntents.create({ ... }, stripeOptions)
const refund = await stripe.refunds.create({ ... }, stripeOptions)
const customer = await stripe.customers.create({ ... }, stripeOptions)
```

---

## Payment Intent Create

`server/api/stripe/payment-intent/create.post.ts`

```typescript
const paymentIntent = await stripe.paymentIntents.create({
  amount: amountInCents,
  currency: 'USD',
  customer: stripeCustomerId,
  payment_method_types: ['card'],   // suppress Link
  application_fee_amount: 0,        // set to non-zero when platform fees activate
  metadata: { ... }
}, stripeOptions)

const customerSession = await stripe.customerSessions.create({
  customer: stripeCustomerId,
  components: { payment_element: { enabled: true, features: { ... } } }
}, stripeOptions)                   // CustomerSession must also be on connected account

return { paymentIntent, customerSessionClientSecret, stripeAccountId }
```

---

## Refund Pattern — Per-Order Account Fallback

Refunds must come from the same account the charge was on. `getStripeOptionsForOrder` handles this:

```typescript
// server/utils/stripeUtils.ts
export async function getStripeOptionsForOrder(order: { stripeAccountId?: string | null }) {
  if (order.stripeAccountId) {
    return { stripeAccount: order.stripeAccountId }
  }
  // Fallback: current settings (handles orders before this column existed)
  const settings = await useDB().select({ stripeAccountId: restaurantSettings.stripeAccountId })
    .from(restaurantSettings).limit(1).then(r => r[0])
  return settings?.stripeAccountId ? { stripeAccount: settings.stripeAccountId } : {}
}
```

Used in: `cancel.post.ts`, `refund.post.ts`, `edit.post.ts`

---

## Customer Creation

`server/utils/stripeUtils.ts` — `getStripeCustomer(email, stripeAccountId)`

```typescript
// Search on connected account (scoped automatically, no metadata filter needed)
const existing = await stripe.customers.search(
  { query: `email:'${email}'`, limit: 1 },
  { stripeAccount: stripeAccountId }
)

// Create on connected account if not found
const newCustomer = await stripe.customers.create(customerData, { stripeAccount: stripeAccountId })

// Store in users.stripeCustomerId (same column, now holds connected account customer ID)
await db.update(users).set({ stripeCustomerId: newCustomer.id }).where(...)
```

Customer is created at email verification / OAuth login — not at checkout.

---

## Frontend Initialisation

```typescript
// Checkout.vue — fetch connected account ID before loadStripe
const stripeConfig = await $fetch('/api/stripe-config')
const stripe = await loadStripe(pubKey, {
  stripeAccount: stripeConfig.stripeAccountId  // scope Payment Element to connected account
})

// Payment Element options
elements.create('payment', {
  paymentMethodOrder: ['card'],
  wallets: { link: 'never' },   // suppress Link save prompt
  terms: { card: 'never' },
  // ...
})
```

---

## Apple Pay

Domain association file: `public/.well-known/apple-developer-merchantid-domain-association`
- Same file for all deployments (tied to platform Stripe account)
- Register each restaurant's domain on their connected account during onboarding:

```bash
curl https://api.stripe.com/v1/apple_pay/domains \
  -u "sk_test_..." \
  -H "Stripe-Account: acct_xxx" \
  -d "domain_name=restaurant.com"
```

Apple Pay requires the domain to be publicly reachable for merchant validation. Won't work on localhost.

---

## Webhook

`server/api/stripe/webhook.post.ts`

- Webhook registered on the connected account (not platform) — each restaurant has its own webhook endpoint
- `stripe listen --forward-to https://local.growdaddy.app:3000/api/stripe/webhook` for local dev
- On `payment_intent.succeeded`: creates order, stores `stripeAccountId` from settings
- `paymentMethods.retrieve` and `paymentIntents.update` inside the handler both use `stripeOptions`

---

## Payouts Page

`/admin/payouts` — uses Stripe Connect embedded components via `@stripe/connect-js`:

```typescript
// server/api/admin/payouts/account-session.post.ts
const session = await stripe.accountSessions.create({
  account: settings.stripeAccountId,
  components: {
    account_management: { enabled: true },
    notification_banner: { enabled: true }
  }
})
```

CSP must include `https://connect-js.stripe.com` in `script-src`, `frame-src`, and `connect-src`.

---

## Schema

```typescript
// restaurant_settings
stripeAccountId: text('stripe_account_id')           // migration 0048

// users
stripeCustomerId: text('stripe_customer_id')          // now holds connected account customer ID
// stripe_connected_customer_id dropped               // migration 0049

// orders
stripeAccountId: text('stripe_account_id')           // migration 0050 — for refund fallback
```

---

## Platform Fee (Deferred)

`application_fee_amount: 0` is already in the PI create call. To activate 1% above $10k/month:
1. Build `platform_revenue` table tracking monthly revenue per connected account
2. Update via webhook on `payment_intent.succeeded`
3. Replace `0` with `calculatePlatformFee(stripeAccountId, amountCents)`
