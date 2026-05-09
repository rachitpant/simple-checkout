# Stripe Connect — Setup & Progress

All Connect work lives on `restaurant-app` branch.

---

## Phase 1: Stripe Dashboard Setup ✅ COMPLETE

- Created test connected accounts in Stripe Dashboard → Connect → Accounts
- Copied `acct_...` ID → inserted into local DB `restaurant_settings.stripe_account_id`
- Platform keys confirmed: `sk_test_...` (Growdaddy) / `pk_test_...`
- Apple Pay domain `local.growdaddy.app` and `dev.growdaddy.app` registered on platform + both connected accounts
- Apple Pay domain association file added to `public/.well-known/apple-developer-merchantid-domain-association`

---

## Phase 2: Payouts Page ✅ COMPLETE

`/admin/payouts` with Stripe Connect embedded components + custom sections:

- Balance (available + pending)
- Payout history (paginated)
- Manual payout modal
- Payout schedule (daily/weekly/monthly/manual)
- Bank account management (add/remove/set default)
- Business profile editing (name, statement descriptor, support contact)
- Tax Documents section via Stripe Express dashboard login link
- Onboarding status banners

API endpoints: `balance.get.ts`, `index.get.ts`, `create.post.ts`, `schedule.get.ts`, `schedule.put.ts`, `business-profile.put.ts`, `bank-account.post.ts`, `bank-account/[id].put.ts`, `bank-account/[id].delete.ts`, `login-link.post.ts`, `account-session.post.ts`

---

## Phase 3: Direct Charges on Connected Account ✅ COMPLETE

### What changed

**All Stripe API calls now use direct charges** — `{ stripeAccount: stripeAccountId }` passed as the second argument. Previously used destination charges (`on_behalf_of` + `transfer_data`).

| File | Change |
|---|---|
| `payment-intent/create.post.ts` | `stripeOptions` as second arg; `application_fee_amount: 0`; returns `stripeAccountId` |
| `payment-intent/update.post.ts` | `stripeOptions` on retrieve + update |
| `payment-intent/cancel.post.ts` | `stripeOptions` on cancel |
| `payment-intent/[id].get.ts` | `stripeOptions` on retrieve |
| `payment-intent/contact.post.ts` | `stripeOptions` on metadata update |
| `apply-coupon.post.ts` | `stripeOptions` on retrieve + update |
| `customer.post.ts` | `stripeOptions` on list + create |
| `webhook.post.ts` | `stripeOptions` on `paymentMethods.retrieve` + `paymentIntents.update` |
| `admin/orders/[id]/cancel.post.ts` | `getStripeOptionsForOrder(order)` |
| `admin/orders/[id]/refund.post.ts` | `getStripeOptionsForOrder(order)` |
| `admin/orders/[id]/edit.post.ts` | `getStripeOptionsForOrder(order)` for refund + PI metadata update |
| `account/profile.put.ts` | `stripeOptions` on customer update |
| `account/verify-email-change.get.ts` | `stripeOptions` on customer update |

### Customer architecture change

- `users.stripeCustomerId` now stores the **connected account** customer ID (not platform)
- `stripe_connected_customer_id` column dropped (migration `0049`)
- `getStripeCustomer(email, stripeAccountId)` creates/looks up customers on the connected account
- All auth endpoints (login, verify-email, oauth-callback, google, facebook, set-new-password) pass `stripeAccountId` to `getStripeCustomer`

### Per-order Stripe account tracking

- `orders.stripeAccountId` column added (migration `0050`)
- Populated by webhook on order creation
- `getStripeOptionsForOrder(order)` helper in `stripeUtils.ts`:
  - Uses `order.stripeAccountId` if present
  - Falls back to `restaurantSettings.stripeAccountId` (handles restaurant account switches)
- All three refund endpoints use this helper

### Frontend changes

- `Checkout.vue` fetches `/api/stripe-config` before `loadStripe` to get `stripeAccountId`
- `loadStripe(pubKey, { stripeAccount: id })` scopes Payment Element to connected account
- `wallets: { link: 'never' }` in Payment Element options suppresses Link save prompt
- `payment_method_types: ['card']` kept to suppress Link as express checkout method

### Email sender name

Auth emails now use `restaurantName` from `restaurantSettings` as `fromName`, replacing the hardcoded "Dandy Breeze" from `NUXT_FROM_NAME` env var.

### Admin order page

Stripe dashboard link removed — connected accounts have `stripe_dashboard: { type: 'none' }`, so restaurant admins have no Stripe login and the link was useless.

### CSP

`connect-js.stripe.com` added to `script-src`, `frame-src`, and `connect-src` for Stripe Connect embedded components on the payouts page.

---

## Migrations

| Migration | What it does |
|---|---|
| `0048_nervous_penance.sql` | Add `stripe_account_id` to `restaurant_settings` |
| `0049_drop_stripe_connected_customer_id.sql` | Drop `stripe_connected_customer_id` from `users` |
| `0050_special_ben_grimm.sql` | Add `stripe_account_id` to `orders` |

---

## What's Still Pending (SaaS Phase)

| Item | Notes |
|---|---|
| Automated restaurant onboarding via Stripe hosted flow | SaaS platform, separate repo |
| `account.updated` webhook on SaaS side | Detect onboarding completion |
| Set daily payout schedule on onboarding completion | After account.updated |
| Platform fee utility (0% → 1% above $10k/month) | `application_fee_amount` already in PI create, set to 0 |
| `platform_revenue` table + webhook tracking | Depends on fee utility |
| Stripe Billing for $29/month subscription | Not yet planned |
| Register restaurant domain for Apple Pay during onboarding | One API call per deployment |
| Dispute/chargeback handling for restaurant admins | Consider enabling Express dashboard |

---

## Environment Variables

```bash
STRIPE_SECRET_KEY=sk_test_...              # Platform account secret key
NUXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...            # From `stripe listen` locally; from Stripe dashboard in deployment
# No per-restaurant Stripe keys — routing via stripeAccountId in restaurant_settings
```
