<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Loader, CheckCircle, AlertTriangle, MapPin, Clock, NotebookPen } from 'lucide-vue-next'
import type { PaymentIntent } from '@stripe/stripe-js'
import { useCartStore } from '~/stores/cart'

const route = useRoute()
const cartStore = useCartStore()

// State
interface OrderStatusData {
  items: { menuItemId: number, name: string, image: string, price: number, quantity: number, selectedOptions: unknown, specialInstructions: string }[]
  taxAmount: number
  serviceChargeTaxAmount: number
  tipTaxAmount: number
  couponDiscountAmount: number
  serviceChargeAmount: number
  tipAmount: number
}

const loading = ref(true)
const paymentIntent = ref<(PaymentIntent & { metadata?: Record<string, string> }) | null>(null)
const orderId = ref<string | null>(null)
const orderData = ref<OrderStatusData | null>(null)
const error = ref('')

// Get payment intent ID directly from URL params
const paymentIntentId = computed(() => {
  return route.query.payment_intent as string
})

// Computed properties for order display
const cartItems = computed(() => {
  if (!orderData.value?.items?.length) {
    return []
  }

  return orderData.value.items.map(item => ({
    menuItem: {
      id: item.menuItemId,
      name: item.name,
      image: item.image,
      price: item.price
    },
    quantity: item.quantity,
    selectedOptions: item.selectedOptions ? (typeof item.selectedOptions === 'string' ? JSON.parse(item.selectedOptions) : item.selectedOptions) : [],
    specialInstructions: item.specialInstructions || ''
  }))
})

const totalAmount = computed(() => {
  if (paymentIntent.value?.amount) {
    return (paymentIntent.value.amount / 100).toFixed(2)
  }
  return '0.00'
})

const tipConfigLabel = ref('Gratuity')
const fetchTipLabel = async () => {
  try {
    const { data } = await $fetch<{ data: { label: string } }>('/api/tip-config')
    if (data?.label) tipConfigLabel.value = data.label
  }
  catch { /* optional */ }
}
const tipLabel = computed(() => tipConfigLabel.value)

function formatChoices(choices: unknown[]): string {
  return (choices as { name: string, price: number }[])
    .map(c => c.name + (c.price > 0 ? ` (+$${c.price.toFixed(2)})` : ''))
    .join(', ')
}

const totalTaxDisplay = computed(() => {
  if (!orderData.value) return 0
  return (orderData.value.taxAmount || 0)
    + (orderData.value.serviceChargeTaxAmount || 0)
    + (orderData.value.tipTaxAmount || 0)
})

// Format pickup time from HH:MM to display format
const formatPickupTime = (time: string) => {
  const parts = time.split(':').map(Number)
  const h = parts[0] ?? NaN
  const m = parts[1] ?? NaN
  if (isNaN(h) || isNaN(m)) return time
  const period = h >= 12 ? 'PM' : 'AM'
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h
  return `Today at ${displayH}:${m.toString().padStart(2, '0')} ${period}`
}

onMounted(async () => {
  void fetchTipLabel()
  try {
    if (!paymentIntentId.value) {
      throw new Error('No payment intent ID found in URL')
    }

    // Poll until webhook has written orderId into payment intent metadata
    const MAX_ATTEMPTS = 8
    const POLL_INTERVAL = 2000
    let data: PaymentIntent & { metadata?: { [key: string]: string } } | null = null

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL))
      data = await $fetch<PaymentIntent>(`/api/stripe/payment-intent/${paymentIntentId.value}`)
      if (data?.metadata?.orderId) break
    }

    if (!data) {
      throw new Error('Payment intent not found')
    }

    paymentIntent.value = data

    // Check for order ID in metadata and fetch order details
    if (data.metadata?.orderId) {
      orderId.value = data.metadata.orderId
      try {
        orderData.value = await $fetch(`/api/orders/${data.metadata.orderId}`)
      }
      catch (orderErr) {
        console.warn('Could not fetch order details:', orderErr)
      }
    }

    // Verify payment was successful
    if (data.status !== 'succeeded') {
      throw new Error(`Payment status: ${data.status}`)
    }
  }
  catch (err) {
    console.error('Error fetching payment intent:', err)
    error.value = err instanceof Error ? err.message : 'Failed to confirm payment status'
  }
  finally {
    loading.value = false

    // Clear client-side state only — webhook is responsible for deleting the pending cart server-side
    await cartStore.clearCart(false)
  }
})

definePageMeta({
  layout: 'default'
})
</script>

<template>
  <div class="pt-40 pb-20">
    <div class="max-w-3xl mx-auto px-4">
      <!-- Loading State -->
      <div
        v-if="loading"
        class="text-center py-12"
      >
        <Loader class="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
        <h1 class="text-2xl font-bold mb-2">
          Confirming Your Order
        </h1>
        <p class="text-gray-600">
          Please wait while we process your payment...
        </p>
      </div>

      <!-- Error State -->
      <div
        v-else-if="error"
        class="text-center py-12"
      >
        <AlertTriangle class="w-12 h-12 mx-auto mb-4 text-red-600" />
        <h1 class="text-2xl font-bold mb-2 text-red-600">
          Payment Confirmation Error
        </h1>
        <p class="text-gray-600 mb-6">
          {{ error }}
        </p>
        <NuxtLink
          to="/order"
          class="bg-primary text-white px-6 py-3 rounded-full font-medium hover:bg-primary-dark transition-colors"
        >
          Return to Order Page
        </NuxtLink>
      </div>

      <!-- Success State -->
      <div v-else>
        <div class="text-center mb-8">
          <CheckCircle class="w-16 h-16 mx-auto mb-4 text-green-600" />

          <!-- Order Confirmed -->
          <div v-if="orderId">
            <h1 class="text-4xl font-bold mb-2 text-green-600">
              Order Confirmed!
            </h1>
            <p class="text-xl text-gray-600 mb-2">
              Thank you for your order !!
            </p>
            <p class="text-lg font-medium">
              Order #{{ orderId }}
            </p>
          </div>

          <!-- Payment Processed but Order ID Missing -->
          <div v-else>
            <h1 class="text-4xl font-bold mb-2 text-yellow-600">
              Payment Processed
            </h1>
            <p class="text-xl text-gray-600 mb-2">
              Thank you for your payment !!
            </p>
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p class="text-yellow-800">
                Your payment has been successfully processed, but there may have been an issue with order placement.
                Please bring your payment confirmation to the pickup location, and we'll have your order ready.
              </p>
            </div>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="bg-gray-50 rounded-2xl p-6 mb-8">
          <h2 class="text-2xl font-bold mb-4">
            Order Summary
          </h2>

          <!-- Cart Items -->
          <div class="space-y-4 mb-6">
            <div
              v-for="item in cartItems"
              :key="item.menuItem.id"
              class="flex items-center justify-between"
            >
              <div class="flex items-center space-x-4">
                <img
                  :src="item.menuItem.image"
                  :alt="item.menuItem.name"
                  class="w-16 h-16 object-contain"
                >
                <div>
                  <h3 class="font-medium">
                    {{ item.menuItem.name }}
                  </h3>
                  <p class="text-sm text-gray-500">
                    Quantity: {{ item.quantity }}
                  </p>
                  <div
                    v-if="item.selectedOptions && item.selectedOptions.length > 0"
                    class="mt-0.5 space-y-0.5"
                  >
                    <p
                      v-for="opt in item.selectedOptions"
                      :key="opt.groupName"
                      class="text-xs text-gray-500"
                    >
                      {{ opt.groupName }}: {{ formatChoices(opt.choices) }}
                    </p>
                  </div>
                  <p
                    v-if="item.specialInstructions"
                    class="text-xs text-primary mt-1 italic"
                  >
                    {{ item.specialInstructions }}
                  </p>
                </div>
              </div>
              <p class="font-medium">
                ${{ (item.menuItem.price * item.quantity).toFixed(2) }}
              </p>
            </div>
          </div>

          <!-- Total -->
          <div class="pt-4 border-t border-gray-200 space-y-1">
            <div
              v-if="orderData?.couponDiscountAmount && orderData.couponDiscountAmount > 0"
              class="flex justify-between text-sm text-green-600"
            >
              <span>Discount</span>
              <span>-${{ orderData.couponDiscountAmount.toFixed(2) }}</span>
            </div>
            <div
              v-if="orderData?.serviceChargeAmount && orderData.serviceChargeAmount > 0"
              class="flex justify-between text-sm text-gray-600"
            >
              <span>{{ tipLabel }}</span>
              <span>${{ orderData.serviceChargeAmount.toFixed(2) }}</span>
            </div>
            <div
              v-if="orderData?.tipAmount && orderData.tipAmount > 0"
              class="flex justify-between text-sm text-gray-600"
            >
              <span>{{ orderData.serviceChargeAmount > 0 ? 'Tip' : tipLabel }}</span>
              <span>${{ orderData.tipAmount.toFixed(2) }}</span>
            </div>
            <div
              v-if="totalTaxDisplay > 0"
              class="flex justify-between text-sm text-gray-600"
            >
              <span>Tax</span>
              <span>${{ totalTaxDisplay.toFixed(2) }}</span>
            </div>
            <div class="flex justify-between items-center pt-1">
              <span class="text-lg font-medium">Total Paid</span>
              <span class="text-2xl font-bold">${{ totalAmount }}</span>
            </div>
          </div>
        </div>

        <!-- Pickup Information -->
        <div class="bg-primary/5 rounded-2xl p-6 mb-8 border border-primary/20">
          <h2 class="text-xl font-bold mb-4 text-primary-dark">
            Pickup Information
          </h2>

          <div class="space-y-4">
            <div class="flex items-start space-x-3">
              <MapPin class="w-5 h-5 text-primary mt-1" />
              <div>
                <h3 class="font-medium text-primary-dark">
                  Pickup Location
                </h3>
                <p class="text-primary-dark">
                  Your Store Name<br>
                  Your Store Address<br>
                </p>
              </div>
            </div>

            <div class="flex items-start space-x-3">
              <Clock class="w-5 h-5 text-primary mt-1" />
              <div>
                <h3 class="font-medium text-primary-dark">
                  Pickup Time
                </h3>
                <p class="text-primary-dark">
                  <template v-if="paymentIntent?.metadata?.pickupTime">
                    {{ formatPickupTime(paymentIntent.metadata.pickupTime) }}
                  </template>
                  <template v-else>
                    Please check your order confirmation for pickup details.
                  </template>
                </p>
              </div>
            </div>

            <div class="flex items-start space-x-3">
              <NotebookPen class="w-5 h-5 text-primary mt-1" />
              <div>
                <h3 class="font-medium text-primary-dark">
                  Order Number
                </h3>
                <p class="text-primary-dark">
                  Your order number is # {{ orderId }}<br>
                  <span class="text-sm">This will help us pull up your order faster.</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="text-center">
          <NuxtLink
            to="/order"
            class="bg-primary text-white px-8 py-3 rounded-full font-medium hover:bg-primary-dark transition-colors"
          >
            Continue Shopping
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
