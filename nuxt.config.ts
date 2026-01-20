// https://nuxt.com/docs/api/configuration/nuxt-config
import { process } from 'std-env';

export default defineNuxtConfig({
  compatibilityDate: '2026-01-02',
  future: { compatibilityVersion: 4 },
  app: {
    head: {
      title: 'Dandy Breeze Creamery', // default fallback title
      htmlAttrs: {
        lang: 'en',
      },
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ]
    }
  },
  modules: [
    '@nuxthub/core',
    '@nuxt/eslint',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    'nuxt-auth-utils'
  ],
  runtimeConfig: {
    // Secret keys (server-side only)
    stripeSecretKey: process.env.STRIPE_SECRET_KEY,
    stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    awsRegion: process.env.NUXT_AWS_REGION,
    awsAccessKeyId: process.env.NUXT_AWS_ACCESS_KEY_ID,
    awsSecretAccessKey: process.env.NUXT_AWS_SECRET_ACCESS_KEY,
    fromEmail: process.env.NUXT_FROM_EMAIL,
    fromName: process.env.NUXT_FROM_NAME,
    // OAuth Proxy settings
    oauthProxyEncryptionKey: process.env.NUXT_OAUTH_PROXY_ENCRYPTION_KEY,

    // Public keys that will be exposed to the client
    public: {
      stripePublishableKey: process.env.NUXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
      oauthProxyUrl: process.env.NUXT_PUBLIC_OAUTH_PROXY_URL
    }
  },
  routeRules: {
    // Permanent redirects
    '/purchase': { redirect: { to: '/order', statusCode: 301 } },
    '/purchase/': { redirect: { to: '/order', statusCode: 301 } },

    '/who-we-are': { redirect: { to: '/story', statusCode: 301 } },
    '/who-we-are/': { redirect: { to: '/story', statusCode: 301 } },

    '/barn-cows': { redirect: { to: '/story', statusCode: 301 } },
    '/barn-cows/': { redirect: { to: '/story', statusCode: 301 } },

  },
  css: ["~/assets/css/tailwind.css"],
  hub: {
    blob: true,
    database: true,
    // Configure hub for custom domain
    url: process.env.NODE_ENV === 'development' ? 'https://local.ncaa.org:3000' : undefined

  },
  nitro: {
    preset: "cloudflare_module",
    cloudflare: {
      deployConfig: true,
      nodeCompat: true
    },
    experimental: {
      tasks: true
    }
  },
  experimental: {
    viewTransition: true
  },
  devtools: { enabled: true },
  eslint: {
    config: {
      stylistic: {
        quotes: 'single',
        commaDangle: 'never'
      }
    }
  },
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
  devServer: {
    host: 'local.ncaa.org',
    https: {
      key: process.env.NCAA_KEY,
      cert: process.env.NCAA_CERT
    }
  },
})
