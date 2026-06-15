<script setup lang="ts">
import {
  brandName,
  products,
} from '~/data/forkly'

useHead({
  title: `Our Menu - ${brandName}`,
  meta: [
    { name: 'description', content: 'Explore the Forkly menu — fresh, low-carb meals from soups and salads to mains, desserts, and drinks.' },
  ],
})

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

const tabs = ['All Foods', 'Sides', 'Main', 'Desserts', 'Set Menu', 'Snack', 'Drinks']
const activeTab = ref(tabs[0])
</script>

<template>
  <!-- 1. Hero Section -->
  <section
    class="bg-cream pt-40 pb-20 relative overflow-hidden transition-all duration-700 ease-out"
    :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
  >
    <div class="max-w-7xl mx-auto px-6">
      <div class="grid md:grid-cols-2 gap-12 items-center">
        <!-- Left Column -->
        <div class="relative">
          <!-- Decorative dot grid -->
          <div class="absolute -left-8 top-0 grid grid-cols-10 gap-2 opacity-30 pointer-events-none">
            <span
              v-for="n in 100"
              :key="n"
              class="w-1.5 h-1.5 rounded-full bg-primary"
            />
          </div>

          <div class="relative z-10">
            <h1
              class="text-[72px] font-semibold leading-[1] mb-6 transition-all duration-700 ease-out"
              :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
              style="transition-delay: 200ms"
            >
              <span class="text-primary italic">Our</span>
              <br />
              <span class="text-dark font-bold">menu</span>
            </h1>
            <h2
              class="text-primary text-sm font-semibold uppercase tracking-wide max-w-sm transition-all duration-700 ease-out"
              :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
              style="transition-delay: 400ms"
            >
              STAY FIT<span class="text-primary">_</span> EAT HEALTHY AND OUR LOW-CARBS PRODUCTS
            </h2>
          </div>
        </div>

        <!-- Right Column: Hero image with play button -->
        <div
          class="relative transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'"
          style="transition-delay: 300ms"
        >
          <div class="relative rounded-2xl border-2 border-primary overflow-hidden">
            <img
              src="/images/forkly/hero-2.png"
              alt="Forkly menu hero"
              class="w-full rounded-2xl object-cover aspect-[4/3]"
            />
            <!-- Play Button Overlay -->
            <button class="absolute inset-0 flex items-center justify-center">
              <div class="w-16 h-16 bg-cream/90 rounded-full flex items-center justify-center shadow-lg hover:bg-cream transition-colors">
                <img src="/images/forkly/play.svg" alt="Play video" class="w-6 h-6 ml-1" />
              </div>
            </button>
          </div>
          <!-- Border Shape Decoration -->
          <img
            src="/images/forkly/border-shape.png"
            alt=""
            class="absolute -bottom-4 -right-4 w-24 h-24 pointer-events-none"
          />
        </div>
      </div>

      <!-- Decorative shape -->
      <div class="flex items-center gap-4 mt-8">
        <img src="/images/forkly/shape-2.svg" alt="" class="w-10 h-10 pointer-events-none" />
      </div>
    </div>
  </section>

  <!-- 2. Products Tab Section -->
  <section class="section-animate bg-primary py-24 relative overflow-hidden" :class="sectionClass(0)" data-section="0">
    <div class="max-w-7xl mx-auto px-6">
      <!-- Tab Buttons -->
      <div class="flex flex-wrap gap-3 mb-16 justify-center">
        <button
          v-for="tab in tabs"
          :key="tab"
          class="px-6 py-2.5 rounded-full font-semibold text-sm uppercase tracking-tight transition-all duration-300 cursor-pointer"
          :class="[
            activeTab === tab
              ? 'bg-cream text-dark'
              : 'bg-transparent text-cream border border-cream hover:bg-cream/10',
          ]"
          @click="activeTab = tab"
        >
          {{ tab }}
        </button>
      </div>

      <!-- Product Grid -->
      <ul class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <li
          v-for="product in products"
          :key="product.name"
        >
          <div class="group">
            <NuxtLink to="/order" class="block relative overflow-hidden rounded-2xl mb-4">
              <img
                :src="product.image"
                :alt="product.name"
                class="w-full aspect-square object-cover rounded-2xl group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute inset-0 bg-dark/0 group-hover:bg-dark/40 transition-colors duration-300 flex items-center justify-center rounded-2xl">
                <span class="text-cream font-semibold text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">View</span>
              </div>
            </NuxtLink>
            <div class="flex items-center justify-between">
              <NuxtLink to="/order" class="text-cream font-semibold text-lg hover:text-cream/80 transition-colors">
                {{ product.name }}
              </NuxtLink>
              <span class="text-cream/80 text-sm">{{ product.price }}</span>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </section>

  <!-- 3. Soups & Sides Section -->
  <section class="section-animate bg-cream py-24" :class="sectionClass(1)" data-section="1">
    <div class="max-w-7xl mx-auto px-6">
      <h2 class="text-[72px] font-semibold uppercase leading-[1] text-dark mb-16">
        SOUPS & SIDES
      </h2>

      <!-- Product Grid -->
      <ul class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <li
          v-for="product in products"
          :key="'sides-' + product.name"
        >
          <div class="group">
            <NuxtLink to="/order" class="block relative overflow-hidden rounded-2xl mb-4">
              <img
                :src="product.image"
                :alt="product.name"
                class="w-full aspect-square object-cover rounded-2xl group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute inset-0 bg-dark/0 group-hover:bg-dark/40 transition-colors duration-300 flex items-center justify-center rounded-2xl">
                <span class="text-cream font-semibold text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">View</span>
              </div>
            </NuxtLink>
            <div class="flex items-center justify-between">
              <NuxtLink to="/order" class="text-dark font-semibold text-lg hover:text-primary transition-colors">
                {{ product.name }}
              </NuxtLink>
              <span class="text-dark/60 text-sm">{{ product.price }}</span>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </section>

  <!-- 4. Newsletter Section -->
  <section class="section-animate bg-cream py-24" :class="sectionClass(2, 'scale-95')" data-section="2">
    <div class="max-w-7xl mx-auto px-6">
      <div class="flex flex-col md:flex-row items-center gap-12">
        <!-- Left Image -->
        <div class="flex-shrink-0 -rotate-3">
          <img
            src="/images/forkly/cta-1.png"
            alt="food"
            class="w-64 rounded-2xl object-cover"
          />
        </div>

        <!-- Center Content -->
        <div class="flex-1 text-center">
          <h2 class="text-[48px] font-bold uppercase text-dark leading-tight mb-6">
            SUBSCRIBE TO OUR NEWSLETTER
          </h2>
          <p class="text-dark/60 leading-relaxed max-w-xl mx-auto mb-8">
            Welcome to Forkly -- where flavor meets healthy living. We serve fresh, low-carb meals designed for every lifestyle, from comforting soups and crisp salads to wood-oven pizzas and party favorites.
          </p>
          <form class="flex max-w-md mx-auto" @submit.prevent>
            <input
              type="email"
              placeholder="Enter Your Email"
              class="flex-1 px-5 py-3.5 border border-dark/10 rounded-l-lg bg-cream focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
            />
            <button
              type="submit"
              class="bg-primary text-cream px-6 py-3.5 rounded-r-lg font-semibold text-sm uppercase tracking-tight hover:bg-primary-dark transition-colors whitespace-nowrap"
            >
              See All Food
            </button>
          </form>
        </div>

        <!-- Right Image -->
        <div class="flex-shrink-0 rotate-3">
          <img
            src="/images/forkly/cta-2.png"
            alt="food"
            class="w-64 rounded-2xl object-cover"
          />
        </div>
      </div>
    </div>
  </section>
</template>
