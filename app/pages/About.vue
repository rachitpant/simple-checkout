<script setup lang="ts">
import {
  brandName,
  aboutCards,
  stats,
} from '~/data/forkly'

useHead({
  title: `About Us - ${brandName}`,
  meta: [
    { name: 'description', content: 'Learn about Forkly — our journey, our values, and why thousands of customers trust us for fresh, healthy meals.' },
  ],
})

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()
</script>

<template>
  <!-- 1. Hero Section -->
  <section
    class="bg-cream pt-40 pb-20 relative overflow-hidden transition-all duration-700 ease-out"
    :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
  >
    <div class="max-w-7xl mx-auto px-6">
      <!-- Top label -->
      <h1
        class="text-primary text-[48px] font-semibold uppercase mb-4 transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
        style="transition-delay: 200ms"
      >About Us</h1>

      <!-- Main headline -->
      <h2
        class="text-[72px] font-semibold uppercase leading-[1] text-dark mb-12 max-w-5xl transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
        style="transition-delay: 400ms"
      >
        STAY FIT<span class="text-primary">_</span> EAT HEALTHY AND OUR LOW-CARBS PRODUCTS
      </h2>

      <!-- Hero Images Row -->
      <div
        class="grid md:grid-cols-2 gap-8 items-start mb-16 transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
        style="transition-delay: 600ms"
      >
        <!-- Left: Two stacked/side-by-side images -->
        <div class="flex gap-4 items-end">
          <img
            src="/images/forkly/hero-1.png"
            alt="Healthy meal"
            class="w-1/2 rounded-2xl object-cover"
          />
          <img
            src="/images/forkly/hero-3.png"
            alt="Fresh ingredients"
            class="w-1/2 rounded-2xl object-cover h-64"
          />
        </div>

        <!-- Right: Large hero image -->
        <div>
          <img
            src="/images/forkly/hero-2.png"
            alt="Woman enjoying healthy food"
            class="w-full rounded-2xl object-cover"
          />
        </div>
      </div>

      <!-- Description paragraph -->
      <div
        class="max-w-3xl transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
        style="transition-delay: 800ms"
      >
        <p class="text-dark/70 text-lg leading-relaxed">
          Since starting in 2025, Forkly has been on a mission to make healthy eating simple, delicious, and accessible for everyone. What began as a small kitchen experiment has grown into a brand trusted by hundreds of customers. With over 400 meals delivered on time and a 99% satisfaction rate, we take pride in every dish that leaves our kitchen. From crispy salads and hearty soups to protein-packed mains and guilt-free desserts, our menu is built to fuel your lifestyle without compromising on flavor.
        </p>
      </div>

      <!-- Decorative shape -->
      <div class="flex items-center gap-4 mt-8">
        <img src="/images/forkly/shape-2.svg" alt="" class="w-10 h-10 pointer-events-none" />
      </div>
    </div>
  </section>

  <!-- 2. Why Choose Us Section -->
  <section class="section-animate bg-primary py-24 relative overflow-hidden" :class="sectionClass(0)" data-section="0">
    <!-- Decorative shapes -->
    <img
      src="/images/forkly/about-shape-one.png"
      alt=""
      class="absolute top-0 left-0 w-48 pointer-events-none opacity-40"
    />
    <img
      src="/images/forkly/about-shape-two.png"
      alt=""
      class="absolute bottom-0 right-0 w-48 pointer-events-none opacity-40"
    />

    <div class="max-w-7xl mx-auto px-6 relative z-10">
      <div class="grid md:grid-cols-2 gap-16 items-start">
        <!-- Left Column: Text -->
        <div>
          <h2 class="text-[48px] font-semibold uppercase leading-tight text-cream mb-8">
            THE BEST REASON TO CHOOSE US
          </h2>
          <p class="text-cream/80 text-lg leading-relaxed mb-10">
            At Forkly, we believe food should do more than fill your stomach -- it should fuel your ambitions. Our low-carb, protein-rich meals are crafted by passionate chefs using fresh, locally sourced ingredients. Every bite is a step toward a healthier, happier you.
          </p>
          <NuxtLink
            to="/order"
            class="inline-block px-6 py-3.5 rounded font-semibold text-sm uppercase tracking-tight transition-all duration-300 text-cream border border-cream hover:bg-cream hover:text-primary"
          >
            Get Started
          </NuxtLink>
        </div>

        <!-- Right Column: 2x2 Cards Grid -->
        <div class="grid grid-cols-2 gap-6">
          <div
            v-for="(card, idx) in aboutCards"
            :key="card.title"
            class="section-animate bg-cream rounded-2xl p-6"
            :class="sectionClass(10 + idx)"
            :data-section="10 + idx"
            :style="{ transitionDelay: `${idx * 150}ms` }"
          >
            <img
              :src="card.icon"
              :alt="card.title"
              class="w-12 h-12 mb-4"
            />
            <h3 class="text-dark font-bold text-lg mb-2">{{ card.title }}</h3>
            <p class="text-dark/60 text-sm leading-relaxed">{{ card.description }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 3. Our Company's Story Section -->
  <section class="section-animate bg-cream py-24" :class="sectionClass(1)" data-section="1">
    <div class="max-w-7xl mx-auto px-6">
      <h2 class="text-[48px] font-semibold uppercase text-dark mb-4">OUR COMPANY'S STORY</h2>
      <h3 class="text-[72px] font-semibold uppercase leading-[1] text-dark mb-12">
        2025<span class="text-primary">@</span>
      </h3>

      <div class="grid md:grid-cols-2 gap-16 items-start">
        <!-- Left: Story text -->
        <div class="space-y-6">
          <p class="text-dark/70 text-lg leading-relaxed">
            Forkly was born out of a simple frustration: finding food that was both healthy and genuinely delicious. In 2025, our founders set out to create a menu that would prove low-carb meals could be full of flavor, variety, and satisfaction. What started as a weekend meal prep project quickly turned into something bigger -- friends told friends, orders started pouring in, and a brand was born.
          </p>
          <p class="text-dark/70 text-lg leading-relaxed">
            Today, Forkly serves hundreds of customers every week with a rotating menu of soups, salads, mains, sides, and desserts. We source locally whenever possible, keep our ingredients fresh, and treat every order like it is going to someone we know. Because often, it is. Our goal has not changed: make eating well the easiest part of your day.
          </p>
        </div>

        <!-- Right: Story image -->
        <div>
          <img
            src="/images/forkly/story.png"
            alt="Forkly's story"
            class="w-full rounded-2xl object-cover"
          />
        </div>
      </div>
    </div>
  </section>

  <!-- 4. Stats Section -->
  <section class="section-animate bg-cream py-16" :class="sectionClass(2, 'scale-95')" data-section="2">
    <div class="max-w-7xl mx-auto px-6">
      <div class="bg-secondary rounded-2xl py-12 px-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div
            v-for="(stat, idx) in stats"
            :key="stat.label"
            class="section-animate"
            :class="sectionClass(20 + idx)"
            :data-section="20 + idx"
            :style="{ transitionDelay: `${idx * 200}ms` }"
          >
            <p class="text-dark text-[64px] font-bold leading-none mb-2">{{ stat.value }}</p>
            <p class="text-dark-muted text-lg">{{ stat.label }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 5. Newsletter Section -->
  <section class="section-animate bg-cream py-24" :class="sectionClass(3, 'scale-95')" data-section="3">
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
