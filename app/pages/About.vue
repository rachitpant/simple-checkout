<script setup lang="ts">
import { ref } from 'vue'
import { ChevronLeft, ChevronRight, X, ArrowRight, Heart, Shield, Users, Smile, TrendingUp, Home, Star, Award, RefreshCw } from 'lucide-vue-next'
import type { Image } from '~~/types'
import {
  aboutHero,
  aboutStoryText,
  aboutStats,
  galleryImages,
  cultureItems,
  promiseItems,
  teamMembers,
  ctaBanner
} from '~/data/padelthon'

useHead({
  title: 'About — Ember & Grain',
  meta: [
    { name: 'description', content: 'Our story, our kitchen, our team. Learn about Ember & Grain and what drives us to cook the way we do.' }
  ]
})

const showGallery = ref(false)
const currentImageIndex = ref(0)
const images = ref<Image[]>([])

onMounted(async () => {
  const { data } = await useFetch<Image[]>('/api/images/list-images', {
    key: 'gallery-images',
    server: true,
    query: { prefix: 'gallery' }
  })
  if (data.value) {
    images.value = data.value
  }
})

const currentImage = computed(() => images.value[currentImageIndex.value] || null)

const nextImage = () => {
  currentImageIndex.value = (currentImageIndex.value + 1) % images.value.length
}

const previousImage = () => {
  currentImageIndex.value = currentImageIndex.value === 0
    ? images.value.length - 1
    : currentImageIndex.value - 1
}

const closeGallery = () => {
  showGallery.value = false
}

const cultureIcons: Record<string, any> = {
  heart: Heart,
  shield: Shield,
  users: Users,
  smile: Smile,
  'trending-up': TrendingUp
}

const promiseIcons: Record<string, any> = {
  home: Home,
  'trending-up': TrendingUp,
  star: Star,
  award: Award,
  'refresh-cw': RefreshCw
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
        <div class="mb-8">
          <span class="section-label mb-6 inline-block">{{ aboutHero.label }}</span>
          <h1 class="text-4xl md:text-5xl lg:text-[80px] leading-[1.05] tracking-[-3px]">
            {{ aboutHero.mainTitle }}
          </h1>
          <div class="mt-6">
            <a
              :href="aboutHero.ctaLink"
              class="btn-primary gap-2"
            >
              {{ aboutHero.ctaText }}
              <ArrowRight class="w-4 h-4" />
            </a>
          </div>
        </div>
        <div class="rounded-[24px] overflow-hidden aspect-[21/9]">
          <img
            :src="aboutHero.image"
            alt="Padelthon Club"
            class="w-full h-full object-cover"
          >
        </div>
      </div>
    </section>

    <!-- Our Story (flowing text) -->
    <section id="about" class="section-animate py-20 lg:py-28" :class="sectionClass(0)" data-section="0">
      <div class="max-w-[1272px] mx-auto px-6">
        <span class="section-label mb-8 inline-block">OUR STORY</span>
        <h2 class="text-3xl md:text-4xl lg:text-[48px] leading-[1.15] tracking-[-2px] max-w-5xl">
          {{ aboutStoryText }}
        </h2>
      </div>
    </section>

    <!-- Gallery Strip -->
    <section class="section-animate overflow-hidden py-8" :class="sectionClass(1)" data-section="1">
      <div class="flex gap-4 px-6">
        <div
          v-for="(img, idx) in galleryImages"
          :key="idx"
          class="relative flex-shrink-0 w-[280px] h-[360px] rounded-[20px] overflow-hidden group cursor-pointer"
          @click="images.length > 0 ? (showGallery = true) : null"
        >
          <img
            :src="img.src"
            :alt="img.alt"
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          >
          <div class="absolute bottom-4 left-4 bg-white/90 px-3 py-1.5 rounded-full text-xs font-medium text-text-heading">
            {{ img.label }}
          </div>
        </div>
      </div>
    </section>

    <!-- Stats Section -->
    <section class="section-animate py-20 lg:py-28" :class="sectionClass(2)" data-section="2">
      <div class="max-w-[1272px] mx-auto px-6">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            v-for="(stat, idx) in aboutStats"
            :key="idx"
            class="border border-border rounded-[20px] p-6 lg:p-8"
          >
            <div class="mb-4">
              <p class="text-sm text-text-muted mb-1">{{ stat.label }}</p>
              <p class="text-text-body text-sm">{{ stat.description }}</p>
            </div>
            <p class="text-4xl md:text-5xl lg:text-6xl font-medium tracking-[-2px] text-text-heading">
              {{ stat.value }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Culture Section -->
    <section class="section-animate py-20 lg:py-28 blue-section mx-6 lg:mx-auto lg:max-w-[1272px]" :class="sectionClass(3)" data-section="3">
      <div class="px-6 lg:px-16">
        <div class="mb-12">
          <span class="section-label mb-6 inline-block !border-[#f4f3ea]/30 !text-[#f4f3ea]/70">CULTURE</span>
          <h2 class="text-3xl md:text-4xl lg:text-[44px] leading-[1.1] tracking-[-2px] text-[#f4f3ea] max-w-3xl">
            From the first supplier call to the last plate going out — every decision in our kitchen comes back to one question: does this make the food better?
          </h2>
        </div>

        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <!-- Large image card -->
          <div class="md:row-span-2 rounded-[20px] overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80"
              alt="Kitchen culture"
              class="w-full h-full object-cover min-h-[300px]"
            >
          </div>

          <!-- Culture items -->
          <div
            v-for="(item, idx) in cultureItems"
            :key="idx"
            class="border border-[#f4f3ea]/15 rounded-[20px] p-6"
          >
            <div class="flex items-center gap-3 mb-3">
              <div class="w-10 h-10 rounded-full bg-[#d1f44b]/10 flex items-center justify-center">
                <component :is="cultureIcons[item.icon]" class="w-5 h-5 text-[#d1f44b]" />
              </div>
              <h3 class="text-lg font-medium text-[#f4f3ea]">{{ item.title }}</h3>
            </div>
            <p class="text-[#f4f3ea]/70 text-sm">{{ item.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- The Promise Section -->
    <section class="section-animate py-20 lg:py-28" :class="sectionClass(4)" data-section="4">
      <div class="max-w-[1272px] mx-auto px-6">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span class="section-label mb-6 inline-block">THE PROMISE</span>
            <h2 class="text-3xl md:text-4xl lg:text-[44px] leading-[1.1] tracking-[-2px] max-w-xl">
              What You Gain When You Join
            </h2>
            <p class="text-text-body mt-4 max-w-xl">
              Every new season brings a new menu, but the heart stays the same: honest food, real ingredients, and a kitchen that gives a damn.
            </p>
          </div>
          <NuxtLink to="/features" class="btn-primary gap-2 whitespace-nowrap">
            Discover Services
            <ArrowRight class="w-4 h-4" />
          </NuxtLink>
        </div>

        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="(item, idx) in promiseItems"
            :key="idx"
            class="border border-border rounded-[20px] p-6 hover:shadow-card-hover transition-all duration-300"
          >
            <div class="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-4">
              <component :is="promiseIcons[item.icon]" class="w-6 h-6 text-accent-dark" />
            </div>
            <h3 class="text-lg font-medium tracking-[-0.5px] mb-2">{{ item.title }}</h3>
            <p class="text-text-body text-sm">{{ item.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Team Section -->
    <section class="section-animate py-20 lg:py-28" :class="sectionClass(5)" data-section="5">
      <div class="max-w-[1272px] mx-auto px-6">
        <div class="text-center mb-12">
          <span class="section-label mb-6 inline-block">MEET OUR TEAM</span>
          <h2 class="text-3xl md:text-4xl lg:text-[44px] leading-[1.1] tracking-[-2px] max-w-2xl mx-auto">
            Behind every plate is a team of people who show up, care deeply, and never cut corners.
          </h2>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div
            v-for="(member, idx) in teamMembers"
            :key="idx"
            class="group"
          >
            <div class="rounded-[20px] overflow-hidden aspect-[3/4] mb-3">
              <img
                :src="member.image"
                :alt="member.name"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              >
            </div>
            <p class="font-medium text-text-heading">{{ member.name }}</p>
            <p class="text-sm text-text-muted capitalize">{{ member.role }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="section-animate py-20 lg:py-28" :class="sectionClass(6)" data-section="6">
      <div class="max-w-[1272px] mx-auto px-6">
        <div
          class="relative rounded-[24px] overflow-hidden bg-cover bg-center py-20 lg:py-28 px-8 text-center"
          style="background-image: url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80')"
        >
          <div class="absolute inset-0 bg-[#1a1a17]/70"></div>
          <div class="relative z-10">
            <h2 class="font-[Georgia,serif] italic text-3xl md:text-4xl text-[#d1f44b] mb-4">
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

    <!-- Photo Gallery Modal -->
    <div v-if="showGallery && currentImage" class="fixed inset-0 bg-black/75 z-50 flex items-center justify-center">
      <div class="relative max-w-4xl w-full mx-4">
        <button
          @click="closeGallery"
          class="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
        >
          <X class="w-8 h-8" />
        </button>

        <div class="relative bg-black rounded-[16px] overflow-hidden">
          <img
            :src="currentImage.url"
            :alt="currentImage.caption"
            class="w-full h-[600px] object-cover"
          >

          <button
            @click="previousImage"
            class="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full transition-colors"
          >
            <ChevronLeft class="w-8 h-8" />
          </button>
          <button
            @click="nextImage"
            class="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full transition-colors"
          >
            <ChevronRight class="w-8 h-8" />
          </button>

          <div class="absolute bottom-0 left-0 right-0 bg-black/75 text-white p-4">
            <p class="text-center">{{ currentImage.caption }}</p>
          </div>

          <div class="absolute top-4 right-4 bg-black/75 text-white px-3 py-1 rounded-full text-sm">
            {{ currentImageIndex + 1 }} / {{ images.length }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
