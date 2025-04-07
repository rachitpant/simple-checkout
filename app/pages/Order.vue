<script setup lang="ts">
import { ShoppingCart } from 'lucide-vue-next';

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  size: string;
  soldOut: boolean;
}

const products: Product[] = [
  {
    id: 1,
    name: "White Whole Milk",
    price: 1.75,
    image: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1601650013810-ZDDF4QCE80MEZH7I9F8X/12oz-white.png",
    size: "12oz",
    soldOut: true
  },
  {
    id: 2,
    name: "White Whole Milk",
    price: 4.25,
    image: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1601650005110-LT91OHE5603HSGU26WLZ/half-gallon-white.png",
    size: "1/2 Gallon",
    soldOut: false
  },
  {
    id: 3,
    name: "Chocolate Whole Milk",
    price: 2.00,
    image: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1599349090181-RTAVLTY8PMBVN95X8GKG/12oz-chocolate.png",
    size: "12oz",
    soldOut: true
  },
  {
    id: 4,
    name: "Chocolate Whole Milk",
    price: 5.00,
    image: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1604181715595-RI6XYI8CHGWTUQ2VV6GF/half-gallon-chocolate.png",
    size: "1/2 Gallon",
    soldOut: true
  },
  {
    id: 5,
    name: "Box of 12 - Chocolate Whole Milk",
    price: 21.00,
    image: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1599349090181-RTAVLTY8PMBVN95X8GKG/12oz-chocolate.png",
    size: "12oz",
    soldOut: true
  },
  {
    id: 6,
    name: "Box of 12 - White Whole Milk",
    price: 19.00,
    image: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598113803907-UX3QUMBD6JGO6ZP4O2OB/12oz-whitemilk-box.png",
    size: "12oz",
    soldOut: true
  }
];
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
          <div class="flex-shrink-0">
            <AlertTriangle class="h-6 w-6 text-blue-600" />
          </div>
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
            <div v-if="product.soldOut" class="absolute top-4 right-4 bg-red-500 text-white px-4 py-1 rounded-full text-sm font-medium">
              Sold Out
            </div>
          </div>
          <div class="p-6">
            <h3 class="text-xl font-bold mb-2">{{ product.name }}</h3>
            <p class="text-gray-600 mb-4">Size: {{ product.size }}</p>
            <div class="flex items-center justify-between">
              <span class="text-2xl font-bold">${{ product.price.toFixed(2) }}</span>
              <button
                :disabled="product.soldOut"
                :class="[
                  'flex items-center gap-2 px-4 py-2 rounded-full text-white font-medium transition-all',
                  product.soldOut ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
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