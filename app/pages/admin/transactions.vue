<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { loadConnectAndInitialize } from '@stripe/connect-js/pure'

definePageMeta({ layout: 'dashboard' })

const loading = ref(true)
const error = ref('')
const container = ref<HTMLElement | null>(null)

onMounted(async () => {
  try {
    const config = useRuntimeConfig()
    const stripeConnect = await loadConnectAndInitialize({
      publishableKey: config.public.stripePublishableKey,
      fetchClientSecret: async () => {
        const res = await $fetch<{ clientSecret: string }>('/api/admin/payouts/account-session', { method: 'POST' })
        return res.clientSecret
      },
      appearance: {
        overlays: 'dialog',
        variables: {
          colorPrimary: '#1e3a5f',
          colorBackground: '#f9fafb',
          formBackgroundColor: '#ffffff',
          borderRadius: '8px'
        }
      }
    })

    const payments = stripeConnect.create('payments')
    container.value?.appendChild(payments)
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }, message?: string }
    error.value = e.data?.message || e.message || 'Failed to load transactions'
  }
  finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <h1 class="text-2xl font-semibold text-gray-900 mb-6">
      Transactions
    </h1>

    <div
      v-if="loading"
      class="text-center text-gray-500 py-8"
    >
      Loading...
    </div>
    <div
      v-if="error"
      class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700 mb-4"
    >
      {{ error }}
    </div>

    <div
      ref="container"
      class="min-h-96"
    />
  </div>
</template>
