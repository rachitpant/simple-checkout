<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { vMaska } from 'maska/vue'
import {
  loadStripe,
  type StripeElements,
  type StripeExpressCheckoutElement,
  type Stripe,
  type StripePaymentElement,
  type StripePaymentElementOptions,
  type StripeExpressCheckoutElementOptions
} from '@stripe/stripe-js'
import { PencilIcon } from '@heroicons/vue/24/outline'
import { AlertCircle, X, Clock } from 'lucide-vue-next'
import { useCartStore } from '~/stores/cart'
import { showErrorToast } from '~/utils/toast'
import { getOptionsSurcharge, cartItemKey } from '~/utils/optionUtils'
import type { PickupSlot } from '~~/types'

const config = useRuntimeConfig()
const cartStore = useCartStore()
await cartStore.fetchTipConfig()
const menuStore = useMenuStore()

// Pickup slots
const pickupSlots = ref<PickupSlot[]>([])
const loadingSlots = ref(true)
const slotsMessage = ref('')

// Stripe state
const stripe = ref<Stripe | null>(null)
const elements = ref<StripeElements | null>(null)
const paymentElement = ref<StripePaymentElement | null | undefined>(null)
const expressCheckoutElement = ref<StripeExpressCheckoutElement | null>(null)

// UI state
const errorMessage = ref('')
const errorMessageContactInfo = ref('')
const processing = ref(false)
const name = ref('')
const email = ref('')
const phone = ref('')
const showCardPayment = ref(false)
const contactFormSubmitted = ref(false)
const couponErrorMessage = ref('')
const applyingCoupon = ref(false)
const haveCoupons = ref(false)
const showTaxDetails = ref(false)

// Use user session to prefill email if logged in
const { loggedIn, user } = useUserSession()

if (loggedIn.value && user.value?.email) {
  email.value = user.value.email
  name.value = user.value.name || ''
  phone.value = user.value.phone || ''
}

const totalAmount = computed(() => {
  if (cartStore.paymentIntent?.amount) {
    return (cartStore.paymentIntent.amount / 100).toFixed(2)
  }
  return '0.00'
})

const originalAmount = computed(() => {
  return cartStore.paymentIntent?.metadata?.originalAmount
})

const discountAmount = computed(() => {
  return cartStore.paymentIntent?.metadata?.couponDiscountAmount
})

const hasDiscount = computed(() => {
  if (cartStore.paymentIntent?.metadata?.couponDiscountAmount)
    return parseFloat(cartStore.paymentIntent?.metadata?.couponDiscountAmount) > 0
  return false
})

const taxAmount = computed(() => {
  const itemTax = parseFloat(cartStore.paymentIntent?.metadata?.taxAmount || '0')
  const tipTax = parseFloat(cartStore.paymentIntent?.metadata?.tipTaxAmount || '0')
  const scTax = parseFloat(cartStore.paymentIntent?.metadata?.serviceChargeTaxAmount || '0')
  return (itemTax + tipTax + scTax).toFixed(2)
})

const hasTax = computed(() => {
  return parseFloat(taxAmount.value) > 0
})

const hasServiceCharge = computed(() => parseFloat(cartStore.paymentIntent?.metadata?.serviceChargeAmount || '0') > 0)

interface TaxDetail { categoryId: number, categoryName: string, rate: number, taxableAmount: number, taxAmount: number }
const taxDetails = computed<TaxDetail[]>(() => {
  try {
    return JSON.parse(cartStore.paymentIntent?.metadata?.taxDetails || '[]')
  }
  catch {
    return []
  }
})

const tipTaxAmount = computed(() => {
  const val = parseFloat(cartStore.paymentIntent?.metadata?.tipTaxAmount || '0')
  return val > 0 ? val : 0
})

const serviceChargeTaxAmount = computed(() => {
  const val = parseFloat(cartStore.paymentIntent?.metadata?.serviceChargeTaxAmount || '0')
  return val > 0 ? val : 0
})

// Service charge from PI metadata (definitive once PI exists)
const serviceChargeFromMeta = computed(() => {
  return parseFloat(cartStore.paymentIntent?.metadata?.serviceChargeAmount || '0')
})

// Whether to show the voluntary tip picker based on mode and current subtotal
const showVoluntaryTipPicker = computed(() => {
  if (!cartStore.tipConfig.enabled) return false
  const mode = cartStore.tipConfig.mode
  if (mode === 'voluntary') return true
  if (mode === 'mandatory') return false
  const subtotal = parseFloat(cartStore.getTotalPrice())
  const threshold = cartStore.tipConfig.mandatoryThreshold
  if (mode === 'mixed_threshold') return threshold == null ? false : subtotal < threshold
  // mixed_threshold_all and mixed_always_all always allow voluntary tip
  return true
})

const handleApplyCoupon = async () => {
  if (!cartStore.cartCouponCode || applyingCoupon.value) return

  applyingCoupon.value = true
  couponErrorMessage.value = ''

  try {
    await cartStore.applyCoupon()
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    couponErrorMessage.value = err.data?.message || err.message || 'Invalid coupon code'
  }
  finally {
    applyingCoupon.value = false
  }
}

const handleRemoveCoupon = async () => {
  couponErrorMessage.value = ''
  await cartStore.removeCoupon()
}

// Add a ref to track if email input is focused
const emailInputFocused = ref(false)
const isValidEmail = (email: string) => {
  // Only validate if the input is not focused (user is not actively typing)
  if (emailInputFocused.value) return true
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}
// Extract Stripe elements initialization into a separate function
const initializeStripeElements = async () => {
  if (!stripe.value || !cartStore.paymentIntent?.client_secret) {
    return
  }

  try {
    // Clean up existing elements if they exist
    if (expressCheckoutElement.value) {
      expressCheckoutElement.value.unmount()
      expressCheckoutElement.value = null
    }
    if (paymentElement.value) {
      paymentElement.value.unmount()
      paymentElement.value = null
    }

    // Add a small delay to ensure cleanup is complete
    await new Promise(resolve => setTimeout(resolve, 100))

    // Create Elements instance with client secret (and customer session for saved cards)
    elements.value = stripe.value.elements({
      clientSecret: cartStore.paymentIntent.client_secret,
      customerSessionClientSecret: cartStore.customerSessionClientSecret,
      appearance: {
        theme: 'stripe',
        variables: {
          colorPrimary: getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() || '#000000',
          colorBackground: '#ffffff',
          colorText: '#1F2937',
          colorDanger: '#EF4444',
          fontFamily: 'system-ui, sans-serif',
          spacingUnit: '4px',
          borderRadius: '8px'
        }
      }
    })

    // Create Express Checkout Element for Apple Pay and Google Pay only
    expressCheckoutElement.value = elements.value.create('expressCheckout', {
      business: { name: 'Your Store Name' },
      buttonTheme: {
        applePay: 'black',
        googlePay: 'white'
      },
      billingAddressRequired: true,
      emailRequired: true,
      phoneNumberRequired: true,
      paymentMethods: {
        applePay: 'always',
        googlePay: 'always',
        link: 'never'
      },
      fields: {
        name: 'always'
      }
    } as StripeExpressCheckoutElementOptions)

    // Wait for the element to be ready before mounting
    expressCheckoutElement.value.on('ready', () => {
      console.log('Express checkout element is ready')
    })

    expressCheckoutElement.value.on('confirm', event => handleSubmit(event))
    expressCheckoutElement.value.on('cancel', () => {
      handleNoCartItemAvailable()
    })
    expressCheckoutElement.value.mount('#express-checkout-element')

    // Re-initialize payment element if contact form was already submitted
    if (contactFormSubmitted.value) {
      await initializePaymentElement()
    }
  }
  catch (error: unknown) {
    errorMessage.value = error instanceof Error ? error.message : 'Failed to initialize Stripe elements'
  }
}

// Re-initialize Stripe elements only when client_secret or amount actually changes
// (not on pickup time / metadata-only PI updates which replace the object reference without changing values)
watch(
  () => ({
    clientSecret: cartStore.paymentIntent?.client_secret,
    amount: cartStore.paymentIntent?.amount
  }),
  async (newValues, oldValues) => {
    if (
      newValues.clientSecret
      && (newValues.clientSecret !== oldValues?.clientSecret || newValues.amount !== oldValues?.amount)
    ) {
      await initializeStripeElements()
    }
  }
)

// Watch for cart changes and redirect if cart becomes empty
watch(
  () => cartStore.cart.length,
  async (newLength) => {
    if (newLength === 0 && !processing.value) {
      await navigateTo('/order')
    }
  }
)

// Format time from HH:MM to display format
const formatSlotTime = (time: string) => {
  const parts = time.split(':').map(Number)
  const h = parts[0] ?? 0
  const m = parts[1] ?? 0
  const period = h >= 12 ? 'PM' : 'AM'
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h
  return `${displayH}:${m.toString().padStart(2, '0')} ${period}`
}

const selectPickupTime = (time: string) => {
  cartStore.pickupTime = time
}

// Initialize Stripe on mount
onMounted(async () => {
  try {
    // Fetch pickup slots
    try {
      const slotParams = cartStore.isPreorder && cartStore.preorderShift
        ? { preorderShift: String(cartStore.preorderShift.shiftIndex) }
        : {}
      const slotsData = await $fetch<{ data: PickupSlot[], message?: string }>('/api/pickup-slots', { params: slotParams })
      pickupSlots.value = slotsData.data
      slotsMessage.value = slotsData.message || ''
      // Auto-select first available slot if none selected, or if saved slot is no longer available
      if (pickupSlots.value.length > 0) {
        const savedTimeAvailable = cartStore.pickupTime && pickupSlots.value.some(s => s.time === cartStore.pickupTime)
        if (!savedTimeAvailable) {
          cartStore.pickupTime = pickupSlots.value[0]!.time
        }
      }
      // If no pickup slots available, cancel payment intent, clear cart, and redirect
      if (pickupSlots.value.length === 0) {
        await cartStore.cancelPaymentIntent(false)
        cartStore.cart = []
        await navigateTo('/order')
        return
      }
    }
    catch (e) {
      console.error('Error fetching pickup slots:', e)
    }
    finally {
      loadingSlots.value = false
    }

    // Load Stripe scoped to the connected account so the Payment Element can confirm PIs on that account
    const stripeConfig = await $fetch<{ stripeAccountId: string | null }>('/api/stripe-config')
    const stripeLoadOptions = stripeConfig?.stripeAccountId ? { stripeAccount: stripeConfig.stripeAccountId } : {}
    stripe.value = await loadStripe(config.public.stripePublishableKey as string, stripeLoadOptions)
    // First ensure that cart items are available and update the cart if needed.
    cartStore.cartUpdated = false
    await menuStore.fetchInventory()
    cartStore.updateCartFromInventory()

    // If there is an existing payment intent, update payment intent if:
    // User is not logged in but payment intent has a customer attached
    // OR user just signed in but PI has no customer (need new CustomerSession for saved cards)
    if (cartStore.paymentIntentId && (
      (!loggedIn.value && cartStore.paymentIntent?.customer)
      || (loggedIn.value && !cartStore.paymentIntent?.customer)
    )) {
      await cartStore.cancelPaymentIntent()
    }

    // If there is an existing payment intent, update if amount or coupon changed
    if (cartStore.paymentIntentId && (
      cartStore.paymentIntent?.metadata?.originalAmount !== cartStore.getTotalPrice()
      || (cartStore.paymentIntent?.metadata?.couponCode || '') !== cartStore.cartCouponCode
    )) {
      await cartStore.saveCartToServer()
      await cartStore.updatePaymentIntent()
    }

    if (!cartStore.paymentIntent) {
      const paymentIntent = await cartStore.createPaymentIntent()
      if (!paymentIntent.client_secret) throw new Error('No client secret returned from server')
      cartStore.setPaymentIntent(paymentIntent)
    }

    // Initialize Stripe elements
    await initializeStripeElements()
  }
  catch (error: unknown) {
    const err = error as { data?: { statusMessage?: string, message?: string }, message?: string }
    if (err.data?.statusMessage == 'CART_EMPTY') {
      await navigateTo('/order')
    }
    errorMessage.value = err.data?.message || err.message || 'Failed to initialize payment system'
  }
})

const handleNoCartItemAvailable = () => {
  if (cartStore.cartUpdated) {
    // if cart has been updated , show the message to the user.
    // the payment intent should be automatically updated with the new cart total , but still do not process and wait for user to confirm.
    if (cartStore.getQuantityInCart() == 0) {
      showErrorToast('❌ Failed to place the order. We might have run out of stock for some items. Please try again.')
      navigateTo('/order')
    }
  }
}

// Handle contact form submission for card payment
const handleContactSubmit = async () => {
  emailInputFocused.value = false
  errorMessageContactInfo.value = ''

  if (!email.value || !phone.value || !name.value || !isValidEmail(email.value)) {
    errorMessageContactInfo.value = 'Please provide name, email and phone number.'
    return
  }

  try {
    // Save contact info to PI metadata (used by webhook for order creation)
    // This ensures the contact form values are always used, even with saved cards
    await $fetch('/api/stripe/payment-intent/contact', {
      method: 'POST',
      body: { name: name.value, email: email.value, phone: phone.value }
    })

    // Initialize payment element
    contactFormSubmitted.value = true
    await initializePaymentElement()
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    errorMessage.value = err.data?.message || err.message || 'Failed to initialize payment. Please try again.'
  }
}

// Initialize payment element
const initializePaymentElement = async () => {
  try {
    // Do not create payment element if it's already created
    if (paymentElement.value) return

    paymentElement.value = elements.value?.create('payment', {
      paymentMethodOrder: ['card'],
      layout: {
        type: 'tabs',
        defaultCollapsed: false
      },
      fields: {
        billingDetails: {
          name: 'never',
          email: 'never',
          phone: 'never',
          address: 'auto'
        }
      },
      terms: {
        card: 'never'
      },
      wallets: {
        link: 'never'
      }
    } as StripePaymentElementOptions)

    paymentElement.value?.mount('#payment-element')
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    errorMessage.value = err.data?.message || err.message || 'Failed to initialize payment. Please try again.'
  }
}

// Handle payment submission
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleSubmit(event: any) {
  if (processing.value) return
  processing.value = true
  errorMessage.value = ''

  try {
    // Update payment intent with customer information
    cartStore.cartUpdated = false
    await menuStore.fetchInventory()
    cartStore.updateCartFromInventory()

    // Cancel the payment processing if cart got updated.
    if (cartStore.cartUpdated) {
      // if cart has been updated , show the message to the user.
      // the payment intent should be automatically updated with the new cart total , but still do not process and wait for user to confirm.
      if (event.elementType !== 'expressCheckout' && event.target.id == 'submit-card-payment-button') {
        // if cart has been updated when making regular CC payment, call this method which will check if cart is empty and redirect.
        handleNoCartItemAvailable()
      }
      else if (cartStore.getQuantityInCart() == 0 && event.expressPaymentType == 'google_pay') {
        // if cart got updated when making google pay Express Checkout payment, close the express payment window.
        // closing is not possible through due to browsers security restrictions
      }
      return
    }

    if (stripe.value && elements.value) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const confirmParams: any = {
        return_url: `${window.location.origin}/order-status`
      }
      // Add name, email and phone to the payment method data object only if the event type is 'card' and not 'expressCheckout'
      if (event.elementType !== 'expressCheckout' && event.target.id == 'submit-card-payment-button') {
        confirmParams.payment_method_data = {
          billing_details: {
            name: name.value,
            email: email.value,
            phone: phone.value
          }
        }
      }
      const result = await stripe.value.confirmPayment({
        elements: elements.value!,
        confirmParams
      })
      if (result.error) {
        errorMessage.value = result.error.message || 'Payment failed. Please try again.'
      }
    }
  }
  catch (error: unknown) {
    errorMessage.value = error instanceof Error ? error.message : 'Payment failed'
  }
  finally {
    processing.value = false
  }
}
</script>

<template>
  <div class="pt-40 pb-20">
    <div class="max-w-3xl mx-auto px-4">
      <h1 class="text-4xl font-bold mb-8">
        Checkout
      </h1>
      <div
        v-if="cartStore.cartUpdated"
        class="mt-2 text-red-600 flex bg-orange-200 p-6 rounded-2xl mb-2"
      >
        <AlertCircle /> &nbsp;
        Your cart has been updated to reflect the latest prices and availability. You haven't been charged yet.
        <button
          class="text-gray-500 hover:text-gray-700 transition-colors"
          @click="cartStore.cartUpdated = false"
        >
          <X class="w-4 h-4" />
        </button>
      </div>
      <!-- Order Summary -->
      <div class="bg-gray-50 rounded-2xl p-6 mb-8">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-2xl font-bold">
            Order Summary
          </h2>
          <p
            class="font-medium text-gray-500 hover:underline cursor-pointer"
            @click="haveCoupons=true;"
          >
            Have Coupons?
          </p>
        </div>

        <!-- Cart Items -->
        <div class="space-y-4">
          <div
            v-for="item in cartStore.cart"
            :key="cartItemKey(item)"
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
                    {{ opt.groupName }}: {{ opt.choices.map(c => c.name + (c.price > 0 ? ` (+$${c.price.toFixed(2)})` : '')).join(', ') }}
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
              ${{ ((item.menuItem.price + getOptionsSurcharge(item.selectedOptions)) * item.quantity).toFixed(2) }}
            </p>
          </div>
        </div>

        <!-- Coupon Code -->
        <div
          v-if="haveCoupons || hasDiscount"
          class="border-t pt-6 mt-3"
        >
          <h3 class="text-lg font-medium mb-3">
            Coupon Code
          </h3>

          <!-- Show applied coupon if exists -->
          <div
            v-if="cartStore.cartCouponCode && hasDiscount"
            class="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg flex justify-between items-center"
          >
            <div>
              <span class="text-green-800 font-medium">{{ cartStore.cartCouponCode }}</span>
              <span class="text-green-600 text-sm ml-2">Applied successfully!</span>
            </div>
            <button
              class="text-red-600 hover:text-red-800 text-sm font-medium"
              @click="handleRemoveCoupon"
            >
              Remove
            </button>
          </div>

          <!-- Coupon input form -->
          <div
            v-else
            class="flex gap-2"
          >
            <input
              v-model="cartStore.cartCouponCode"
              type="text"
              placeholder="Enter coupon code"
              class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              @keyup.enter="handleApplyCoupon"
            >
            <button
              :disabled="!cartStore.cartCouponCode || applyingCoupon"
              class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
              @click="handleApplyCoupon"
            >
              {{ applyingCoupon ? 'Applying...' : 'Apply' }}
            </button>
          </div>

          <!-- Error message -->
          <div
            v-if="couponErrorMessage"
            class="mt-2 text-red-600 text-sm"
          >
            {{ couponErrorMessage }}
          </div>
        </div>

        <!-- Total -->
        <div class="border-t pt-6 mt-3">
          <div
            v-if="hasDiscount || hasTax || hasServiceCharge"
            class="space-y-2 mb-2"
          >
            <div class="flex justify-between text-gray-600">
              <span>Subtotal:</span>
              <span>${{ originalAmount }}</span>
            </div>
            <!-- Mandatory service charge (before tax) -->
            <div v-if="serviceChargeFromMeta > 0">
              <div class="flex justify-between text-gray-600">
                <span>{{ cartStore.tipConfig.label || 'Service Charge' }} ({{ cartStore.tipConfig.mandatoryRate }}%)</span>
                <span>${{ serviceChargeFromMeta.toFixed(2) }}</span>
              </div>
            </div>
            <div v-if="hasTax">
              <div class="flex justify-between text-gray-600">
                <span>
                  Tax
                  <button
                    v-if="taxDetails.length > 1 || tipTaxAmount > 0 || serviceChargeTaxAmount > 0"
                    class="text-xs text-primary ml-1 underline"
                    @click="showTaxDetails = !showTaxDetails"
                  >
                    {{ showTaxDetails ? 'hide details' : 'show details' }}
                  </button>
                </span>
                <span>${{ taxAmount }}</span>
              </div>
              <div
                v-if="showTaxDetails && (taxDetails.length > 1 || tipTaxAmount > 0 || serviceChargeTaxAmount > 0)"
                class="mt-1 space-y-0.5 pl-2"
              >
                <div
                  v-for="tax in taxDetails"
                  :key="tax.categoryId"
                  class="flex justify-between text-gray-400 text-xs"
                >
                  <span>{{ tax.categoryName }} ({{ (tax.rate * 100).toFixed(2) }}%)</span>
                  <span>${{ tax.taxAmount.toFixed(2) }}</span>
                </div>
                <div
                  v-if="tipTaxAmount > 0"
                  class="flex justify-between text-gray-400 text-xs"
                >
                  <span>Tax on Tip</span>
                  <span>${{ tipTaxAmount.toFixed(2) }}</span>
                </div>
                <div
                  v-if="serviceChargeTaxAmount > 0"
                  class="flex justify-between text-gray-400 text-xs"
                >
                  <span>Tax on {{ cartStore.tipConfig.label || 'Service Charge' }}</span>
                  <span>${{ serviceChargeTaxAmount.toFixed(2) }}</span>
                </div>
              </div>
            </div>
          </div>
          <!-- Voluntary tip picker -->
          <div
            v-if="showVoluntaryTipPicker"
            class="mt-3"
          >
            <div class="flex justify-between text-gray-600 mb-2">
              <span>{{ ['voluntary', 'mandatory'].includes(cartStore.tipConfig.mode) ? (cartStore.tipConfig.label || 'Tip') : 'Tip' }}</span>
              <span v-if="cartStore.tipAmount > 0">${{ cartStore.tipAmount.toFixed(2) }}</span>
              <span
                v-else
                class="text-gray-400"
              >-</span>
            </div>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="rate in cartStore.tipConfig.rates"
                :key="rate"
                class="px-3 py-1.5 text-sm rounded-full border transition-colors"
                :class="cartStore.tipType === 'percent' && cartStore.tipPercent === rate
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-primary'"
                @click="cartStore.tipType = 'percent'; cartStore.tipPercent = rate"
              >
                {{ rate }}%
              </button>
              <button
                class="px-3 py-1.5 text-sm rounded-full border transition-colors"
                :class="cartStore.tipType === 'custom'
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-primary'"
                @click="cartStore.tipType = 'custom'"
              >
                Custom
              </button>
              <button
                class="px-3 py-1.5 text-sm rounded-full border transition-colors"
                :class="cartStore.tipType === 'none'
                  ? 'bg-gray-200 text-gray-700 border-gray-300'
                  : 'bg-white text-gray-500 border-gray-300 hover:border-gray-400'"
                @click="cartStore.tipType = 'none'; cartStore.tipPercent = 0; cartStore.tipCustomAmount = 0"
              >
                No Tip
              </button>
            </div>
            <div
              v-if="cartStore.tipType === 'custom'"
              class="mt-2"
            >
              <div class="flex items-center gap-2">
                <span class="text-gray-500">$</span>
                <input
                  v-model.number="cartStore.tipCustomAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  class="w-24 text-sm border border-gray-300 rounded-md px-2 py-1 focus:ring-primary focus:border-primary"
                >
              </div>
            </div>
          </div>

          <div
            v-if="hasDiscount"
            class="border-t pt-3 mt-3 flex justify-between text-green-600 font-medium"
          >
            <span>Discount:</span>
            <span>-${{ discountAmount }}</span>
          </div>
          <div
            class="flex justify-between items-center text-xl font-bold mt-3"
            :class="hasDiscount ? '' : 'border-t pt-3'"
          >
            <span>Total:</span>
            <span>${{ totalAmount }}</span>
          </div>
        </div>
      </div>
      <!-- Preorder indicator -->
      <div
        v-if="cartStore.isPreorder && cartStore.preorderShift"
        class="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-6 flex items-center gap-3"
      >
        <Clock class="w-5 h-5 text-primary flex-shrink-0" />
        <p class="text-primary-dark text-sm font-medium">
          Preordering for {{ cartStore.preorderShift.label }}
        </p>
      </div>

      <!-- Pickup Time Selection -->
      <div class="bg-gray-50 rounded-2xl p-6 mb-8">
        <div class="flex items-center gap-2 mb-4">
          <Clock class="w-5 h-5 text-primary" />
          <h2 class="text-xl font-bold">
            Pickup Time
          </h2>
        </div>

        <div
          v-if="loadingSlots"
          class="flex items-center justify-center py-4"
        >
          <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />
          <span class="ml-2 text-gray-500">Loading available times...</span>
        </div>

        <div
          v-else-if="pickupSlots.length === 0"
          class="text-gray-500 py-2"
        >
          <p>{{ slotsMessage || 'No pickup slots available right now.' }}</p>
        </div>

        <div
          v-else
          class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2"
        >
          <button
            v-for="slot in pickupSlots"
            :key="slot.time"
            :class="[
              'py-2 px-3 rounded-lg text-sm font-medium transition-all border',
              cartStore.pickupTime === slot.time
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-700 border-gray-200 hover:border-primary/40 hover:bg-primary/5'
            ]"
            @click="selectPickupTime(slot.time)"
          >
            {{ formatSlotTime(slot.time) }}
          </button>
        </div>
      </div>

      <!-- Error Message -->
      <div
        v-if="errorMessage"
        class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg"
      >
        {{ errorMessage }}
      </div>

      <!-- Payment Section -->
      <div class="bg-white rounded-2xl p-6 mb-8 border border-gray-200">
        <h2 class="text-2xl font-bold mb-6">
          Payment Method
        </h2>

        <!-- Express Checkout -->
        <div
          id="express-checkout-element"
          class="mb-8"
        />

        <div
          v-if="!showCardPayment"
          class="relative flex items-center mb-8"
        >
          <div class="flex-grow border-t border-gray-300" />
          <span class="flex-shrink-0 mx-4 text-gray-500">or pay with card</span>
          <div class="flex-grow border-t border-gray-300" />
        </div>

        <!-- Show Card Payment Button if not already showing -->
        <button
          v-if="!showCardPayment"
          class="w-full bg-gray-100 text-gray-800 py-4 rounded-full font-bold text-lg hover:bg-gray-200 transition-colors"
          @click="showCardPayment = true"
        >
          Pay with Card
        </button>
      </div>
      <div
        v-if="showCardPayment"
        class="bg-white rounded-2xl p-6 mb-8 border border-gray-200"
      >
        <!-- Card Payment Section -->
        <div>
          <!-- Contact Information for Card Payment -->
          <div class="mb-8">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-semibold mb-4">
                Contact Information
              </h3>
              <span
                v-if="contactFormSubmitted"
                @click="contactFormSubmitted = false;"
              ><PencilIcon style="width: 20px;" /></span>
            </div>
            <div
              v-if="errorMessageContactInfo"
              class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg"
            >
              {{ errorMessageContactInfo }}
            </div>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  v-model="name"
                  type="text"
                  :disabled="contactFormSubmitted"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  placeholder="John Doe"
                  required
                >
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  v-model="email"
                  type="email"
                  :class="[
                    'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary',
                    email && !isValidEmail(email) ? 'border-red-300' : 'border-gray-300'
                  ]"
                  :disabled="contactFormSubmitted"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  placeholder="your@email.com"
                  required
                  @focus="emailInputFocused = true"
                  @blur="emailInputFocused = false"
                >
                <p
                  v-if="email && !isValidEmail(email)"
                  class="text-red-500 text-xs mt-1"
                >
                  Please enter a valid email address
                </p>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  v-model="phone"
                  v-maska="'(###) ###-####'"
                  type="tel"
                  :disabled="contactFormSubmitted"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  placeholder="(123) 456-7890"
                  required
                >
              </div>

              <button
                v-if="!contactFormSubmitted"
                class="w-full bg-primary text-white py-4 rounded-full font-bold text-lg hover:bg-primary-dark transition-colors"
                @click="handleContactSubmit"
              >
                Continue to Payment
              </button>
            </div>
          </div>

          <!-- Payment Element -->
          <hr
            v-if="contactFormSubmitted"
            class="h-px my-8  mt-4 border-t border-gray-30"
          >
          <h3
            v-if="contactFormSubmitted"
            class="text-lg font-semibold mb-4"
          >
            Card Details
          </h3>
          <div
            v-show="contactFormSubmitted"
            id="payment-element"
            class="mb-8"
          />

          <!-- Place Order Button -->
          <button
            v-if="contactFormSubmitted"
            id="submit-card-payment-button"
            :disabled="processing"
            class="w-full bg-primary text-white py-4 rounded-full font-bold text-lg hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            @click="handleSubmit"
          >
            {{ processing ? 'Processing...' : `Pay $${totalAmount}` }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
