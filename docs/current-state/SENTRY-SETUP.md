# Sentry Error Monitoring Setup

## What's integrated

- **Client-side**: captures JS errors, performance traces, and session replays
- **Server-side**: captures Nitro/API route errors and server-side performance
- **Structured logs**: `enableLogs: true` — Sentry ingests `console.*` calls alongside errors
- **Source maps**: uploaded at build time so production stack traces map to original source

## Environment Variables

Add to your `.env` (local dev) and Cloudflare Workers secrets (production):

```bash
# Required — your project's DSN from Sentry dashboard
NUXT_PUBLIC_SENTRY_DSN=https://xxx@oyyy.ingest.sentry.io/zzz

# Required for source map uploads at build time
SENTRY_AUTH_TOKEN=sntrys_xxx
SENTRY_ORG=your-org-slug
SENTRY_PROJECT=your-project-slug
```

Get `SENTRY_AUTH_TOKEN` from **Sentry → Settings → Auth Tokens → Create New Token**.  
Needs `project:releases` and `org:read` scopes at minimum.

## Per-Deployment / Per-Tenant

Each restaurant deployment should use its **own** Sentry project (or at minimum its own DSN) so errors are isolated by tenant. Set `NUXT_PUBLIC_SENTRY_DSN` in the Cloudflare Pages environment for that deployment.

## What works in dev vs production

| Feature | `pnpm dev` | Production build |
|---------|-----------|-----------------|
| Client-side errors (browser) | ✅ | ✅ |
| Session replay | ✅ | ✅ |
| Server-side errors (API routes) | ❌ | ✅ |
| Server logs | ❌ | ✅ |

Server-side monitoring uses the `sentryCloudflareNitroPlugin` which only runs in the Cloudflare Workers runtime — not in Nitro's local dev server. Client-side coverage is active immediately in dev.

## Cloudflare Workers / Edge Notes

This project uses `nitro preset: 'cloudflare_module'` with `nodeCompat: true`. The server-side Sentry SDK runs in the Cloudflare Workers Node.js compatibility layer.

- Client-side SDK works fully in all environments.
- Server-side SDK captures unhandled errors and manual `Sentry.captureException()` calls.
- `tracesSampleRate` on the server is set to 5% to avoid inflating usage on high-traffic deployments.

## Source Maps in CI

Add these secrets to your Cloudflare Pages build environment so source maps upload automatically on each deploy:

```
SENTRY_AUTH_TOKEN=...
SENTRY_PROJECT=...
```

The `@sentry/nuxt/module` Vite plugin handles upload automatically during `pnpm build`.

## Verifying It Works

1. Set `NUXT_PUBLIC_SENTRY_DSN` in `.env`
2. Run `pnpm dev`
3. Open browser console and run: `throw new Error('Sentry test')`
4. Check Sentry dashboard — event should appear within ~30 seconds

## Sample Usage

```ts
// Anywhere in server routes or composables:
import * as Sentry from '@sentry/nuxt'

// Capture a handled exception with context
try {
  await riskyOperation()
} catch (err) {
  Sentry.captureException(err, {
    tags: { area: 'checkout' },
    extra: { orderId: '123' }
  })
}

// Add a breadcrumb
Sentry.addBreadcrumb({ message: 'User clicked Pay', category: 'ui.click' })

// Structured log (requires enableLogs: true)
Sentry.logger.info('Payment intent created', { amount: 4999 })
```
