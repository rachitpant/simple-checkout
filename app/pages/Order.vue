<script setup lang="ts">
import { ShoppingCart } from 'lucide-vue-next';
import { useInventoryStore } from '~/stores/inventoryStore';
import type { Product } from '~~/types';

const inventoryStore = useInventoryStore();

// Fetch inventory data
await useAsyncData('inventory', () => inventoryStore.fetchInventory());

// Get visible items (assuming you have this getter in your store)
const products = computed(() => inventoryStore.getVisibleItems);

const addToCart = async (product: Product) => {
  try {
    await inventoryStore.updateItem(product.id, {
      available_quantity: product.available_quantity - 1
    });
    // You might want to add logic here to actually add the item to the cart
  } catch (error) {
    console.error('Error adding to cart:', error);
  }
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

      <!-- Subscription Alert -->
      <div class="bg-blue-50 border-l-4 border-blue-600 p-6 rounded-lg mb-12">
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

      <div class="grid md:grid-cols-3 gap-8">
        <div v-for="product in products" :key="product.id" class="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div class="relative">
            <img :src="product.image" :alt="product.name" class="w-full h-64 object-cover">
            <div v-if="product.available_quantity == 0" class="absolute top-4 right-4 bg-red-500 text-white px-4 py-1 rounded-full text-sm font-medium">
              Sold Out
            </div>
          </div>
          <div class="p-6">
            <h3 class="text-xl font-bold mb-2">{{ product.name }}</h3>
            <p class="text-gray-600 mb-4">Size: {{ product.size }}</p>
            <div class="flex items-center justify-between">
              <span class="text-2xl font-bold">${{ product.price.toFixed(2) }}</span>
              <button
                :disabled="product.available_quantity == 0"
                @click="addToCart(product)"
                :class="[
                  'flex items-center gap-2 px-4 py-2 rounded-full text-white font-medium transition-all',
                  product.available_quantity == 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                ]"
              >
                <ShoppingCart class="w-5 h-5" />
                Add to Cart
              </button>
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