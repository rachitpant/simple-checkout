<script setup lang="ts">
import { ref } from 'vue'
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next'
import type { Image } from '~~/types'

useHead({
  title: 'Our Story — Bakzy',
  meta: [
    { name: 'description', content: 'We blend traditional baking methods with modern creativity to craft goods that feel like home.' }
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

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

const bakers = [
  { name: 'Emily R.', role: 'Head Baker', img: '/images/bakzy/hero-3.webp' },
  { name: 'Marcus T.', role: 'Pastry Chef', img: '/images/bakzy/hero-4.webp' },
  { name: 'Sofia L.', role: 'Cake Artist', img: '/images/bakzy/hero-float-3.webp' },
]

const blogPosts = [
  { title: 'Sweet traditions that continue to inspire our modern bakery creations', date: '12.11.2025', img: '/images/bakzy/hero-1.webp' },
  { title: 'From oven to table — fresh treats crafted with love and care', date: '12.11.2025', img: '/images/bakzy/hero-2.webp' },
]
</script>

<template>
  <div class="bg-accent">
    <!-- Page Hero -->
    <section
      class="bg-accent transition-all duration-700 ease-out"
      :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
    >
      <div class="max-w-5xl mx-auto px-10 pt-16 pb-0">
        <h1
          class="font-medium leading-tight transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
          style="font-family: 'Manrope', sans-serif; color: #8a4d26; font-size: clamp(3rem, 6vw, 5rem); transition-delay: 200ms;"
        >
          Beyond<br />The Oven
        </h1>
      </div>
      <div class="max-w-5xl mx-auto px-10 mt-8">
        <img
          src="/images/bakzy/hero-2.webp"
          alt="Our bakers at work"
          class="w-full object-cover rounded-lg"
          style="max-height: 480px;"
        />
      </div>
    </section>

    <!-- Story Section -->
    <section class="section-animate py-20 bg-accent" :class="sectionClass(0)" data-section="0">
      <div class="max-w-5xl mx-auto px-10 grid md:grid-cols-2 gap-16 items-start">
        <div>
          <img
            src="/images/bakzy/hero-1.webp"
            alt="Freshly baked bread"
            class="w-full object-cover rounded-lg"
            style="aspect-ratio: 4/3;"
          />
        </div>
        <div class="pt-4">
          <p class="text-sm mb-4" style="color: #ba652d;">Our Story</p>
          <p class="text-lg text-gray-700 mb-6 leading-relaxed">
            We blend traditional baking methods with modern creativity to craft goods that feel like home — from sourdough loaves with golden crusts to celebration cakes that mark life's sweetest moments.
          </p>
          <p class="text-lg text-gray-700 mb-10 leading-relaxed">
            Every morning begins before dawn. Our bakers start kneading, folding, and proofing so that by the time you arrive, the shop smells like warmth itself.
          </p>
          <NuxtLink
            to="/order"
            class="inline-flex items-center gap-3 bg-primary text-white px-6 py-3 rounded-md text-sm font-medium hover:bg-primary-light transition-colors"
          >
            View Our Menu →
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- The Oven Masters -->
    <section class="section-animate py-20 bg-accent" :class="sectionClass(1)" data-section="1">
      <div class="max-w-5xl mx-auto px-10">
        <p class="text-2xl mb-2">👨‍🍳</p>
        <h2
          class="text-4xl font-medium mb-4"
          style="font-family: 'Manrope', sans-serif; color: #8a4d26;"
        >
          The Oven Masters
        </h2>
        <p class="text-gray-600 mb-12 max-w-xl">
          Our Oven Masters bring years of experience, creativity &amp; heart into every batch ensuring each loaf, cake &amp; cookie carries the taste of tradition &amp; the joy of innovation.
        </p>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-6">
          <div
            v-for="baker in bakers"
            :key="baker.name"
            class="text-center"
          >
            <img
              :src="baker.img"
              :alt="baker.name"
              class="w-full object-cover rounded-lg mb-3"
              style="aspect-ratio: 3/4;"
            />
            <p class="font-medium text-gray-800">{{ baker.name }}</p>
            <p class="text-sm text-gray-500">{{ baker.role }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Blog Teaser -->
    <section class="section-animate py-20 bg-accent" :class="sectionClass(2)" data-section="2">
      <div class="max-w-5xl mx-auto px-10">
        <p class="text-sm mb-8" style="color: #ba652d;">From Our Kitchen</p>
        <div class="grid md:grid-cols-2 gap-8">
          <div
            v-for="post in blogPosts"
            :key="post.title"
          >
            <img
              :src="post.img"
              :alt="post.title"
              class="w-full object-cover rounded-lg mb-4"
              style="aspect-ratio: 16/9;"
            />
            <p class="text-xs text-gray-400 mb-2">{{ post.date }}</p>
            <h3
              class="text-xl font-medium"
              style="font-family: 'Manrope', sans-serif; color: #8a4d26;"
            >
              {{ post.title }}
            </h3>
          </div>
        </div>
      </div>
    </section>

    <!-- Photo Gallery Modal -->
    <div
      v-if="showGallery && currentImage"
      class="fixed inset-0 bg-black/75 z-50 flex items-center justify-center"
    >
      <div class="relative max-w-4xl w-full mx-4">
        <button
          class="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
          @click="closeGallery"
        >
          <X class="w-8 h-8" />
        </button>
        <div class="relative bg-black rounded-lg overflow-hidden">
          <img
            :src="currentImage.url"
            :alt="currentImage.caption"
            class="w-full h-[600px] object-cover"
          />
          <button
            class="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full transition-colors"
            @click="previousImage"
          >
            <ChevronLeft class="w-8 h-8" />
          </button>
          <button
            class="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full transition-colors"
            @click="nextImage"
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
