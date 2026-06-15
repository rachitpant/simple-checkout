<script setup lang="ts">
import { rooms, galleryImages } from '~/data/graandline';

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

useHead({
  title: 'Our Menus - Graandline Fine Dining',
  meta: [
    { name: 'description', content: 'Explore our dining menus at Graandline. From the Chef\'s Tasting Menu to private dining and à la carte — every experience is crafted with intention.' },
  ],
});
</script>

<template>
  <!-- Hero Section -->
  <section class="relative h-[60vh] min-h-[400px] flex items-end overflow-hidden transition-all duration-700 ease-out" :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'">
    <img
      src="/images/graandline/explore-rooms-hero.png"
      alt="Luxurious Accommodations"
      class="absolute inset-0 w-full h-full object-cover"
    />
    <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-black/40"></div>
    <div class="relative z-10 w-full text-center pb-12 px-4">
      <h1 class="hero-title text-5xl md:text-6xl lg:text-7xl text-accent-light mb-4 transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 200ms">
        Our Tasting<br />Menus
      </h1>
      <p class="text-accent-light/80 text-lg max-w-2xl mx-auto transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 400ms">
        Explore our chef-curated dining experiences — from seasonal tasting menus to intimate private dining and the iconic Chef's Counter.
      </p>
    </div>
    <img
      src="/images/graandline/hero-line.svg"
      alt=""
      class="absolute bottom-0 left-0 w-full"
    />
  </section>

  <!-- Rooms List Section -->
  <section class="bg-accent py-16 md:py-24">
    <div class="section-animate max-w-7xl mx-auto px-4 md:px-8" :class="sectionClass(0)" data-section="0">
      <div class="space-y-12 md:space-y-16">
        <NuxtLink
          v-for="(room, index) in rooms"
          :key="room.slug"
          :to="`/rooms/${room.slug}`"
          class="section-animate block group"
          :class="sectionClass(10 + index)"
          :data-section="10 + index"
          :style="{ transitionDelay: index * 150 + 'ms' }"
        >
          <div class="relative overflow-hidden h-[400px] md:h-[500px]">
            <!-- Background Image -->
            <img
              :src="room.image"
              :alt="room.name"
              class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <!-- Dark Overlay -->
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20"></div>

            <!-- Content Overlay -->
            <div class="absolute inset-0 flex flex-col justify-end p-6 md:p-10 lg:p-12">
              <!-- Star Rating -->
              <div class="flex gap-1 mb-3">
                <svg v-for="i in 5" :key="i" class="w-4 h-4 text-gold" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
              </div>

              <h2 class="font-display text-3xl md:text-4xl lg:text-5xl uppercase text-accent-light tracking-tight mb-3">
                {{ room.name }}
              </h2>
              <p class="text-accent-light/80 text-base md:text-lg max-w-xl mb-6">
                {{ room.description }}
              </p>

              <!-- Specs Row -->
              <div class="flex flex-wrap gap-4 md:gap-8">
                <!-- Size -->
                <div class="flex items-center gap-2">
                  <img src="/images/graandline/icon-full-size.svg" alt="Size" class="w-5 h-5 opacity-80" />
                  <span class="text-accent-light/80 text-sm">{{ room.size }}</span>
                </div>
                <!-- View -->
                <div class="flex items-center gap-2">
                  <img src="/images/graandline/icon-mountain.svg" alt="View" class="w-5 h-5 opacity-80" />
                  <span class="text-accent-light/80 text-sm">{{ room.view }}</span>
                </div>
                <!-- Bed -->
                <div class="flex items-center gap-2">
                  <img src="/images/graandline/icon-bed.svg" alt="Bed" class="w-5 h-5 opacity-80" />
                  <span class="text-accent-light/80 text-sm">{{ room.bed }}</span>
                </div>
                <!-- Price -->
                <div class="flex items-center gap-2">
                  <img src="/images/graandline/icon-sale.svg" alt="Price" class="w-5 h-5 opacity-80" />
                  <span class="text-accent-light/80 text-sm">{{ room.price }}</span>
                </div>
              </div>
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>
  </section>

  <!-- Gallery Section -->
  <section class="bg-accent py-16 md:py-24">
    <div class="max-w-7xl mx-auto px-4 md:px-8">
      <div class="section-animate text-center mb-12 md:mb-16" :class="sectionClass(1)" data-section="1">
        <h2 class="section-heading text-3xl md:text-4xl lg:text-5xl mb-4">
          Discover The Best<br class="hidden md:block" /> Of Your Stay
        </h2>
        <p class="text-body max-w-2xl mx-auto">
          Awaken your senses to serene beauty. A retreat where every detail reflects harmony and refinement.
        </p>
      </div>

      <!-- Staggered Gallery Grid matching original -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-10">
        <div
          v-for="(item, index) in galleryImages"
          :key="item.title"
          class="section-animate relative group overflow-hidden h-[300px] md:h-[400px]"
          :class="sectionClass(20 + index)"
          :data-section="20 + index"
        >
          <img
            :src="item.image"
            :alt="item.title"
            class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
          <div class="absolute bottom-0 left-0 right-0 p-6">
            <h3 class="font-display text-xl md:text-2xl uppercase text-accent-light tracking-tight">
              {{ item.title }}
            </h3>
          </div>
        </div>
      </div>

      <div class="text-center">
        <NuxtLink to="/order" class="btn-learn-more inline-flex items-center">
          Learn more
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
