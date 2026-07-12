import Stripe from 'stripe'
import type { H3Event } from 'h3'

// Platform Stripe keys are NEVER stored per deployment. They live in the Cloudflare
// account-level Secrets Store (one copy for every restaurant worker) and are read at
// request time through the wrangler `secrets_store_secrets` bindings below. The plain
// STRIPE_MODE var picks test vs live — flipping it is the entire test→live toggle
// (see growdaddy docs/live-docs/stripe-key-wiring.md).
//
//   STRIPE_SK_TEST / STRIPE_SK_LIVE — secret keys
//   STRIPE_PK_TEST / STRIPE_PK_LIVE — publishable keys (served to the browser via
//                                     /api/stripe-config, not public runtime config)
//
// Local dev / legacy deploys have no bindings: fall back to runtimeConfig
// (STRIPE_SECRET_KEY / NUXT_PUBLIC_STRIPE_PUBLISHABLE_KEY from .env).

export type StripeMode = 'test' | 'live'

export const STRIPE_API_VERSION = '2025-06-30.basil' as const

interface ResolvedStripeKeys {
  secretKey: string
  publishableKey: string
  mode: StripeMode
}

// Cached per isolate: STRIPE_MODE and store values are constant for a worker's
// lifetime — a mode flip updates worker settings, which rolls new isolates.
let resolvedKeys: ResolvedStripeKeys | null = null
let stripeClient: Stripe | null = null

function cfEnv(event: H3Event): Record<string, unknown> {
  const context = event.context as { cloudflare?: { env?: Record<string, unknown> } }
  return context.cloudflare?.env ?? {}
}

export function getStripeMode(event: H3Event): StripeMode {
  return cfEnv(event).STRIPE_MODE === 'live' ? 'live' : 'test'
}

// Secrets Store bindings are objects with an async .get() — NOT plain env strings.
async function readSecretBinding(binding: unknown): Promise<string | null> {
  if (binding && typeof (binding as { get?: unknown }).get === 'function') {
    try {
      const value = await (binding as { get: () => Promise<string> }).get()
      return value || null
    }
    catch {
      return null
    }
  }
  return null
}

export async function getStripeKeys(event: H3Event): Promise<ResolvedStripeKeys> {
  if (resolvedKeys) return resolvedKeys

  const env = cfEnv(event)
  const mode = getStripeMode(event)
  const [boundSecret, boundPublishable] = await Promise.all([
    readSecretBinding(mode === 'live' ? env.STRIPE_SK_LIVE : env.STRIPE_SK_TEST),
    readSecretBinding(mode === 'live' ? env.STRIPE_PK_LIVE : env.STRIPE_PK_TEST)
  ])

  const config = useRuntimeConfig(event)
  resolvedKeys = {
    secretKey: boundSecret || config.stripeSecretKey,
    publishableKey: boundPublishable || (config.public.stripePublishableKey as string),
    mode
  }
  return resolvedKeys
}

export async function useStripe(event: H3Event): Promise<Stripe> {
  if (stripeClient) return stripeClient
  const { secretKey } = await getStripeKeys(event)
  if (!secretKey) {
    throw createError({
      statusCode: 500,
      message: 'Stripe secret key not configured (Secrets Store binding or STRIPE_SECRET_KEY)'
    })
  }
  stripeClient = new Stripe(secretKey, { apiVersion: STRIPE_API_VERSION })
  return stripeClient
}

// Webhook signing secret is genuinely PER RESTAURANT (one per webhook endpoint) and
// per mode — the live secret is set by the go-live toggle as a plain worker secret.
export function getStripeWebhookSecret(event: H3Event): string | undefined {
  const env = cfEnv(event)
  if (getStripeMode(event) === 'live') {
    return (env.STRIPE_WEBHOOK_SECRET_LIVE as string | undefined)
      || useRuntimeConfig(event).stripeWebhookSecret
  }
  return useRuntimeConfig(event).stripeWebhookSecret
    || (env.STRIPE_WEBHOOK_SECRET as string | undefined)
}
