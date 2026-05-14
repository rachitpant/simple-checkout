import * as Sentry from '@sentry/nuxt'

Sentry.init({
  dsn: import.meta.env.NUXT_PUBLIC_SENTRY_DSN,

  // Capture 10% of transactions for performance monitoring
  tracesSampleRate: 0.1,

  // Capture 1% of sessions for replay (100% on error)
  replaysSessionSampleRate: 0.01,
  replaysOnErrorSampleRate: 1.0,

  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,
      blockAllMedia: false
    })
  ],

  // Enable structured log ingestion
  enableLogs: true,

})
