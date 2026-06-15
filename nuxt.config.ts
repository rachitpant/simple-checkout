// https://nuxt.com/docs/api/configuration/nuxt-config
import { process } from 'std-env'

export default defineNuxtConfig({
  modules: [
    '@nuxthub/core',
    '@nuxt/eslint',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    'nuxt-auth-utils',
    '@sentry/nuxt/module'
  ],
  devtools: { enabled: true },
  app: {
    head: {
      title: 'Your Store Name', // default fallback title - customize this
      htmlAttrs: {
        lang: 'en'
      },
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500;9..144,600;9..144,700;9..144,800;9..144,900&family=Archivo:wght@300;400;500;600;700;800;900&display=swap' }
      ]
    }
  },
  css: ['~/assets/css/tailwind.css'],
  runtimeConfig: {
    // Secret keys (server-side only)
    stripeSecretKey: process.env.STRIPE_SECRET_KEY,
    stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    fromName: process.env.NUXT_FROM_NAME,
    // OAuth Proxy settings
    oauthProxyEncryptionKey: process.env.NUXT_OAUTH_PROXY_ENCRYPTION_KEY,
    // Email Worker settings (for local development HTTP fallback)
    emailWorkerUrl: process.env.NUXT_EMAIL_WORKER_URL,
    emailWorkerSecret: process.env.NUXT_EMAIL_WORKER_SECRET,
    vapidPrivateKey: process.env.NUXT_VAPID_PRIVATE_KEY,

    // Public keys that will be exposed to the client
    public: {
      stripePublishableKey: process.env.NUXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
      oauthProxyUrl: process.env.NUXT_PUBLIC_OAUTH_PROXY_URL,
      vapidPublicKey: process.env.NUXT_PUBLIC_VAPID_PUBLIC_KEY,
      sentry: {
        dsn: process.env.NUXT_PUBLIC_SENTRY_DSN
      }
    }
  },
  routeRules: {
    // Prevent Safari from caching SSR HTML (causes hydration errors on redeploy)
    '/**': {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Content-Security-Policy': [
          'default-src \'self\'',
          // Allow embedding only in the growdaddy admin (deploy preview iframe)
          'frame-ancestors \'self\' https://growdaddy.app https://*.growdaddy.app https://local.growdaddy.app:3001',
          'script-src \'self\' \'unsafe-inline\' https://js.stripe.com https://connect-js.stripe.com ws://localhost:* http://localhost:*',
          'style-src \'self\' \'unsafe-inline\' https://fonts.googleapis.com',
          `frame-src https://js.stripe.com https://connect-js.stripe.com${process.env.NODE_ENV === 'development' ? ' \'self\'' : ''}`,
          'img-src \'self\' data: https: blob:',
          'connect-src \'self\' https://api.stripe.com https://connect-js.stripe.com ws://localhost:* http://localhost:* wss://local.growdaddy.app:* https://*.sentry.io https://*.ingest.sentry.io https://*.ingest.us.sentry.io',
          'font-src \'self\' data: https://fonts.gstatic.com'
        ].join('; ')
      }
    },
    // Static assets have content hashes — cache them long-term
    '/_nuxt/**': { headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } },
    // Permanent redirects - customize these for your store
    '/purchase': { redirect: { to: '/order', statusCode: 301 } },
    '/purchase/': { redirect: { to: '/order', statusCode: 301 } }
  },
  devServer: {
    host: 'local.growdaddy.app',
    https: {
      key: process.env.GROWDADDY_KEY,
      cert: process.env.GROWDADDY_CERT
    }
  },
  future: { compatibilityVersion: 4 },
  experimental: {
    viewTransition: true
  },
  compatibilityDate: '2026-01-02',
  nitro: {
    preset: 'cloudflare_module',
    cloudflare: {
      deployConfig: true,
      nodeCompat: true
    },
    experimental: {
      tasks: true
    }
  },
  hub: {
    blob: true,
    database: true,
    // Configure hub for custom domain
    url: process.env.NODE_ENV === 'development' ? 'https://local.growdaddy.app:3000' : undefined

  },
  vite: {
    server: {
      allowedHosts: ['dev.growdaddy.app']
    }
  },
  postcss: {
    plugins: {
      '@tailwindcss/postcss': {}
    }
  },
  eslint: {
    config: {
      stylistic: {
        quotes: 'single',
        commaDangle: 'never'
      }
    }
  },

  sourcemap: { client: 'hidden' },

  sentry: {
    org: process.env.SENTRY_ORG,
    project: process.env.SENTRY_PROJECT,
    authToken: process.env.SENTRY_AUTH_TOKEN
  }
})
