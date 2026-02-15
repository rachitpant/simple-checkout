<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, ChevronDown } from 'lucide-vue-next'
import {
  servicesHero,
  servicesStory,
  serviceDetails,
  approachItems,
  faqItems,
  ctaBanner
} from '~/data/padelthon'

useHead({
  title: 'Our Menu — Ember & Grain',
  meta: [
    { name: 'description', content: 'From wood-fired mains to seasonal grain bowls. Every dish made fresh with local ingredients. Order for pickup today.' }
  ]
})

const openFaq = ref<number | null>(null)
const toggleFaq = (idx: number) => {
  openFaq.value = openFaq.value === idx ? null : idx
}

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()
</script>

<template>
  <div>
    <!-- Hero Section -->
    <section
      class="pt-40 pb-20 lg:pt-48 lg:pb-28 transition-all duration-700 ease-out"
      :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
    >
      <div class="max-w-[1272px] mx-auto px-6">
        <div class="grid md:grid-cols-2 gap-12 items-start">
          <div>
            <span class="section-label mb-6 inline-block">{{ servicesHero.label }}</span>
            <h1 class="text-4xl md:text-5xl lg:text-[64px] leading-[1.05] tracking-[-2px] mb-0">
              {{ servicesHero.mainTitle }}
            </h1>
          </div>
          <div class="flex flex-col justify-end md:pt-8">
            <p class="text-text-body text-lg mb-6">{{ servicesHero.subtitle }}</p>
            <div>
              <NuxtLink
                :to="servicesHero.ctaLink"
                class="btn-primary gap-2"
              >
                {{ servicesHero.ctaText }}
                <ArrowRight class="w-4 h-4" />
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Our Story Section -->
    <section id="story" class="section-animate py-20 lg:py-28" :class="sectionClass(0)" data-section="0">
      <div class="max-w-[1272px] mx-auto px-6">
        <div class="grid md:grid-cols-2 gap-12 lg:gap-20">
          <!-- Text Column -->
          <div>
            <span class="section-label mb-6 inline-block">{{ servicesStory.label }}</span>
            <h2 class="text-3xl md:text-4xl lg:text-[44px] leading-[1.1] tracking-[-2px] mb-6">
              {{ servicesStory.heading }}
            </h2>
            <p class="text-text-body text-lg mb-8">{{ servicesStory.description }}</p>
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-full bg-surface-dim overflow-hidden">
                <img
                  :src="servicesStory.image"
                  :alt="servicesStory.coachName"
                  class="w-full h-full object-cover"
                >
              </div>
              <div>
                <p class="font-medium text-text-heading">{{ servicesStory.coachName }}</p>
                <p class="text-sm text-text-muted">{{ servicesStory.coachRole }}</p>
              </div>
            </div>
          </div>
          <!-- Image Column -->
          <div class="rounded-[24px] overflow-hidden aspect-[4/5]">
            <img
              :src="servicesStory.image"
              :alt="servicesStory.coachName"
              class="w-full h-full object-cover"
            >
          </div>
        </div>
        <!-- Tagline -->
        <div class="mt-16 flex flex-col md:flex-row md:items-center justify-between gap-6 border-t border-border pt-8">
          <p class="text-text-body text-lg max-w-xl">
            Built around ingredients, guided by seasons, and always evolving. Exactly how a menu should be.
          </p>
          <NuxtLink
            to="/about"
            class="btn-secondary gap-2 whitespace-nowrap"
          >
            Find About Us
            <ArrowRight class="w-4 h-4" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Activities / Service Details -->
    <section class="section-animate py-20 lg:py-28 blue-section mx-6 lg:mx-auto lg:max-w-[1272px]" :class="sectionClass(1)" data-section="1">
      <div class="px-6 lg:px-16">
        <span class="section-label mb-6 inline-block !border-[#f4f3ea]/30 !text-[#f4f3ea]/70">ACTIVITIES</span>
        <h2 class="text-3xl md:text-4xl lg:text-[44px] leading-[1.1] tracking-[-2px] text-[#f4f3ea] mb-12 max-w-2xl">
          From small plates to slow wood-fired mains — every dish is worth coming back for.
        </h2>

        <div class="space-y-4">
          <div
            v-for="(service, idx) in serviceDetails"
            :key="idx"
            class="border border-[#f4f3ea]/15 rounded-[20px] overflow-hidden transition-all duration-300"
          >
            <div class="p-6 lg:p-8">
              <div class="flex items-center justify-between mb-0">
                <h3 class="text-xl md:text-2xl font-medium text-[#f4f3ea] tracking-[-1px]">
                  {{ service.title }}
                </h3>
                <NuxtLink to="/order" class="flex items-center gap-2 text-sm text-[#d1f44b] hover:text-[#e2f88a] transition-colors">
                  Explore Dishes
                  <ArrowRight class="w-4 h-4" />
                </NuxtLink>
              </div>
              <p class="text-[#f4f3ea]/70 mt-4 max-w-3xl">{{ service.description }}</p>
              <div class="flex flex-wrap gap-3 mt-5">
                <span
                  v-for="feature in service.features"
                  :key="feature"
                  class="inline-flex items-center px-4 py-2 rounded-full border border-[#f4f3ea]/20 text-sm text-[#f4f3ea]/80"
                >
                  {{ feature }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Approach Section -->
    <section class="section-animate py-20 lg:py-28" :class="sectionClass(2)" data-section="2">
      <div class="max-w-[1272px] mx-auto px-6">
        <div class="text-center mb-16">
          <span class="section-label mb-6 inline-block">APPROACH</span>
          <h2 class="text-3xl md:text-4xl lg:text-[44px] leading-[1.1] tracking-[-2px] max-w-3xl mx-auto">
            From the ingredients we source to the fire we cook on, our approach is built around one principle: every plate should be worth the trip.
          </h2>
        </div>

        <div class="space-y-0 border-t border-border">
          <div
            v-for="(item, idx) in approachItems"
            :key="idx"
            class="flex gap-6 lg:gap-12 py-8 border-b border-border"
          >
            <span class="text-3xl md:text-4xl font-medium text-text-muted/40 tracking-[-2px] min-w-[60px]">
              {{ item.number }}
            </span>
            <div>
              <h3 class="text-xl md:text-2xl font-medium tracking-[-1px] mb-2">{{ item.title }}</h3>
              <p class="text-text-body max-w-2xl">{{ item.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ Section -->
    <section class="section-animate py-20 lg:py-28" :class="sectionClass(3)" data-section="3">
      <div class="max-w-[1272px] mx-auto px-6">
        <div class="text-center mb-16">
          <span class="section-label mb-6 inline-block">FREQUENTLY ASKED</span>
          <h2 class="text-3xl md:text-4xl lg:text-[44px] leading-[1.1] tracking-[-2px] max-w-2xl mx-auto">
            Everything You Wanted to Know Before Your First Order
          </h2>
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          <div
            v-for="(faq, idx) in faqItems"
            :key="idx"
            class="border border-border rounded-[16px] overflow-hidden transition-all duration-300"
          >
            <button
              class="w-full flex items-center justify-between p-5 text-left hover:bg-surface-dim/50 transition-colors"
              @click="toggleFaq(idx)"
            >
              <span class="font-medium text-text-heading pr-4">{{ faq.question }}</span>
              <ChevronDown
                class="w-5 h-5 text-text-muted flex-shrink-0 transition-transform duration-300"
                :class="openFaq === idx ? 'rotate-180' : ''"
              />
            </button>
            <div
              class="overflow-hidden transition-all duration-300"
              :class="openFaq === idx ? 'max-h-[300px]' : 'max-h-0'"
            >
              <p class="px-5 pb-5 text-text-body">{{ faq.answer }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="section-animate py-20 lg:py-28" :class="sectionClass(4)" data-section="4">
      <div class="max-w-[1272px] mx-auto px-6">
        <div
          class="relative rounded-[24px] overflow-hidden bg-cover bg-center py-20 lg:py-28 px-8 text-center"
          style="background-image: url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80')"
        >
          <div class="absolute inset-0 bg-[#1a1a17]/70"></div>
          <div class="relative z-10">
            <h2
              class="font-[Georgia,serif] italic text-3xl md:text-4xl text-[#d1f44b] mb-4"
            >
              {{ ctaBanner.scriptTitle }}
            </h2>
            <h3 class="text-3xl md:text-4xl lg:text-5xl text-[#f4f3ea] tracking-[-2px] mb-8 max-w-2xl mx-auto">
              {{ ctaBanner.mainTitle }}
            </h3>
            <NuxtLink
              :to="ctaBanner.ctaLink"
              class="btn-primary gap-2"
            >
              {{ ctaBanner.ctaText }}
              <ArrowRight class="w-4 h-4" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
