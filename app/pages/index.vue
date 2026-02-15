<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import {
  brandName,
  description,
  heroImage,
  featuredProducts,
  aboutCards,
  craftedImage,
} from '~/data/oakayu'

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

useHead({
  title: `${brandName} — Where Food Becomes Art`,
  meta: [
    { name: 'description', content: description },
  ],
})

const pillars = [
  {
    number: '01',
    title: 'Authenticity',
    body: 'Our chefs take pride in dishes that take you down the memory lane. We remain honest to the basic essence of every recipe, yet create an innovative meal that makes you fall in love over and over again.',
  },
  {
    number: '02',
    title: 'People Matter',
    body: 'Our utmost importance is given to our customers as well as our employees. We endeavor to provide an outstanding experience and make everyone who walks through our doors feel truly special.',
  },
  {
    number: '03',
    title: 'Ingredients',
    body: 'We source the finest ingredients from the most reputable vendors — and sometimes directly from the region of the globe where they are most typically found. Our chefs are very particular about getting it right.',
  },
]
</script>

<template>
  <!-- Hero Section -->
  <section
    class="relative min-h-screen flex items-end bg-accent transition-all duration-700 ease-out"
    :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
  >
    <div class="absolute inset-0">
      <img
        :src="heroImage"
        alt="Grove Kitchen"
        class="w-full h-full object-cover"
      />
      <div class="absolute bottom-0 left-0 w-full h-2/3 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />
    </div>

    <div class="relative z-10 w-full pb-12 md:pb-16 px-4 md:px-16">
      <div class="max-w-7xl mx-auto">
        <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
          <div class="max-w-xl">
            <h1
              class="text-5xl md:text-7xl font-light text-white tracking-tight leading-[1.05] transition-all duration-700 ease-out"
              :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
              style="transition-delay: 200ms"
            >
              Where food<br>becomes art.
            </h1>
            <p
              class="mt-4 text-white/75 text-base md:text-lg transition-all duration-700 ease-out"
              :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
              style="transition-delay: 400ms"
            >
              {{ description }}
            </p>
          </div>

          <div
            class="flex items-center gap-4 transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
            style="transition-delay: 600ms"
          >
            <NuxtLink to="/order" class="btn-primary text-sm tracking-tight">
              Order Now
            </NuxtLink>
            <NuxtLink to="/about" class="btn-secondary text-sm tracking-tight">
              Our Story
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Signatures Section -->
  <section id="product" class="bg-white">
    <div class="section-padding px-4 md:px-16">
      <div class="max-w-7xl mx-auto">
        <h2
          class="section-animate text-3xl md:text-[40px] font-normal tracking-tight leading-tight mb-12"
          :class="sectionClass(0)"
          data-section="0"
        >
          Grove<br class="hidden md:block"> Signatures
        </h2>

        <!-- Mobile: sticky full-screen cards -->
        <div class="md:hidden mb-16 -mx-4">
          <NuxtLink
            v-for="(product, i) in featuredProducts"
            :key="i"
            to="/order"
            class="sticky top-0 h-screen flex flex-col justify-end bg-cover bg-center"
            :style="{ backgroundImage: `url(${product.image})` }"
          >
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />
            <div class="relative z-10 p-8 pb-16">
              <p class="text-2xl font-normal text-white">{{ product.name }}</p>
              <p class="text-base text-white/70 italic mt-1">{{ product.region }}</p>
            </div>
          </NuxtLink>
        </div>

        <!-- Desktop: 3-column card grid -->
        <div class="hidden md:grid grid-cols-3 gap-6 mb-16">
          <NuxtLink
            v-for="(product, i) in featuredProducts"
            :key="i"
            to="/order"
            class="section-animate group block"
            :class="sectionClass(10 + i)"
            :data-section="10 + i"
            :style="{ transitionDelay: `${i * 150}ms` }"
          >
            <div class="card-product">
              <div class="aspect-square overflow-hidden">
                <img
                  :src="product.image"
                  :alt="product.name"
                  class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div class="flex items-center justify-between p-5">
                <div>
                  <p class="text-sm font-normal text-black">{{ product.name }}</p>
                  <p class="text-sm text-gray-400 italic">{{ product.region }}</p>
                </div>
                <div class="w-10 h-10 rounded-full bg-accent-dark flex items-center justify-center border-l border-gray-300">
                  <ArrowRight class="w-4 h-4 text-primary-700" />
                </div>
              </div>
            </div>
          </NuxtLink>
        </div>

        <div
          class="section-animate"
          :class="sectionClass(1)"
          data-section="1"
        >
          <h3 class="text-2xl md:text-[32px] font-normal tracking-tight mb-4">Explore the full menu</h3>
          <NuxtLink to="/order" class="inline-flex items-center justify-center w-12 h-12 rounded-full border border-gray-300 hover:bg-accent transition-colors">
            <ArrowRight class="w-5 h-5" />
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>

  <!-- Philosophy Section -->
  <section
    class="section-animate bg-[#111111] overflow-hidden"
    :class="sectionClass(2)"
    data-section="2"
  >
    <div class="section-padding px-4 md:px-16">
      <div class="max-w-7xl mx-auto">
        <p class="text-xs font-medium text-secondary-500 uppercase tracking-[0.25em] mb-10">Our Story</p>

        <div class="max-w-4xl mb-16">
          <h2 class="text-4xl md:text-6xl lg:text-[72px] font-light text-white tracking-tight leading-[1.05]">
            "In this world, the one thing that binds people through time is the love of their food."
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24 border-t border-white/10 pt-12">
          <p class="text-secondary-300 text-lg leading-relaxed">
            Hundreds of aromatic herbs. Thousands of exotic ingredients and sauces. Millions of flavors — steamed, tossed, stirred, and fried in the kitchen at Grove.
          </p>
          <p class="text-secondary-500 text-base leading-relaxed">
            Our chefs excel at preparing authentic dishes that delight the taste buds — braising, blending, tossing, tempering, and stirring up signature delicacies inspired from many regions of the world.
          </p>
        </div>
      </div>
    </div>
  </section>

  <!-- About Section - Sticky Scrolling -->
  <section
    id="about"
    class="section-animate bg-white"
    :class="sectionClass(3)"
    data-section="3"
  >
    <div class="grid grid-cols-1 md:grid-cols-2">
      <div class="hidden md:flex md:sticky md:top-0 md:h-screen flex-col justify-center px-4 md:px-16 py-16 md:py-0">
        <div class="max-w-md">
          <h3 class="text-3xl md:text-[40px] font-normal tracking-tight leading-tight mb-4">
            The Art of<br>
            the Kitchen
          </h3>
          <p class="text-base text-gray-500">
            Experience the first-hand magic that our chefs create — no shorter than any work of art.
          </p>
        </div>
      </div>

      <div class="text-white">
        <div
          v-for="(card, i) in aboutCards"
          :key="i"
          class="sticky top-0 h-screen flex flex-col justify-end bg-cover bg-center"
          :style="{ backgroundImage: `url(${card.image})` }"
        >
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" style="position: absolute;" />
          <div class="relative z-10 p-8 md:p-12 pb-16 md:pb-20">
            <div class="max-w-xs">
              <h6 class="text-lg font-normal mb-2">{{ card.title }}</h6>
              <p class="text-sm text-white/80">{{ card.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Crafted Section -->
  <section
    class="section-animate relative bg-accent overflow-hidden"
    :class="sectionClass(4, 'scale-95')"
    data-section="4"
  >
    <div class="relative z-10 px-4 md:px-16 pt-12">
      <div class="max-w-7xl mx-auto">
        <h1 class="text-5xl md:text-8xl lg:text-[128px] font-normal tracking-tighter leading-none gradient-text-warm">
          Crafted with Soul
        </h1>
      </div>
    </div>
    <div class="relative mt-8 md:mt-0">
      <img
        :src="craftedImage"
        alt="Grove Kitchen"
        class="w-full h-[600px] md:h-[800px] object-cover"
      />
    </div>
  </section>

  <!-- Three Pillars Section -->
  <section
    class="section-animate bg-secondary-50"
    :class="sectionClass(5)"
    data-section="5"
  >
    <div class="section-padding px-4 md:px-16">
      <div class="max-w-7xl mx-auto">
        <p class="text-xs font-medium text-gray-400 uppercase tracking-[0.25em] mb-16">What We Stand For</p>
        <div class="grid grid-cols-1 md:grid-cols-3 md:divide-x divide-secondary-200">
          <div
            v-for="(pillar, i) in pillars"
            :key="i"
            class="section-animate px-0 md:px-12 first:pl-0 last:pr-0 py-8 md:py-0"
            :class="sectionClass(40 + i)"
            :data-section="40 + i"
            :style="{ transitionDelay: `${i * 120}ms` }"
          >
            <span class="text-7xl md:text-8xl font-light text-secondary-200 leading-none block mb-8 tabular-nums">{{ pillar.number }}</span>
            <h3 class="text-2xl font-normal tracking-tight mb-4">{{ pillar.title }}</h3>
            <p class="text-gray-500 text-base leading-relaxed">{{ pillar.body }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Art CTA Section -->
  <section
    class="section-animate relative overflow-hidden min-h-[600px] flex items-center"
    :class="sectionClass(6, 'scale-95')"
    data-section="6"
  >
    <div class="absolute inset-0">
      <img
        src="https://images.unsplash.com/photo-1551218808-94e220e084d2?w=1800&q=80"
        alt="Grove — The Experience"
        class="w-full h-full object-cover"
      />
      <div class="absolute inset-0 bg-black/70" />
    </div>

    <div class="relative z-10 w-full section-padding px-4 md:px-16">
      <div class="max-w-7xl mx-auto">
        <p class="text-xs font-medium text-secondary-400 uppercase tracking-[0.25em] mb-8">The Experience</p>
        <h2 class="text-4xl md:text-6xl lg:text-[68px] font-light text-white tracking-tight leading-[1.05] max-w-3xl mb-12">
          Experience the magic our chefs create — no shorter than any work of art.
        </h2>
        <NuxtLink
          to="/order"
          class="inline-flex items-center gap-3 bg-white text-primary-800 px-8 py-4 rounded-full font-normal text-sm tracking-tight hover:bg-secondary-100 transition-colors"
        >
          Order Now
          <ArrowRight class="w-4 h-4" />
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
