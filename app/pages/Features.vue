<script setup lang="ts">
useHead({
  title: 'Our Creations — Bakzy',
  meta: [
    { name: 'description', content: 'Explore our gallery of freshly baked goods, from artisan loaves to celebration cakes.' }
  ]
})

const features = [
  { icon: '🌾', title: 'Quality Ingredients', description: 'We source only the finest flour, butter, and seasonal produce — because great baking starts with great ingredients.' },
  { icon: '🎂', title: 'Custom Orders', description: 'Celebration cakes, custom loaves, and special dietary needs — we craft every order with the same care and attention.' },
  { icon: '🥦', title: 'Wholesome Choices', description: 'From hearty breads to light treats, our wholesome options bring you flavor without compromise.' },
]

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

const galleryItems = [
  { src: '/images/bakzy/hero-1.webp', alt: 'Freshly baked goods' },
  { src: '/images/bakzy/hero-2.webp', alt: 'Bakery items' },
  { src: '/images/bakzy/hero-3.webp', alt: 'Pastries' },
  { src: '/images/bakzy/hero-4.webp', alt: 'Coffee and treats' },
  { src: '/images/bakzy/hero-float-1.webp', alt: 'Croissant' },
  { src: '/images/bakzy/hero-float-2.webp', alt: 'Pastry' },
  { src: '/images/bakzy/hero-float-3.webp', alt: 'Cream puff' },
  { src: '/images/bakzy/hero-1.webp', alt: 'Bread' },
  { src: '/images/bakzy/hero-2.webp', alt: 'Bakery' },
]
</script>

<template>
  <div class="bg-accent">
    <!-- Page Header -->
    <section
      class="bg-accent transition-all duration-700 ease-out"
      :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
    >
      <div class="max-w-6xl mx-auto px-10 pt-16 pb-8">
        <p
          class="text-sm mb-4 transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
          style="color: #ba652d; transition-delay: 100ms;"
        >Our Creations</p>
        <h1
          class="font-medium transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
          style="font-family: 'Manrope', sans-serif; color: #8a4d26; font-size: clamp(2.5rem, 5vw, 4rem); transition-delay: 250ms;"
        >
          Our Creations
        </h1>
      </div>
      <div class="border-b border-dashed border-accent-dark" />
    </section>

    <!-- Gallery Grid -->
    <section class="section-animate py-20 bg-accent" :class="sectionClass(0)" data-section="0">
      <div class="max-w-6xl mx-auto px-10">
        <div class="grid grid-cols-3 gap-4">
          <img
            v-for="(item, idx) in galleryItems"
            :key="idx"
            :src="item.src"
            :alt="item.alt"
            class="w-full object-cover rounded-sm"
            style="aspect-ratio: 1/1;"
          >
        </div>
      </div>
    </section>

    <!-- Why Bakzy -->
    <section class="section-animate py-20 bg-primary" :class="sectionClass(1)" data-section="1">
      <div class="max-w-6xl mx-auto px-10">
        <p class="text-sm mb-4" style="color: #dbb6b4;">Why Bakzy</p>
        <h2
          class="text-4xl font-medium text-white mb-12"
          style="font-family: 'Manrope', sans-serif;"
        >
          Baked With Purpose
        </h2>
        <div class="grid md:grid-cols-3 gap-8">
          <div
            v-for="feature in features"
            :key="feature.title"
            class="p-6 rounded-lg"
            style="background: rgba(255,255,255,0.08);"
          >
            <p class="text-2xl mb-4">{{ feature.icon }}</p>
            <h3
              class="text-xl font-medium text-white mb-3"
              style="font-family: 'Manrope', sans-serif;"
            >
              {{ feature.title }}
            </h3>
            <p class="text-sm leading-relaxed" style="color: #dbb6b4;">
              {{ feature.description }}
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
