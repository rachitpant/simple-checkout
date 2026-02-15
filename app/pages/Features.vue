<script setup lang="ts">
import { Leaf, Flame, Sprout, Heart } from 'lucide-vue-next'
import { collections } from '~/data/oakayu'

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

useHead({
  title: 'How We Cook — Grove',
  meta: [
    { name: 'description', content: 'How Grove cooks — local sourcing, seasonal menus, and a wood-fire kitchen in SE Portland.' },
  ],
})

const features = [
  {
    icon: Leaf,
    title: 'Local Sourcing',
    items: [
      'Sauvie Island and Gathering Together farms',
      'Foragers we\'ve worked with for years',
      'We know where everything comes from',
    ],
  },
  {
    icon: Sprout,
    title: 'Seasonal Menu',
    items: [
      'Menu changes weekly with availability',
      'No frozen, no out-of-season imports',
      'If it\'s not right, we don\'t serve it',
    ],
  },
  {
    icon: Flame,
    title: 'Wood-Fire Kitchen',
    items: [
      'Custom hearth installed in 2023',
      'Everything that can be cooked over wood, is',
      'Stocks, sauces, and ferments made in-house',
    ],
  },
]
</script>

<template>
  <div class="pt-[72px]">
    <!-- Hero Section -->
    <div
      class="section-padding px-4 md:px-16 bg-white transition-all duration-700 ease-out"
      :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
    >
      <div class="max-w-7xl mx-auto">
        <div class="max-w-2xl">
          <h1
            class="text-4xl md:text-6xl font-normal tracking-tight leading-[1.05] mb-6 transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
            style="transition-delay: 200ms"
          >
            How We Cook
          </h1>
          <p
            class="text-lg text-gray-500 transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
            style="transition-delay: 400ms"
          >
            We source locally, cook seasonally, and make everything from scratch.
            Here's what that actually means in practice.
          </p>
        </div>
      </div>
    </div>

    <!-- Features Grid -->
    <div class="section-padding px-4 md:px-16 bg-accent">
      <div class="max-w-7xl mx-auto">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div
            v-for="(feature, i) in features"
            :key="i"
            class="section-animate bg-white p-8 md:p-10 rounded-2xl"
            :class="sectionClass(10 + i)"
            :data-section="10 + i"
            :style="{ transitionDelay: `${i * 150}ms` }"
          >
            <component :is="feature.icon" class="w-10 h-10 text-primary-700 mb-6" />
            <h3 class="text-2xl font-normal tracking-tight mb-6">{{ feature.title }}</h3>
            <ul class="space-y-4">
              <li
                v-for="(item, j) in feature.items"
                :key="j"
                class="flex items-start text-gray-600"
              >
                <span class="w-1.5 h-1.5 bg-primary-700 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Collections Preview -->
    <div class="section-padding px-4 md:px-16 bg-white">
      <div class="max-w-7xl mx-auto">
        <h2
          class="section-animate text-3xl md:text-[40px] font-normal tracking-tight leading-tight mb-12"
          :class="sectionClass(0)"
          data-section="0"
        >
          The Menu
        </h2>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-12">
          <div
            v-for="(collection, i) in collections"
            :key="i"
            class="section-animate flex flex-col items-center"
            :class="sectionClass(20 + i)"
            :data-section="20 + i"
            :style="{ transitionDelay: `${i * 100}ms` }"
          >
            <div class="w-full aspect-square flex items-center justify-center mb-4 bg-accent rounded-2xl">
              <img
                :src="collection.image"
                :alt="collection.name"
                class="max-w-[70%] max-h-[70%] object-contain"
              />
            </div>
            <h6 class="text-base font-normal tracking-tight text-center">{{ collection.name }}</h6>
          </div>
        </div>
      </div>
    </div>

    <!-- Quality Promise -->
    <div
      class="section-animate section-padding px-4 md:px-16 bg-accent"
      :class="sectionClass(1, 'scale-95')"
      data-section="1"
    >
      <div class="max-w-7xl mx-auto">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 class="text-3xl md:text-[40px] font-normal tracking-tight leading-tight mb-6">
              No Shortcuts,<br>No Exceptions
            </h2>
            <p class="text-gray-600 mb-6 leading-relaxed">
              We make our own stocks, ferments, and sauces from scratch — not because it's a trend, but because it produces better food. Sourced ingredients, house-made preparations, wood-fire cooking.
            </p>
            <p class="text-gray-600 leading-relaxed">
              The menu is short because we only cook what's excellent that week. When something isn't right, we pull it. Quality over consistency.
            </p>
          </div>
          <div class="bg-white rounded-2xl h-80 flex items-center justify-center">
            <Heart class="w-16 h-16 text-primary-200" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
