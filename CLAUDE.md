# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

E-commerce template application built with Nuxt 4, deployed to Cloudflare Pages via NuxtHub. Supports one-time orders and subscription-based ordering with Stripe payment processing.

## Commands

```bash
pnpm dev              # Start dev server (requires HTTPS certs for local.growdaddy.app)
pnpm build            # Build for production
pnpm lint             # Run ESLint
pnpm typecheck        # Run TypeScript type checking
pnpm db:generate      # Generate Drizzle migrations from schema changes
pnpm db:apply-migrations  # Apply migrations to database
pnpm logs             # View production deployment logs
pnpm logs:preview     # View preview deployment logs
```

## Architecture

### Stack
- **Framework**: Nuxt 4 (Vue 3) with future compatibility mode
- **Database**: Cloudflare D1 (SQLite) via Drizzle ORM
- **Storage**: Cloudflare R2 for blob/image storage via NuxtHub
- **Payments**: Stripe (payment intents, webhooks)
- **Auth**: nuxt-auth-utils with OAuth (Google, Facebook) and local auth
- **Styling**: Tailwind CSS v4

### Directory Structure

```
app/
  pages/           # Vue pages (file-based routing)
    admin/         # Admin dashboard pages (protected)
  layouts/         # Layout components (default, dashboard, account)
  stores/          # Pinia stores (cart, inventory, orders, coupons, customer)
  middleware/      # Route middleware (auth, admin protection)

server/
  api/             # API routes organized by domain
    admin/         # Admin-only endpoints (coupons, customers, orders, weeks)
    auth/          # Authentication endpoints (OAuth, local auth, password reset)
    stripe/        # Payment processing (intents, webhooks, coupons)
    inventory/     # Product/inventory management
  database/
    schema.ts      # Drizzle schema definitions (all tables)
    migrations/    # SQL migrations
    index.ts       # useDB() helper for database access
  services/        # Email services (order emails, verification, welcome)
  utils/           # Server utilities (auth, coupon validation, Stripe helpers)
  tasks/           # Nitro tasks (seed data)

types/
  index.ts         # Shared TypeScript types (Product, Order, CartItem, etc.)
  auth.d.ts        # Auth type extensions
```

### Key Patterns

**Database Access**: Use `useDB()` from `server/database/index.ts` to get a Drizzle instance with schema.

**API Routes**: Follow Nuxt server route conventions - `[param].method.ts` for dynamic routes with specific HTTP methods.

**Authentication**: Check user sessions with `requireUserSession(event)` from nuxt-auth-utils. Admin routes additionally verify `user.isAdmin`.

**Pinia Stores**: Located in `app/stores/`. The cart store handles product quantities and totals. Stores auto-import via Nuxt.

### Database Schema

Core tables: `products`, `users`, `orders`, `orderItems`, `weeks`, `inventory`, `subscriptions`, `subscriptionAccounts`, `coupons`, `refunds`

- Orders are associated with weeks (weekly ordering cycle)
- Inventory tracks stock per product per week
- Subscriptions have accounts with balance tracking

### Environment Configuration

Dev server runs on `https://local.growdaddy.app:3000` with custom HTTPS certs (paths in `GROWDADDY_KEY` and `GROWDADDY_CERT` env vars).

Required secrets (set via Wrangler or .env):
- Stripe keys (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`)
- OAuth secrets (Google, Facebook client secrets)
- Email worker credentials
