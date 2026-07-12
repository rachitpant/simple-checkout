export interface StripeClientConfig {
  stripeAccountId: string | null
  platformAccountId: string
  publishableKey: string
  isTestMode: boolean
}

// The publishable key comes from /api/stripe-config (resolved server-side from the
// account-level Secrets Store by STRIPE_MODE) — it is not baked into the client bundle.
// Cached per page load; the values are constants for a given worker deployment.
let pending: Promise<StripeClientConfig> | null = null

export function useStripeConfig(): Promise<StripeClientConfig> {
  // Legacy/local-dev fallback: deploys predating the Secrets Store migration don't
  // return publishableKey — use the baked public runtime config value instead.
  const fallbackPk = useRuntimeConfig().public.stripePublishableKey as string
  pending ??= $fetch<StripeClientConfig>('/api/stripe-config').then(cfg => ({
    ...cfg,
    publishableKey: cfg.publishableKey || fallbackPk
  }))
  return pending
}
