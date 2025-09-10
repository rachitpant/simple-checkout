<script setup lang="ts">

useHead({
  title: 'Order Farm-Fresh Milk — Dandy Breeze Creamery',
  meta: [
    {
      name: 'description',
      content:
        'Order white or chocolate whole milk from pasture-raised Jersey cows. Pickup fresh from our family farm in Sheridan, Indiana.',
    },
    { property: 'og:site_name', content: 'Dandy Breeze Creamery' },
    { property: 'og:title', content: 'Order Farm-Fresh Milk — Dandy Breeze Creamery' },
    { property: 'og:description', content: 'Shop Dandy Breeze Creamery milk online and pick up fresh at our farm. Pasture-raised Jersey cows, bottled with care.' },
    { property: 'og:url', content: 'https://www.dandybreezedairy.com/order' },
    { property: 'og:type', content: 'product.group' },
    { property: 'og:image', content: 'https://www.dandybreezedairy.com/hero.jpeg' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'Order Farm-Fresh Milk — Dandy Breeze Creamery' },
    { name: 'twitter:description', content: 'Place your milk order online and enjoy farm-fresh dairy from our pasture-raised Jersey cows.' },
    { name: 'twitter:image', content: 'https://www.dandybreezedairy.com/hero.jpeg' },
  ],
  link: [{ rel: 'canonical', href: 'https://www.dandybreezedairy.com/order' }],
})

import { ShoppingCart, Plus, Minus, Loader, Check, AlertCircle, Clock } from 'lucide-vue-next';
import { useInventoryStore } from '~/stores/inventoryStore';
import type { Product } from '~~/types';
import { ref, computed } from 'vue';

const inventoryStore = useInventoryStore();
const cart = useCartStore();
// Fetch inventory data
await useAsyncData('inventory', () => inventoryStore.fetchInventory());
const { data: activeWeek, error: weekError } = await useAsyncData('activeWeek', () => $fetch('/api/weeks/active'));
// Check if store is open
const isStoreOpen = computed(() => {
  if (!activeWeek.value) return false;

  const now = new Date();
  const startDate = new Date(activeWeek.value.startDate );
  const endDate = new Date(activeWeek.value.endDate);

  return now >= startDate && now <= endDate;
});

await cart.updateCartFromInventory();

// Get visible items (assuming you have this getter in your store)
const products = computed(() => inventoryStore.getVisibleItems);

const quantities = ref<{ [key: number]: number }>({});
const addingToCart = ref<{ [key: number]: boolean }>({});
const addedToCart = ref<{ [key: number]: boolean }>({});
const addToCartError = ref<{ [key: number]: string }>({});

const addToCart = async (product: Product, quantity: number) => {
  if (addingToCart.value[product.id]) return;

  addingToCart.value[product.id] = true;
  addedToCart.value[product.id] = false;
  addToCartError.value[product.id] = '';

  try {
    // Fetch latest inventory
   await cart.addItem(product, quantity);

    // Show success feedback
    addedToCart.value[product.id] = true;
    setTimeout(() => {
      addedToCart.value[product.id] = false;
      quantities.value[product.id] = 1;
    }, 2000);

  } catch (error) {
    console.error('Error adding to cart:', error);
    if (error instanceof Error) {
      addToCartError.value[product.id] = error.message;
    } else {
      addToCartError.value[product.id] = 'An error occurred while adding to cart';
    }

    // Clear error after 5 seconds
    setTimeout(() => {
      addToCartError.value[product.id] = '';
    }, 5000);
  } finally {
    addingToCart.value[product.id] = false;
  }
};

const incrementQuantity = (productId: number) => {
  const product = products.value.find(p => p.id === productId);
  if (!product) return;

  const currentQuantity = quantities.value[productId] || 0;
  const maxAllowed = Math.min(product.available_quantity, 10) - cart.getQuantityInCart(productId);

  if (currentQuantity < maxAllowed) {
    quantities.value[productId] = (quantities.value[productId] || 1) + 1;
  }
};

const decrementQuantity = (productId: number) => {
  if (quantities.value[productId] && quantities.value[productId] > 1) {
    quantities.value[productId]--;
  }
};

const getQuantity = (productId: number) => {
  return quantities.value[productId] || 1;
};
</script>

<template>
  <div class="pt-40 pb-20">
    <div class="max-w-7xl mx-auto px-4">
      <div class="text-center mb-16">
        <h1 class="text-5xl font-bold mb-6">Fresh From Our Farm</h1>
        <p class="text-xl text-gray-600 max-w-2xl mx-auto">
          Place your order by Thursday for Saturday pickup. All orders must be picked up at our farm in Sheridan, Indiana.
        </p>
      </div>


      <div v-if="weekError || !isStoreOpen" class="w-full mb-12">
        <img
          src="/not taking orders.png"
          width="100%"
          alt="Store Closed"
          class="w-full rounded-lg shadow-lg"
        />
      </div>

      <div v-if="weekError || !isStoreOpen" class="bg-red-50 border-l-4 border-red-600 p-6 rounded-lg mb-12">
        <div class="flex">
          <Clock class="w-6 h-6 text-red-600 mt-1" />
          <div class="ml-3">
            <h3 class="text-lg font-medium text-red-800">Store Currently Closed</h3>
            <div class="mt-2 text-red-700">
              <p v-if="weekError || !isStoreOpen">The current ordering period has ended. Please check back for the next ordering window.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Subscription Alert -->
      <div v-if="isStoreOpen" class="bg-blue-50 border-l-4 border-blue-600 p-6 rounded-lg mb-12">
        <div class="flex">
          <div class="ml-3">
            <h3 class="text-lg font-medium text-blue-800">New !!! Never Miss Your Weekly Milk!</h3>
            <div class="mt-2 text-blue-700">
              <p>Subscribe to our weekly pickup service and guarantee your milk availability. Save time and money with our subscription program.</p>
              <NuxtLink
                to="/subscription"
                class="mt-3 bg-blue-600 text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-blue-700 transition-colors inline-flex items-center"
              >
                Learn More About Subscriptions
                <span class="ml-2">→</span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>

      <div v-if="isStoreOpen" class="grid md:grid-cols-3 gap-8">
        <div v-for="product in products" :key="product.id" class="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div class="relative">
            <img :src="product.image" :alt="product.name" class="w-full h-64 object-cover">
            <div v-if="product.available_quantity == 0" class="absolute top-4 right-4 bg-red-500 text-white px-4 py-1 rounded-full text-sm font-medium">
              Sold Out
            </div>
            <div v-else-if="!product.available" class="absolute top-4 right-4 bg-red-500 text-white px-4 py-1 rounded-full text-sm font-medium">
              Not available this week.
            </div>
          </div>
          <div class="p-6">
            <h3 class="text-xl font-bold mb-2">{{ product.name }}</h3>
            <p class="text-gray-600 mb-4">Size: {{ product.size }}</p>
            <div class="flex items-center justify-between mb-4">
              <span class="text-2xl font-bold">${{ product.price.toFixed(2) }}</span>
              <div class="flex items-center gap-2">
                <button
                  @click="decrementQuantity(product.id)"
                  :disabled="getQuantity(product.id) <= 1 || product.available_quantity === 0 || !product.available"
                  class="w-8 h-8 rounded-full flex items-center justify-center border transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:border-blue-600 hover:text-blue-600"
                >
                  <Minus class="w-4 h-4" />
                </button>
                <span class="w-8 text-center">{{ getQuantity(product.id) }}</span>
                <button
                  @click="incrementQuantity(product.id)"
                  :disabled="getQuantity(product.id) >= product.available_quantity || product.available_quantity === 0 || !product.available"
                  class="w-8 h-8 rounded-full flex items-center justify-center border transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:border-blue-600 hover:text-blue-600"
                >
                  <Plus class="w-4 h-4" />
                </button>
              </div>
            </div>
            <button
              :disabled="product.available_quantity === 0 || !product.available || addingToCart[product.id]"
              @click="addToCart(product, getQuantity(product.id))"
              :class="[
                'w-full flex items-center justify-center gap-2 px-4 py-2 rounded-full text-white font-medium transition-all duration-300',
                product.available_quantity === 0 || !product.available || addingToCart[product.id] ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:scale-95'
              ]"
            >
              <template v-if="addingToCart[product.id]">
                <Loader class="w-5 h-5 animate-spin" />
                Adding...
              </template>
              <template v-else-if="addedToCart[product.id]">
                <Check class="w-5 h-5" />
                Added to Cart
              </template>
              <template v-else>
                <ShoppingCart class="w-5 h-5" />
                Add to Cart
              </template>
            </button>
            <div v-if="addToCartError[product.id]" class="mt-2 text-red-600 text-sm flex items-center">
              <AlertCircle class="w-4 h-4 mr-1" />
              {{ addToCartError[product.id] }}
            </div>
          </div>
        </div>
      </div>

      <div class="mt-16 bg-blue-50 rounded-3xl p-8">
        <h2 class="text-2xl font-bold mb-4">Ordering Information</h2>
        <ul class="space-y-4 text-gray-700">
          <li class="flex items-center">
            <span class="w-4 h-4 bg-blue-600 rounded-full mr-3"></span>
            Orders must be placed by Thursday for Saturday pickup
          </li>
          <li class="flex items-center">
            <span class="w-4 h-4 bg-blue-600 rounded-full mr-3"></span>
            Pickup location: 2317 North 1100 East, Sheridan, IN 46069
          </li>
          <li class="flex items-center">
            <span class="w-4 h-4 bg-blue-600 rounded-full mr-3"></span>
            Pickup hours: Saturday 9:00 AM - 1:00 PM
          </li>
          <li class="flex items-center">
            <span class="w-4 h-4 bg-blue-600 rounded-full mr-3"></span>
            Questions? Call us at 317-508-4978
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>