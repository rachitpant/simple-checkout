<script setup lang="ts">
import { Flame, Leaf, Clock, MapPin, CheckCircle2, ChevronRight } from 'lucide-vue-next'

const { heroContentLoaded, sectionClass } = useScrollReveal()

useHead({
  title: 'How We Cook — Ember',
  meta: [
    { name: 'description', content: 'Wood-fire only. Local farms daily. Made to order. Learn what makes Ember different.' },
  ],
})
</script>

<template>
  <div class="pt-8 pb-20 bg-accent">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Hero -->
      <div
        class="text-center mb-16 transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'"
      >
        <p class="section-label mb-4">How We Cook</p>
        <h1 class="display-heading text-5xl md:text-7xl text-zeal-dark mb-6">WHAT MAKES<br>EMBER DIFFERENT</h1>
        <p class="text-lg text-zeal-text max-w-3xl mx-auto leading-relaxed">
          No gas, no freezers, no shortcuts. Here's how we run our kitchen — and why it matters to what ends up on your plate.
        </p>
      </div>

      <!-- Three pillars -->
      <div class="grid md:grid-cols-3 gap-6 mb-20">
        <div
          class="bg-white p-8 rounded-2xl section-animate"
          :class="sectionClass(0)"
          data-section="0"
        >
          <div class="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-5">
            <Flame class="w-7 h-7 text-primary" />
          </div>
          <h3 class="feature-heading text-xl mb-4">The Wood-Fire Oven</h3>
          <ul class="space-y-3 text-zeal-text text-sm">
            <li class="flex items-start gap-2">
              <CheckCircle2 class="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              Burning at 900°C — consistent every service
            </li>
            <li class="flex items-start gap-2">
              <CheckCircle2 class="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              Char, smoke, and caramelisation you can't fake
            </li>
            <li class="flex items-start gap-2">
              <CheckCircle2 class="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              Everything from flatbreads to whole roasted mains
            </li>
            <li class="flex items-start gap-2">
              <CheckCircle2 class="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              Zero gas backup — fire is the only way
            </li>
          </ul>
        </div>
        <div
          class="bg-white p-8 rounded-2xl section-animate"
          :class="sectionClass(1)"
          data-section="1"
          style="transition-delay: 120ms"
        >
          <div class="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-5">
            <Leaf class="w-7 h-7 text-primary" />
          </div>
          <h3 class="feature-heading text-xl mb-4">Farm Sourcing</h3>
          <ul class="space-y-3 text-zeal-text text-sm">
            <li class="flex items-start gap-2">
              <CheckCircle2 class="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              18 farms within 50 miles — all named on our board
            </li>
            <li class="flex items-start gap-2">
              <CheckCircle2 class="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              Deliveries every morning before service
            </li>
            <li class="flex items-start gap-2">
              <CheckCircle2 class="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              Menu changes daily based on what's fresh
            </li>
            <li class="flex items-start gap-2">
              <CheckCircle2 class="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              We visit every farm before adding them
            </li>
          </ul>
        </div>
        <div
          class="bg-white p-8 rounded-2xl section-animate"
          :class="sectionClass(2)"
          data-section="2"
          style="transition-delay: 240ms"
        >
          <div class="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-5">
            <Clock class="w-7 h-7 text-primary" />
          </div>
          <h3 class="feature-heading text-xl mb-4">Made to Order</h3>
          <ul class="space-y-3 text-zeal-text text-sm">
            <li class="flex items-start gap-2">
              <CheckCircle2 class="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              Nothing pre-cooked or held under lamps
            </li>
            <li class="flex items-start gap-2">
              <CheckCircle2 class="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              Order ahead — ready when you arrive
            </li>
            <li class="flex items-start gap-2">
              <CheckCircle2 class="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              Pickup in 20–30 minutes from ordering
            </li>
            <li class="flex items-start gap-2">
              <CheckCircle2 class="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              Walk-ins always welcome
            </li>
          </ul>
        </div>
      </div>

      <!-- What we don't do -->
      <div
        class="bg-zeal-dark rounded-3xl p-8 md:p-12 mb-16 section-animate"
        :class="sectionClass(3)"
        data-section="3"
      >
        <div class="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
          <div>
            <p class="text-primary font-medium text-sm uppercase tracking-wider mb-3">Our Standards</p>
            <h2 class="section-heading text-3xl md:text-4xl text-white mb-6">WHAT WE DON'T DO</h2>
            <div class="space-y-4">
              <div class="flex items-start gap-3 text-gray-300 text-sm">
                <span class="text-primary font-bold mt-0.5">✕</span>
                <span>No frozen ingredients — ever. If we can't get it fresh, it's not on the menu.</span>
              </div>
              <div class="flex items-start gap-3 text-gray-300 text-sm">
                <span class="text-primary font-bold mt-0.5">✕</span>
                <span>No gas cooking. The oven runs on hardwood only — no hybrid shortcuts.</span>
              </div>
              <div class="flex items-start gap-3 text-gray-300 text-sm">
                <span class="text-primary font-bold mt-0.5">✕</span>
                <span>No anonymous suppliers. Every ingredient on the menu has a name and a farm attached.</span>
              </div>
              <div class="flex items-start gap-3 text-gray-300 text-sm">
                <span class="text-primary font-bold mt-0.5">✕</span>
                <span>No permanent menu. It changes daily — that's the point.</span>
              </div>
            </div>
          </div>
          <div>
            <img
              src="https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=800&q=80"
              alt="Ember kitchen in action"
              class="w-full rounded-2xl object-cover h-72"
            >
          </div>
        </div>
      </div>

      <!-- The sourcing map / farm list -->
      <div class="mb-16">
        <div
          class="text-center mb-10 section-animate"
          :class="sectionClass(4)"
          data-section="4"
        >
          <p class="section-label mb-3">Where It Comes From</p>
          <h2 class="section-heading text-4xl md:text-5xl text-zeal-dark">OUR FARM PARTNERS</h2>
        </div>
        <div class="grid md:grid-cols-3 gap-4">
          <div
            v-for="(farm, i) in [
              { name: 'Greenfields Farm', desc: 'Heritage vegetables & salad leaves · 12 miles' },
              { name: 'Thornhill Pastures', desc: 'Pasture-raised chicken & eggs · 8 miles' },
              { name: 'Cedar Creek Mill', desc: 'Stone-ground grains & flours · 22 miles' },
              { name: 'Sunrise Orchards', desc: 'Stone fruits, apples & pears · 18 miles' },
              { name: 'Saltwater Fishery', desc: 'Day-boat fish & shellfish · 34 miles' },
              { name: 'Wild Roots Foraging', desc: 'Seasonal wild ingredients · variable' }
            ]"
            :key="farm.name"
            class="bg-white rounded-2xl p-6 flex items-start gap-4 section-animate"
            :class="sectionClass(20 + i)"
            :data-section="20 + i"
            :style="{ transitionDelay: `${i * 80}ms` }"
          >
            <div class="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
              <MapPin class="w-5 h-5 text-primary" />
            </div>
            <div>
              <h4 class="font-semibold text-zeal-dark mb-1">{{ farm.name }}</h4>
              <p class="text-zeal-muted text-sm">{{ farm.desc }}</p>
            </div>
          </div>
        </div>
        <p class="text-center text-zeal-muted text-sm mt-6">+ 12 more partners listed on the board inside</p>
      </div>

      <!-- CTA -->
      <div
        class="bg-primary rounded-3xl py-12 px-8 text-center section-animate"
        :class="sectionClass(5)"
        data-section="5"
      >
        <h2 class="display-heading text-4xl md:text-5xl text-white mb-4">TASTE THE DIFFERENCE</h2>
        <p class="text-white/90 text-base mb-8 max-w-xl mx-auto">
          The proof is in the food. Order online and pick it up fresh from the fire.
        </p>
        <NuxtLink
          to="/order"
          class="bg-white text-zeal-dark px-8 py-3.5 rounded-full font-medium text-base hover:bg-gray-100 transition-colors inline-flex items-center gap-2"
        >
          View Today's Menu <ChevronRight class="w-4 h-4" />
        </NuxtLink>
      </div>

    </div>
  </div>
</template>
