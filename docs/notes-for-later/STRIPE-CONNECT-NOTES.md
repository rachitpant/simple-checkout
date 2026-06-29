# Stripe Connect — Architecture & Business Model Notes

## Funds Flow: Direct Charges on Connected Account

Each restaurant has its own connected Stripe account. All payments are **direct charges** — the PI is created on the connected account by passing `{ stripeAccount: stripeAccountId }` as the second argument to every Stripe SDK call.

### Direct charges vs destination charges

| | Direct charges ✅ (current) | Destination charges ❌ (old) |
|---|---|---|
| Merchant of record | Connected account (restaurant) | Platform |
| Stripe fees (2.9% + 30¢) | From restaurant's account | From platform |
| Chargebacks | Hit restaurant's account | Hit platform |
| Refunds issued from | Restaurant's balance | Platform balance |
| Code pattern | `stripe.X.create({...}, { stripeAccount: id })` | `on_behalf_of` + `transfer_data` |

**Why restaurants are the merchant of record:** A customer on Joe's Pizza website is buying from Joe's Pizza. Joe is the brand. Chargebacks and processing fees are Joe's responsibility, not the SaaS platform's.

### Payout timing
Restaurants receive payouts on the schedule configured on their connected account (daily, weekly, etc.). This is independent of the charge model.

---

## Account Type: Custom (No Dashboard)

Connected accounts are created with `stripe_dashboard: { type: 'none' }` — restaurants have no Stripe login.

**Why no dashboard:** The restaurant admin panel handles everything the restaurant owner needs:
- Orders, refunds, order editing → custom admin UI
- Balance, payouts, payout schedule → `/admin/payouts` page
- Bank account management → embedded Stripe Connect components on payouts page
- Business profile → payouts page settings

Disputes/chargebacks are the main gap — restaurants get email notifications from Stripe but can't respond without dashboard access. This can be resolved by enabling Express dashboard in a future migration.

### Can dashboard access be enabled later?
Yes, but migrating from `none` → `express` requires the account to go through Stripe's hosted KYC onboarding flow. Doable but not a simple toggle.

---

## Customer Architecture

- Each restaurant's connected account has its own Stripe customers
- `users.stripeCustomerId` stores the **connected account** customer ID (not platform)
- Customer is created at email verification / OAuth login via `getStripeCustomer(email, stripeAccountId)`
- `stripeAccount` option scopes all customer lookups to the connected account — no metadata filtering needed
- Saved cards are siloed per restaurant (customers won't see cards from a different restaurant)

---

## Business Model

### Pricing Structure
```
$29/month flat fee (hosting)
+ 0%   on first $10,000/month in restaurant revenue
+ 1%   on revenue above $10,000/month
```

Platform fee (`application_fee_amount`) is currently set to `0` — deferred until SaaS platform launches. The field is already in the PI create call for easy future activation.

### Platform Cost (Stripe Connect fee)
Stripe charges ~$2/month per active connected account. This is a platform cost, not passed to restaurants.

### Restaurant's Stripe fees
Restaurants pay standard 2.9% + 30¢ per transaction — same as if they built their own site.

---

## Apple Pay

- Domain association file lives at `public/.well-known/apple-developer-merchantid-domain-association`
- Same file for all restaurant deployments (tied to the Stripe platform account)
- Each restaurant's domain must be registered on their connected account via API during onboarding
- `dev.growdaddy.app` and `local.growdaddy.app` registered on both test connected accounts and platform
- Apple Pay cannot be tested on local dev unless the domain is publicly reachable (use Cloudflare Tunnel)

---

## Running Webhooks Locally

```bash
stripe listen --forward-to https://local.growdaddy.app:3000/api/stripe/webhook
# Copy the whsec_... secret → update STRIPE_WEBHOOK_SECRET in .env
```

Events fire on the connected account. `stripe listen` forwards them to your local endpoint.

To replay a specific event: Developers → Events → find event → "Resend" (or `stripe events resend evt_xxx`)

---

## Test Accounts

| Account | ID | Purpose |
|---|---|---|
| Platform (Growdaddy) | `acct_1IDEntCaRn2XBP7q` | Holds platform secret key |
| Test restaurant 1 | `acct_1TTuORCaRndzqpzs` | Original test connected account |
| Test restaurant 2 | `acct_1TTyEJEDHjthl9Uv` | Current test connected account |

## Test Cards

| Card | Behaviour |
|---|---|
| `4242 4242 4242 4242` | Succeeds |
| `4000 0000 0000 0259` | Always disputes (test chargebacks) |
| `4000 0000 0000 9995` | Insufficient funds |

Use any future expiry date, any 3-digit CVC, any ZIP.
