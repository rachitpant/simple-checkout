<script setup lang="ts">
import { Leaf, Heart, Zap, Droplets, Sun, Shield, ArrowRight } from 'lucide-vue-next';
import { naturalFeatures, marqueeItems, shopCtaSection } from '~/data/jucier';

useHead({
  title: 'Features - Jucier',
  meta: [
    { name: 'description', content: 'Discover what makes Jucier juices special. 100% natural, vegan certified, zero additives.' },
  ],
});

const detailedFeatures = [
  {
    icon: Leaf,
    title: '100% Natural Ingredients',
    description: 'Every can is filled with real fruit juice. No concentrates, no artificial colors, no hidden chemicals. Just pure, natural goodness.',
    bg: 'bg-lime',
  },
  {
    icon: Heart,
    title: 'Vegan Certified',
    description: 'Our entire range is officially vegan certified. We use no animal-derived ingredients at any stage of production.',
    bg: 'bg-pink',
  },
  {
    icon: Droplets,
    title: 'Lightly Carbonated',
    description: 'A gentle fizz that lifts the flavor without overwhelming the natural fruit taste. Refreshing and light.',
    bg: 'bg-sky',
  },
  {
    icon: Sun,
    title: 'Zero Added Sugar',
    description: 'We rely on the natural sweetness of real fruits. No sugar, no artificial sweeteners, no compromises.',
    bg: 'bg-lemon',
  },
  {
    icon: Shield,
    title: 'No Preservatives',
    description: 'Our cold-pressed process and sealed cans keep juices fresh without any preservatives or additives.',
    bg: 'bg-lavender',
  },
  {
    icon: Zap,
    title: 'Low Calorie',
    description: 'All the flavor with a fraction of the calories. A guilt-free refreshment for every occasion.',
    bg: 'bg-peach',
  },
];

const stats = [
  { value: '100%', label: 'Natural Ingredients' },
  { value: '0', label: 'Artificial Additives' },
  { value: '12+', label: 'Fruit Flavors' },
  { value: '50K+', label: 'Happy Customers' },
];

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()
</script>

<template>
  <div>
    <!-- Hero Section -->
    <section class="pt-24 pb-16 bg-primary-700 transition-all duration-700 ease-out" :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-4xl md:text-6xl lg:text-7xl font-heading text-white mb-6 leading-tight transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 200ms">
          What Makes Jucier<br/>Different
        </h1>
        <p class="text-xl text-white/80 max-w-2xl mx-auto mb-8 transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 400ms">
          We're committed to bringing you the freshest, most natural juice experience. No shortcuts, no compromises.
        </p>
        <NuxtLink to="/order" class="bg-white text-primary-700 px-8 py-4 rounded-full font-heading-medium text-lg hover:bg-cream transition-all inline-flex items-center gap-2 duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 600ms">
          Shop Now
          <ArrowRight class="w-5 h-5" />
        </NuxtLink>
      </div>
    </section>

    <!-- Stats -->
    <section class="py-12 bg-black section-animate" :class="sectionClass(0)" data-section="0">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div v-for="(stat, index) in stats" :key="stat.label" class="text-center section-animate" :class="sectionClass(20 + index)" :data-section="20 + index" :style="{ transitionDelay: `${index * 100}ms` }">
            <p class="text-4xl md:text-5xl font-heading text-primary-500 mb-2">{{ stat.value }}</p>
            <p class="text-sm text-gray-400">{{ stat.label }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Detailed Features Grid -->
    <section class="section-padding bg-cream section-animate" :class="sectionClass(1)" data-section="1">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <h2 class="text-3xl md:text-5xl font-heading text-black mb-4">Pure goodness in every can</h2>
          <p class="text-gray-600 text-lg max-w-2xl mx-auto">
            Every detail matters when it comes to crafting the perfect juice. Here's what goes into every Jucier can.
          </p>
        </div>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div
            v-for="(feature, index) in detailedFeatures"
            :key="feature.title"
            class="bg-white rounded-2xl p-8 shadow-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 section-animate"
            :class="sectionClass(10 + index)"
            :data-section="10 + index"
            :style="{ transitionDelay: `${index * 150}ms` }"
          >
            <div :class="feature.bg" class="w-16 h-16 rounded-full flex items-center justify-center mb-6">
              <component :is="feature.icon" class="w-8 h-8 text-black" />
            </div>
            <h3 class="font-heading text-xl text-black mb-3">{{ feature.title }}</h3>
            <p class="text-gray-600 text-sm leading-relaxed">{{ feature.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Marquee -->
    <section class="bg-primary-700 py-4 overflow-hidden section-animate" :class="sectionClass(2)" data-section="2">
      <div class="marquee-track whitespace-nowrap">
        <template v-for="i in 4" :key="i">
          <span
            v-for="item in marqueeItems"
            :key="item + i"
            class="inline-flex items-center gap-4 mx-6 text-white font-heading-medium text-lg"
          >
            {{ item }}
            <span class="w-2 h-2 bg-lemon rounded-full"></span>
          </span>
        </template>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="relative py-20 bg-black overflow-hidden section-animate" :class="sectionClass(3)" data-section="3">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 class="text-3xl md:text-5xl font-heading text-white mb-6 leading-tight">
              {{ shopCtaSection.title }}
            </h2>
            <div class="space-y-3 mb-8">
              <div
                v-for="feature in shopCtaSection.features"
                :key="feature"
                class="flex items-center gap-3"
              >
                <div class="w-6 h-6 bg-lime rounded-full flex items-center justify-center">
                  <span class="text-xs text-black font-bold">✓</span>
                </div>
                <span class="text-white/80">{{ feature }}</span>
              </div>
            </div>
            <NuxtLink to="/order" class="btn-outline border-white text-white hover:bg-white hover:text-black inline-flex items-center gap-2">
              {{ shopCtaSection.cta }}
              <ArrowRight class="w-5 h-5" />
            </NuxtLink>
          </div>
          <div class="flex justify-center gap-4">
            <div class="w-48 h-64 bg-lime rounded-2xl flex items-center justify-center rotate-[-5deg]">
              <span class="font-heading text-xl text-black/40">Orange</span>
            </div>
            <div class="w-48 h-64 bg-lemon rounded-2xl flex items-center justify-center rotate-[5deg]">
              <span class="font-heading text-xl text-black/40">Peach</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
