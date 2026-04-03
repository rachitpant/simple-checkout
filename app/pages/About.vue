<script setup lang="ts">
import { ref } from 'vue'
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next'
import type { Image } from '~~/types'

useHead({
  title: 'About Us - Your Store Name',
  meta: [
    { name: 'description', content: 'Learn about our family business and our commitment to quality.' }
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
</script>

<template>
  <div class="pt-40 pb-20">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Hero Section -->
      <div class="text-center mb-16">
        <h1 class="text-5xl font-bold mb-6">
          About Us
        </h1>
        <p class="text-2xl text-gray-600">
          Our family, our passion.
        </p>
      </div>

      <!-- Main Content -->
      <div class="grid md:grid-cols-2 gap-12 items-center mb-20">
        <div>
          <p class="text-xl text-gray-700 mb-8 leading-relaxed">
            We are a family-owned and operated business with decades of experience. Our founders started with a simple dream: to provide the highest quality products to our community. That dream has become a reality, and we continue to serve our customers with the same dedication and passion.
          </p>
          <button
            v-if="images.length > 0"
            class="text-blue-600 font-medium hover:text-blue-700 transition-colors flex items-center"
            @click="showGallery = true"
          >
            View More Pictures
            <ChevronRight class="w-5 h-5 ml-1" />
          </button>
        </div>
        <div class="flex justify-center">
          <div class="w-3/5 bg-gray-200 rounded-3xl h-64 flex items-center justify-center">
            <span class="text-gray-500 text-lg">Team Photo Placeholder</span>
          </div>
        </div>
      </div>

      <!-- Timeline -->
      <div class="mb-20">
        <h2 class="text-3xl font-bold text-center mb-12">
          Our Journey
        </h2>
        <div class="space-y-12">
          <div class="flex">
            <div class="w-32 flex-shrink-0 text-right pr-8">
              <span class="text-blue-600 font-bold">Year 1</span>
            </div>
            <div class="flex-grow border-l-2 border-blue-100 pl-8 pb-12">
              <h3 class="text-xl font-bold mb-2">
                The Beginning
              </h3>
              <p class="text-gray-600">
                Our founders started with a vision to create something special for the community.
              </p>
            </div>
          </div>
          <div class="flex">
            <div class="w-32 flex-shrink-0 text-right pr-8">
              <span class="text-blue-600 font-bold">Year 5</span>
            </div>
            <div class="flex-grow border-l-2 border-blue-100 pl-8 pb-12">
              <h3 class="text-xl font-bold mb-2">
                Growth
              </h3>
              <p class="text-gray-600">
                We expanded our operations and began reaching more customers in the region.
              </p>
            </div>
          </div>
          <div class="flex">
            <div class="w-32 flex-shrink-0 text-right pr-8">
              <span class="text-blue-600 font-bold">Today</span>
            </div>
            <div class="flex-grow border-l-2 border-blue-100 pl-8">
              <h3 class="text-xl font-bold mb-2">
                Going Strong
              </h3>
              <p class="text-gray-600">
                We continue to serve our community with premium products and exceptional service.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Photo Gallery Modal -->
    <div
      v-if="showGallery && currentImage"
      class="fixed inset-0 bg-black/75 z-50 flex items-center justify-center"
    >
      <div class="relative max-w-4xl w-full mx-4">
        <!-- Close Button -->
        <button
          class="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
          @click="closeGallery"
        >
          <X class="w-8 h-8" />
        </button>

        <!-- Image Container -->
        <div class="relative bg-black rounded-lg overflow-hidden">
          <img
            :src="currentImage.url"
            :alt="currentImage.caption"
            class="w-full h-[600px] object-cover"
          >

          <!-- Navigation Buttons -->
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

          <!-- Caption -->
          <div class="absolute bottom-0 left-0 right-0 bg-black/75 text-white p-4">
            <p class="text-center">
              {{ currentImage.caption }}
            </p>
          </div>

          <!-- Image Counter -->
          <div class="absolute top-4 right-4 bg-black/75 text-white px-3 py-1 rounded-full text-sm">
            {{ currentImageIndex + 1 }} / {{ images.length }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
