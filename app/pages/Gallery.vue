<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next'
import type { Image } from '~~/types'
import { galleryImages } from '~/data/bistora'

useHead({
  title: 'Gallery - Bistora',
  meta: [
    { name: 'description', content: 'Browse our gallery of bold dishes, behind-the-scenes moments, and the passion behind every plate at Bistora.' },
  ],
})

// Fetch uploaded images from blob storage
const uploadedImages = ref<Image[]>([])

onMounted(async () => {
  const { data } = await useFetch<Image[]>('/api/images/list-images', {
    key: 'gallery-images',
    server: true,
    query: { prefix: 'gallery' }
  })
  if (data.value) {
    uploadedImages.value = data.value
  }
})

// Combine static gallery images with uploaded ones
const allImages = computed<Image[]>(() => {
  const staticImages: Image[] = galleryImages.map(url => ({
    url,
    caption: ''
  }))
  return [...uploadedImages.value, ...staticImages]
})

// Lightbox state
const showLightbox = ref(false)
const currentImageIndex = ref(0)
const currentImage = computed(() => allImages.value[currentImageIndex.value] || null)

const openLightbox = (index: number) => {
  currentImageIndex.value = index
  showLightbox.value = true
}

const closeLightbox = () => {
  showLightbox.value = false
}

const nextImage = () => {
  currentImageIndex.value = (currentImageIndex.value + 1) % allImages.value.length
}

const previousImage = () => {
  currentImageIndex.value = currentImageIndex.value === 0
    ? allImages.value.length - 1
    : currentImageIndex.value - 1
}

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()
</script>

<template>
  <div class="bg-accent">
    <!-- Hero Section -->
    <section
      class="pt-32 pb-16 transition-all duration-700 ease-out"
      :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
    >
      <div class="max-w-[1470px] mx-auto px-6 md:px-10">
        <div class="text-center">
          <span
            class="text-primary text-sm uppercase tracking-widest font-bold mb-4 block transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
            style="transition-delay: 200ms"
          >Our Moments</span>
          <h1
            class="text-4xl md:text-6xl lg:text-7xl font-bold text-secondary uppercase leading-tight mb-6 transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
            style="transition-delay: 400ms"
          >
            The Bistora Gallery
          </h1>
          <p
            class="text-gray-600 font-body max-w-xl mx-auto transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
            style="transition-delay: 600ms"
          >
            A glimpse into our world of bold flavors, behind-the-scenes craft, and the passion we pour into every plate.
          </p>
        </div>
      </div>
    </section>

    <!-- Gallery Grid -->
    <section class="pb-20">
      <div class="max-w-[1470px] mx-auto px-6 md:px-10">
        <div class="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          <div
            v-for="(image, idx) in allImages"
            :key="image.url"
            class="section-animate break-inside-avoid cursor-pointer group"
            :class="sectionClass(10 + idx)"
            :data-section="10 + idx"
            :style="{ transitionDelay: `${(idx % 6) * 80}ms` }"
            @click="openLightbox(idx)"
          >
            <div class="rounded-2xl overflow-hidden relative">
              <img
                :src="image.url"
                :alt="image.caption || 'Gallery image'"
                class="w-full object-cover group-hover:scale-105 transition-transform duration-500"
              >
              <div class="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
              <div
                v-if="image.caption"
                class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              >
                <p class="text-white text-sm font-body">{{ image.caption }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-if="allImages.length === 0" class="text-center py-20">
          <p class="text-gray-500 text-lg font-body">No images in the gallery yet.</p>
        </div>
      </div>
    </section>

    <!-- Lightbox Modal -->
    <Teleport to="body">
      <div
        v-if="showLightbox && currentImage"
        class="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center"
        @click.self="closeLightbox"
      >
        <div class="relative max-w-5xl w-full mx-4">
          <!-- Close Button -->
          <button
            @click="closeLightbox"
            class="absolute -top-12 right-0 text-white/70 hover:text-white transition-colors"
          >
            <X class="w-8 h-8" />
          </button>

          <!-- Image Container -->
          <div class="relative rounded-2xl overflow-hidden">
            <img
              :src="currentImage.url"
              :alt="currentImage.caption || 'Gallery image'"
              class="w-full max-h-[80vh] object-contain bg-black"
            >

            <!-- Navigation Buttons -->
            <button
              @click.stop="previousImage"
              class="absolute left-4 top-1/2 -translate-y-1/2 bg-primary/80 hover:bg-primary text-white p-2 rounded-full transition-colors"
            >
              <ChevronLeft class="w-8 h-8" />
            </button>
            <button
              @click.stop="nextImage"
              class="absolute right-4 top-1/2 -translate-y-1/2 bg-primary/80 hover:bg-primary text-white p-2 rounded-full transition-colors"
            >
              <ChevronRight class="w-8 h-8" />
            </button>

            <!-- Caption -->
            <div
              v-if="currentImage.caption"
              class="absolute bottom-0 left-0 right-0 bg-black/75 text-white p-4"
            >
              <p class="text-center font-body">{{ currentImage.caption }}</p>
            </div>

            <!-- Image Counter -->
            <div class="absolute top-4 right-4 bg-primary text-white px-3 py-1 rounded-full text-sm font-bold">
              {{ currentImageIndex + 1 }} / {{ allImages.length }}
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
