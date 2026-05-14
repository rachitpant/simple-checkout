import { sentryCloudflareNitroPlugin } from '@sentry/nuxt/module/plugins'
import * as Sentry from '@sentry/nuxt'

const sentryConfig = {
  dsn: process.env.NUXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 0.05,
  enableLogs: true,
  sendDefaultPii: true
}

// TODO: Before deploying to Cloudflare, remove the dev branch and keep only sentryCloudflareNitroPlugin
export default defineNitroPlugin((nitroApp) => {
  if (process.env.NODE_ENV === 'development') {
    Sentry.init(sentryConfig)
  } else {
    sentryCloudflareNitroPlugin(sentryConfig)(nitroApp)
  }
})
