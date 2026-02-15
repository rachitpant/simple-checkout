<script setup lang="ts">
import { ref } from 'vue'
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next'
import type { Image } from '~~/types'
import { aboutCards, craftedImage } from '~/data/oakayu'

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

useHead({
  title: 'Our Story — Grove',
  meta: [
    { name: 'description', content: 'The story behind Grove — a farm-to-table kitchen in SE Portland, Oregon.' },
  ],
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

const milestones = [
  { year: '2019', title: 'The first dinner', description: 'Anna Cho started cooking out of a shared kitchen on SE Division, hosting 12-seat supper clubs on weekends. Sold out every week.' },
  { year: '2021', title: 'A permanent spot', description: 'Signed a lease on a small dining room two blocks from where the supper clubs started. Twelve seats became twenty-two.' },
  { year: '2023', title: 'The wood-fire kitchen', description: 'Installed a custom hearth. Changed everything. Now everything that can be cooked over wood, is.' },
  { year: 'Today', title: 'Same idea, bigger table', description: 'Still cooking seasonally, still sourcing locally, still making everything from scratch. Now with online pickup ordering.' },
]
</script>

<template>
  <div class="pt-[72px]">
    <!-- Hero Section -->
    <div
      class="section-padding px-4 md:px-16 bg-white transition-all duration-700 ease-out"
      :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
    >
      <div class="max-w-7xl mx-auto">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <h1
              class="text-4xl md:text-6xl font-normal tracking-tight leading-[1.05] mb-6 transition-all duration-700 ease-out"
              :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
              style="transition-delay: 200ms"
            >
              About Grove
            </h1>
            <p
              class="text-lg text-gray-500 leading-relaxed mb-6 transition-all duration-700 ease-out"
              :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
              style="transition-delay: 400ms"
            >
              Grove is a seasonal kitchen in SE Portland. We source from farms we visit, cook over a wood-fire hearth, and change the menu when the ingredients change — not on a schedule.
            </p>
            <p
              class="text-base text-gray-500 leading-relaxed transition-all duration-700 ease-out"
              :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
              style="transition-delay: 500ms"
            >
              We opened in 2019 with 12 seats and a borrowed kitchen. The menu has changed every week since.
            </p>
            <button
              v-if="images.length > 0"
              @click="showGallery = true"
              class="mt-8 text-primary-700 font-medium hover:text-primary-500 transition-colors flex items-center transition-all duration-700 ease-out"
              :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
              style="transition-delay: 600ms"
            >
              View Gallery
              <ChevronRight class="w-5 h-5 ml-1" />
            </button>
          </div>
          <div
            class="transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
            style="transition-delay: 300ms"
          >
            <img
              :src="craftedImage"
              alt="Grove Kitchen"
              class="w-full h-80 md:h-[450px] object-cover rounded-2xl"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Values Section (reusing about cards data) -->
    <div class="section-padding px-4 md:px-16 bg-accent">
      <div class="max-w-7xl mx-auto">
        <h2
          class="section-animate text-3xl md:text-[40px] font-normal tracking-tight leading-tight mb-12"
          :class="sectionClass(0)"
          data-section="0"
        >
          Our Values
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            v-for="(card, i) in aboutCards"
            :key="i"
            class="section-animate relative h-72 rounded-2xl overflow-hidden bg-cover bg-center flex flex-col justify-end"
            :class="sectionClass(10 + i)"
            :data-section="10 + i"
            :style="{ backgroundImage: `url(${card.image})`, transitionDelay: `${i * 150}ms` }"
          >
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
            <div class="relative z-10 p-6 md:p-8 text-white">
              <h4 class="text-lg font-normal mb-1">{{ card.title }}</h4>
              <p class="text-sm text-white/80">{{ card.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Timeline Section -->
    <div class="section-padding px-4 md:px-16 bg-white">
      <div class="max-w-7xl mx-auto">
        <h2
          class="section-animate text-3xl md:text-[40px] font-normal tracking-tight leading-tight mb-12"
          :class="sectionClass(1)"
          data-section="1"
        >
          Our Journey
        </h2>
        <div class="space-y-12">
          <div
            v-for="(milestone, i) in milestones"
            :key="i"
            class="section-animate flex gap-8"
            :class="sectionClass(20 + i, '-translate-x-8')"
            :data-section="20 + i"
            :style="{ transitionDelay: `${i * 150}ms` }"
          >
            <div class="w-24 flex-shrink-0 text-right">
              <span class="text-primary-700 font-medium text-sm">{{ milestone.year }}</span>
            </div>
            <div class="flex-grow border-l border-primary-200 pl-8 pb-4">
              <h3 class="text-xl font-normal tracking-tight mb-2">{{ milestone.title }}</h3>
              <p class="text-gray-500">{{ milestone.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Photo Gallery Modal -->
    <div v-if="showGallery && currentImage" class="fixed inset-0 bg-black/75 z-50 flex items-center justify-center">
      <div class="relative max-w-4xl w-full mx-4">
        <button
          @click="closeGallery"
          class="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
        >
          <X class="w-8 h-8" />
        </button>

        <div class="relative bg-black rounded-2xl overflow-hidden">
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
