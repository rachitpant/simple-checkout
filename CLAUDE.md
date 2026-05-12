# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Restaurant ordering SaaS — a Nuxt 4 app deployed **per-restaurant** to Cloudflare Pages via NuxtHub. Each restaurant gets its own isolated deployment with its own D1 database (no shared prod DB). The `restaurant-app` branch is the active development branch; UI is customised per restaurant before deploy.

## Commands

```bash
pnpm dev              # Start dev server (requires HTTPS certs for local.growdaddy.app)
pnpm build            # Build for production
pnpm lint             # Run ESLint
pnpm typecheck        # Run TypeScript type checking
pnpm db:generate      # Generate Drizzle migrations from schema changes (interactive terminal required)
pnpm db:apply-migrations  # Apply migrations to database (uses _hub_migrations table)
pnpm logs             # View production deployment logs
pnpm logs:preview     # View preview deployment logs
```

## Architecture

### Stack
- **Framework**: Nuxt 4 (Vue 3) with future compatibility mode
- **Database**: Cloudflare D1 (SQLite) via Drizzle ORM
- **Storage**: Cloudflare R2 for blob/image storage via NuxtHub
- **Payments**: Stripe Connect (direct charges on restaurant's connected account)
- **Auth**: nuxt-auth-utils with OAuth (Google, Facebook) and local auth
- **Styling**: Tailwind CSS v4 (`@theme` block, `@utility` for reusable classes)
- **Email**: External email worker via `emailWorkerService.ts` using SES templates (`restaurant-*` prefix)

### Directory Structure

```
app/
  pages/
    admin/           # Admin dashboard pages (protected by admin.global.ts middleware)
    account/         # Authenticated customer pages
  layouts/           # default (public), dashboard (admin sidebar), account
  stores/            # Pinia: cart, inventory, orders, coupons, customer
  middleware/
    admin.global.ts  # Protects /admin/* — checks user.isAdmin
    auth.ts          # Protects /account/* — checks loggedIn

server/
  api/
    admin/           # Admin-only endpoints (requireAdminSession)
    auth/            # OAuth, local auth, password reset, email verify
    stripe/          # Payment intents, webhook, coupon application
    inventory/       # Public menu item reads
    orders/          # Customer order history / status
  database/
    schema.ts        # All Drizzle table definitions
    migrations/      # SQL migration files
    index.ts         # useDB() helper
  services/          # Email: orderEmail, welcomeEmail, forgotPasswordEmail, verifyUserEmail
  utils/
    auth.ts          # requireAdminSession(), normalizeLocalUser(), OAuth normalizers
    taxCalculation.ts
    tipValidation.ts
    cartUtils.ts
    stripeUtils.ts
    pushNotification.ts

types/
  index.ts           # Shared types (MenuItem, Order, CartItem, etc.)
  auth.d.ts          # Session User type extension
```

### All Admin Pages

| Route | Purpose | Super Admin | Sub Admin | CPA |
|-------|---------|-------------|-----------|-----|
| `/admin` | Dashboard — weekly chart, today stats, latest orders | ✓ | ✓ | ✓ |
| `/admin/orders` | Orders list with filters, search, status | ✓ | ✓ | ✓ (view only) |
| `/admin/orders/[id]` | Order detail — edit/cancel/refund/fulfill | ✓ | ✓ (perms) | ✓ (view only) |
| `/admin/inventory` | Menu items, categories, filters, tax groups | ✓ | if `menuEditing` | ✗ |
| `/admin/customers` | All customers + guest list, notes | ✓ | if `customers` | ✗ |
| `/admin/customers/[id]` | Customer detail + order history | ✓ | if `customers` | ✗ |
| `/admin/coupons` | Create/edit/deactivate coupons | ✓ | if `coupons` | ✗ |
| `/admin/tax` | Tax categories, rates, overrides, effective dates | ✓ | if `taxRates` | ✓ |
| `/admin/tips` | Tip mode config, service charge, tip report | ✓ | if `tips` | ✓ |
| `/admin/gallery` | Image upload and caption management | ✓ | ✓ | ✗ |
| `/admin/settings` | Restaurant name, timezone, hours, pickup slots | ✓ | ✗ | ✗ |
| `/admin/payouts` | Stripe Connect embedded payout dashboard | ✓ | ✗ | ✗ |
| `/admin/transactions` | Stripe Connect payments embed | ✓ | if `orderRefund` | ✗ |
| `/admin/annual-tax-report` | Yearly tax summary by month, per category | ✓ | ✗ | ✓ |
| `/admin/team` | Invite/manage sub-admins and CPAs | ✓ only | ✗ | ✗ |

### Key Patterns

**Database Access**: `useDB()` from `server/database/index.ts`.

**API Routes**: `[param].method.ts` naming. Admin routes call `requireAdminSession(event)` which throws 403 if not `isSuperAdmin`, `isSubAdmin`, or `isCpa`.

**Authentication flow**:
- `requireUserSession(event)` — ensures logged in
- `requireAdminSession(event)` — ensures any admin role
- Fine-grained permission checks done per-endpoint where needed

**Pinia Stores**: Auto-imported. Cart store is most complex (tip config, Stripe PI, coupon, preorder cookie).

**Tailwind v4**: Use `@theme` block for custom colors. `@utility` for reusable classes but NOT pseudo-elements. `--color-primary` alias needed for NavItem.

### Database Schema — Key Tables

**users**
```
id, email, name, firstName, lastName, picture, hashedPassword,
emailVerified, isSuperAdmin (was isAdmin), isSubAdmin, isCpa,
notifyForOrderConfirmation, notifyForOrderStatusChange,
localAccountEmailVerified, phone, stripeCustomerId, adminNotes,
createdAt, updatedAt
```

**adminPermissions** (one row per sub-admin)
```
id, userId (unique FK → users),
menuEditing (default true), customers (default false),
orderEdit (default true), orderRefund (default true),
coupons (default false), taxRates (default false), tips (default false),
createdAt, updatedAt
```

**orders**: id, userId, status, orderTotal, originalAmount, couponCode, couponDiscountAmount, taxAmount, taxDetails (JSON), tipAmount, tipTaxAmount, tipTaxDetails (JSON), serviceChargeAmount, serviceChargeTaxAmount, serviceChargeTaxDetails (JSON), orderType, pickupTime, phoneNumber, email, name, paymentIntentId, displayOrderId, adminDiscount, isEdited, editedAt, editReason, editNote, viewed, stripeAccountId, stripeChargeId, stripeFee, createdAt, updatedAt

**menuItems**: id, name, shortName, description, price, image, categoryId, taxGroupId, sortOrder, available, hidden, availableStartTime, availableEndTime, availableDays, options (JSON), createdAt, updatedAt

**taxCategories**: id, name, description, rate, rateTakeout, rateDinein, appliesTo, effectiveFrom, effectiveUntil, lastActiveTaxId, sortOrder, externalId

**restaurantSettings** (single row, id=1): restaurantName, timezone, orderCutoffMinutes, minOrderLeadMinutes, pickupSlotInterval, pickupSlotWindowHours, tipEnabled, tipMode, tipRates, mandatoryGratuityRate, mandatoryGratuityThreshold, tipSubjectToTax, serviceChargeSubjectToTax, tipLabel, splitShiftsEnabled, stripeAccountId

**operatingHours**: id, dayOfWeek (0–6 unique), openTime, closeTime, isClosed, splitShiftEnabled, shift2OpenTime, shift2CloseTime

Other tables: orderItems, menuCategories, menuFilters, menuItemFilters, menuItemTaxGroups, taxItemOverrides, taxGroupRateOverrides, tipTaxCategories, serviceChargeTaxCategories, coupons, refunds, pendingCarts, pushSubscriptions

### Stripe Architecture

- Each restaurant has one connected Stripe account (`restaurantSettings.stripeAccountId`)
- All Stripe API calls pass `{ stripeAccount: stripeAccountId }`
- `users.stripeCustomerId` stores the **connected account** customer ID
- Frontend loads Stripe with `{ stripeAccount }` from `/api/stripe-config`
- `payment_method_types: ['card']` kept explicitly (suppresses Link/Apple Pay)

### Tip/Service Charge Architecture

Five `tipMode` values: `voluntary`, `mandatory`, `mixed_threshold`, `mixed_threshold_all`, `mixed_always_all`

- `tipAmount` / `tipTaxAmount` = voluntary tip
- `serviceChargeAmount` / `serviceChargeTaxAmount` = mandatory service charge
- `server/utils/tipValidation.ts` — computes both amounts

### Auth — Session User Type (types/auth.d.ts)

```typescript
interface User {
  name: string; email: string; picture?: string; phone?: string
  provider: 'google' | 'facebook' | 'local'
  emailVerified?: boolean; localAccountEmailVerified?: boolean
  isSuperAdmin: boolean   // renamed from isAdmin
  isSubAdmin: boolean
  isCpa: boolean
  permissions?: AdminPermissions  // only set for sub-admins
}
```

### Admin Middleware Logic

`app/middleware/admin.global.ts` — allows access to `/admin/*` if `isSuperAdmin || isSubAdmin || isCpa`. Individual pages/API endpoints enforce finer-grained checks.

### Migration Notes

- Prefer `pnpm db:generate` over writing SQL manually (requires interactive terminal)
- Apply with `pnpm db:apply-migrations`
- Local dev DB: `.data/hub/d1/miniflare-D1DatabaseObject/*.sqlite`
- Drizzle + D1: always put column on LEFT of comparison, always pass `Date` not number

### Environment Configuration

Dev: `https://local.growdaddy.app:3000` (HTTPS certs via `GROWDADDY_KEY` / `GROWDADDY_CERT`)

Required secrets: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, OAuth secrets (Google, Facebook), email worker credentials
