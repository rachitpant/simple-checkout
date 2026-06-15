<script setup lang="ts">
import { ref } from 'vue';
import { Star } from 'lucide-vue-next';

useHead({
  title: 'Menu - Dishora',
  meta: [
    { name: 'description', content: 'Explore our menu featuring a wide selection of dishes crafted with the finest ingredients.' },
  ],
});

const tabs = [
  'ALL MENU',
  'FEATURED RECIPES',
  'BREAKFAST',
  'LUNCH',
  'DINNER',
  'DRINKS',
  'DESSERT',
];

const activeTab = ref('ALL MENU');

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal();

interface MenuItem {
  name: string;
  displayPrice: string;
  ratingPrice: string;
  image: string;
  rating: number;
  reviews: number;
}

const menuItems: MenuItem[] = [
  { name: 'Tamarind Margarita', displayPrice: '$11.99', ratingPrice: '$11.99', image: '/images/menu-wrap.avif', rating: 5, reviews: 20 },
  { name: 'Tamarind Margarita', displayPrice: '$11.99', ratingPrice: '$11.99', image: '/images/menu-sushi.avif', rating: 5, reviews: 50 },
  { name: 'Tamarind Margarita', displayPrice: '$11.99', ratingPrice: '$20.00', image: '/images/menu-steak.avif', rating: 5, reviews: 20 },
  { name: 'Tamarind Margarita', displayPrice: '$11.99', ratingPrice: '$12.99', image: '/images/menu-chicken-wrap.avif', rating: 5, reviews: 50 },
  { name: 'Tamarind Margarita', displayPrice: '$11.99', ratingPrice: '$16.00', image: '/images/menu-roast-chicken.avif', rating: 5, reviews: 80 },
  { name: 'Tamarind Margarita', displayPrice: '$11.99', ratingPrice: '$9.99', image: '/images/menu-tacos.avif', rating: 5, reviews: 10 },
  { name: 'Tamarind Margarita', displayPrice: '$11.99', ratingPrice: '$8.99', image: '/images/menu-noodles.avif', rating: 5, reviews: 20 },
  { name: 'Tamarind Margarita', displayPrice: '$11.99', ratingPrice: '$11.99', image: '/images/menu-toast.avif', rating: 5, reviews: 20 },
  { name: 'Tamarind Margarita', displayPrice: '$11.99', ratingPrice: '$20.00', image: '/images/menu-steak-beans.avif', rating: 5, reviews: 20 },
];
</script>

<template>
  <div class="pt-[84px] bg-cream min-h-screen">
    <!-- Hero Section -->
    <div class="bg-primary py-24 md:py-32 text-center transition-all duration-700 ease-out" :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'">
      <h1 class="text-accent text-[80px] md:text-[120px] leading-none font-normal transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 200ms">
        OUR MENU
      </h1>
      <p class="text-[#f8f8f8]/80 text-lg max-w-lg mx-auto mt-6 px-4 transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 400ms">
        This style guide page contains styles and components that are to be used throughout a website.
      </p>
    </div>

    <!-- Tab Filter -->
    <div class="section-animate max-w-6xl mx-auto px-4 mt-12 mb-10" :class="sectionClass(0)" data-section="0">
      <div class="flex flex-wrap justify-center gap-3">
        <button
          v-for="tab in tabs"
          :key="tab"
          @click="activeTab = tab"
          :class="[
            'px-8 py-3 rounded-full text-sm font-normal tracking-wide transition-all duration-200',
            activeTab === tab
              ? 'bg-accent text-[#222]'
              : 'bg-transparent text-[#222] border border-primary hover:bg-primary-50',
          ]"
        >
          {{ tab }}
        </button>
      </div>
    </div>

    <!-- Menu Grid -->
    <div class="section-animate max-w-6xl mx-auto px-4 pb-24" :class="sectionClass(1)" data-section="1">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
        <div
          v-for="(item, index) in menuItems"
          :key="index"
          class="group"
        >
          <!-- Food Image -->
          <div class="aspect-[4/3] overflow-hidden mb-4">
            <img
              :src="item.image"
              :alt="item.name"
              class="w-full h-full object-cover"
            />
          </div>

          <!-- Name and Display Price Row -->
          <div class="flex items-center justify-between mb-2">
            <h3 class="text-base uppercase tracking-wide text-primary">
              {{ item.name }}
            </h3>
            <span class="text-base text-primary font-normal whitespace-nowrap ml-4">
              {{ item.displayPrice }}
            </span>
          </div>

          <!-- Star Rating + Rating Price + Reviews Row -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="flex items-center gap-0.5">
                <Star
                  v-for="star in 5"
                  :key="star"
                  class="w-3.5 h-3.5 fill-yellow-400 text-yellow-400"
                />
              </div>
              <span class="text-sm text-primary">{{ item.ratingPrice }}<span class="text-primary-300">/5</span></span>
            </div>
            <span class="text-sm text-primary-300">({{ item.reviews }} Review)</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
