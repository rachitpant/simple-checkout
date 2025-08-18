<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useCartStore } from '~/stores/cart';
import { useInventoryStore } from '~/stores/inventoryStore';
import { Loader, CheckCircle, AlertTriangle, MapPin, Clock, NotebookPen } from 'lucide-vue-next';
import type { PaymentIntent } from '@stripe/stripe-js';

const route = useRoute();
const cartStore = useCartStore();
const inventoryStore = useInventoryStore();

// State
const loading = ref(true);
const paymentIntent = ref<any>(null);
const orderId = ref<string | null>(null);
const error = ref('');

// Get payment intent ID directly from URL params
const paymentIntentId = computed(() => {
  return route.query.payment_intent as string;
});

// Computed properties for order display
const cartItems = computed(() => {
  if (!paymentIntent.value?.metadata?.cartItems) {
    return [];
  }

  try {
    const paymentIntentItems = JSON.parse(paymentIntent.value.metadata.cartItems);

    // Get product details from inventory store
    const products = inventoryStore.getVisibleItems;

    return paymentIntentItems.map((piItem: any) => {
      const product = products.find(p => p.id === piItem.productId);

      if (product) {
        return {
          product: {
            ...product,
            price: piItem.price // Use price from payment intent
          },
          quantity: piItem.quantity
        };
      }

      // Fallback if product not found
      return {
        product: {
          id: piItem.productId,
          name: `Product ${piItem.productId}`,
          image: '',
          size: '',
          price: piItem.price
        },
        quantity: piItem.quantity
      };
    });
  } catch (error) {
    console.error('Error parsing payment intent cart items:', error);
    return [];
  }
});

const totalAmount = computed(() => {
  if (paymentIntent.value?.amount) {
    return (paymentIntent.value.amount / 100).toFixed(2);
  }
  return '0.00';
});


// Fetch inventory data
await useAsyncData('inventory', () => inventoryStore.fetchInventory());

onMounted(async () => {
  // Wait 1 second before querying to allow webhook processing
  await new Promise(resolve => setTimeout(resolve, 1000));

  try {
    if (!paymentIntentId.value) {
      throw new Error('No payment intent ID found in URL');
    }

    // Fetch payment intent from server API
    const data: PaymentIntent  & {
      metadata?: { [key: string]: string }
    } = await $fetch<PaymentIntent>(`/api/stripe/payment-intent/${paymentIntentId.value}`);

    if (!data) {
      throw new Error('Payment intent not found');
    }

    paymentIntent.value = data;

    // Check for order ID in metadata
    if (data.metadata?.orderId) {
      orderId.value = data.metadata.orderId;
    }

    // Verify payment was successful
    if (data.status !== 'succeeded') {
      throw new Error(`Payment status: ${data.status}`);
    }

  } catch (err: any) {
    console.error('Error fetching payment intent:', err);
    error.value = err.message || 'Failed to confirm payment status';
  } finally {
    loading.value = false;

    // Clear cart and payment intent from store regardless of result
    cartStore.paymentIntentId = null;
    cartStore.paymentIntent = null;
    cartStore.cart = [];
  }
});

definePageMeta({
  layout: 'default'
});
</script>

<template>
  <div class="pt-40 pb-20">
    <div class="max-w-3xl mx-auto px-4">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <Loader class="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
        <h1 class="text-2xl font-bold mb-2">Confirming Your Order</h1>
        <p class="text-gray-600">Please wait while we process your payment...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="text-center py-12">
        <AlertTriangle class="w-12 h-12 mx-auto mb-4 text-red-600" />
        <h1 class="text-2xl font-bold mb-2 text-red-600">Payment Confirmation Error</h1>
        <p class="text-gray-600 mb-6">{{ error }}</p>
        <NuxtLink
          to="/order"
          class="bg-blue-600 text-white px-6 py-3 rounded-full font-medium hover:bg-blue-700 transition-colors"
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
            <h1 class="text-4xl font-bold mb-2 text-green-600">Order Confirmed!</h1>
            <p class="text-xl text-gray-600 mb-2">Thank you for your order !!</p>
            <p class="text-lg font-medium">Order #{{ orderId }}</p>
          </div>

          <!-- Payment Processed but Order ID Missing -->
          <div v-else>
            <h1 class="text-4xl font-bold mb-2 text-yellow-600">Payment Processed</h1>
            <p class="text-xl text-gray-600 mb-2">Thank you for your payment !!</p>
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
          <h2 class="text-2xl font-bold mb-4">Order Summary</h2>

          <!-- Cart Items -->
          <div class="space-y-4 mb-6">
            <div v-for="item in cartItems" :key="item.product.id" class="flex items-center justify-between">
              <div class="flex items-center space-x-4">
                <img :src="item.product.image" :alt="item.product.name" class="w-16 h-16 object-contain">
                <div>
                  <h3 class="font-medium">{{ item.product.name }}</h3>
                  <p class="text-sm text-gray-500">{{ item.product.size }}</p>
                  <p class="text-sm text-gray-500">Quantity: {{ item.quantity }}</p>
                </div>
              </div>
              <p class="font-medium">${{ (item.product.price * item.quantity).toFixed(2) }}</p>
            </div>
          </div>

          <!-- Total -->
          <div class="pt-4 border-t border-gray-200">
            <div class="flex justify-between items-center">
              <span class="text-lg font-medium">Total Paid</span>
              <span class="text-2xl font-bold">${{ totalAmount }}</span>
            </div>
          </div>
        </div>


        <!-- Pickup Information -->
        <div class="bg-blue-50 rounded-2xl p-6 mb-8 border border-blue-200">
          <h2 class="text-xl font-bold mb-4 text-blue-800">Pickup Information</h2>

          <div class="space-y-4">
            <div class="flex items-start space-x-3">
              <MapPin class="w-5 h-5 text-blue-600 mt-1" />
              <div>
                <h3 class="font-medium text-blue-800">Pickup Location</h3>
                <p class="text-blue-700">
                  Dandy Breeze Dairy Farm<br>
                  2317 North 1100 East, Sheridan, IN 46069<br>
                </p>
              </div>
            </div>

            <div class="flex items-start space-x-3">
              <Clock class="w-5 h-5 text-blue-600 mt-1" />
              <div>
                <h3 class="font-medium text-blue-800">Pickup Time</h3>
                <p class="text-blue-700">
                  Saturdays: 9:00 AM - 12:00 PM<br>
                </p>
              </div>
            </div>

            <div class="flex items-start space-x-3">
              <NotebookPen class="w-5 h-5 text-blue-600 mt-1" />
              <div>
                <h3 class="font-medium text-blue-800">Order Number</h3>
                <p class="text-blue-700">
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
            class="bg-blue-600 text-white px-8 py-3 rounded-full font-medium hover:bg-blue-700 transition-colors"
          >
            Continue Shopping
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>