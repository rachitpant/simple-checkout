<script setup lang="ts">
import { ref } from 'vue';
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next';
import type { Image } from '~~/types';
useHead({
  title: 'Our Story & Jersey Herd — Dandy Breeze Creamery',
  meta: [
    {
      name: 'description',
      content:
        'Learn the story of the Waitt family farm in Sheridan, IN. Meet our Jersey cows, raised on pasture with care, producing milk full of flavor and nutrition.',
    },
    { property: 'og:site_name', content: 'Dandy Breeze Creamery' },
    { property: 'og:title', content: 'Our Story & Jersey Herd — Dandy Breeze Creamery' },
    { property: 'og:description', content: 'Family-owned and operated since 2017. Discover our farm, our Jersey cows, and the story behind every bottle of milk.' },
    { property: 'og:url', content: 'https://www.dandybreezedairy.com/story' },
    { property: 'og:type', content: 'article' },
    { property: 'og:image', content: 'https://www.dandybreezedairy.com/images/hero-story.jpg' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'Our Story & Jersey Herd — Dandy Breeze Creamery' },
    { name: 'twitter:description', content: 'The Waitt family dairy: raising Jersey cows on pasture and bottling fresh milk in Sheridan, Indiana.' },
    { name: 'twitter:image', content: 'https://www.dandybreezedairy.com/images/hero-story.jpg' },
  ],
  link: [{ rel: 'canonical', href: 'https://www.dandybreezedairy.com/story' }],
})
const showGallery = ref(false);
const currentImageIndex = ref(0);

const images = ref<Image[]>([]);

onMounted(async () => {
  // First, ensure images are uploaded (you might want to do this elsewhere, like in a build step)
  //await useFetch('/api/images/upload-images')

  // Then, fetch the list of images
  const { data } = await useFetch<Image[]>('/api/images/list-images', {
    key: 'gallery-images',      // Unique key for Nuxt cache
    server: true,               // Ensures fresh fetch on SSR
    query: { prefix: 'gallery' }
  })
  if (data.value) {
    images.value = data.value
  }
})

const currentImage = computed(() => images.value[currentImageIndex.value] || null);

const nextImage = () => {
  currentImageIndex.value = (currentImageIndex.value + 1) % images.value.length;
};

const previousImage = () => {
  currentImageIndex.value = currentImageIndex.value === 0
    ? images.value.length - 1
    : currentImageIndex.value - 1;
};

const closeGallery = () => {
  showGallery.value = false;
};
</script>

<template>
  <div class="pt-40 pb-20">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Hero Section -->
      <div class="text-center mb-16">
        <h1 class="text-5xl font-bold mb-6">Our Story</h1>
        <p class="text-2xl text-gray-600">One family, one farm.</p>
      </div>

      <!-- Main Content -->
      <div class="grid md:grid-cols-2 gap-12 items-center mb-20">
        <div>
          <p class="text-xl text-gray-700 mb-8 leading-relaxed">
            The Dandy Breeze is family owned and operated by the Waitt family. Tom and Sally Waitt have been milking cows for over 30 years. They graduated from Purdue University in Farm and Agricultural Science. For the past 30 years, they have been selling milk to co-ops. It has been a 15 year family dream that came true in the summer of 2017.
          </p>
          <button
            @click="showGallery = true"
            class="text-blue-600 font-medium hover:text-blue-700 transition-colors flex items-center"
          >
            View More Pictures
            <ChevronRight class="w-5 h-5 ml-1" />
          </button>
        </div>
        <div class="flex justify-center">
          <div class="w-3/5">
            <img
              src="https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123749582-ICGW1WGMZ7RGHM1FHUBM/IMG_0001.JPG"
              alt="Tom and Sally Waitt"
              class="rounded-3xl shadow-xl w-full"
            >
          </div>
        </div>
      </div>

      <!-- Timeline -->
      <div class="mb-20">
        <h2 class="text-3xl font-bold text-center mb-12">Our Journey</h2>
        <div class="space-y-12">
          <div class="flex">
            <div class="w-32 flex-shrink-0 text-right pr-8">
              <span class="text-blue-600 font-bold">1983</span>
            </div>
            <div class="flex-grow border-l-2 border-blue-100 pl-8 pb-12">
              <h3 class="text-xl font-bold mb-2">The Beginning</h3>
              <p class="text-gray-600">Tom and Sally graduate from Purdue University and start their dairy farming journey.</p>
            </div>
          </div>
          <div class="flex">
            <div class="w-32 flex-shrink-0 text-right pr-8">
              <span class="text-blue-600 font-bold">2002</span>
            </div>
            <div class="flex-grow border-l-2 border-blue-100 pl-8 pb-12">
              <h3 class="text-xl font-bold mb-2">The Dream</h3>
              <p class="text-gray-600">The idea of creating their own dairy brand begins to take shape.</p>
            </div>
          </div>
          <div class="flex">
            <div class="w-32 flex-shrink-0 text-right pr-8">
              <span class="text-blue-600 font-bold">2017</span>
            </div>
            <div class="flex-grow border-l-2 border-blue-100 pl-8">
              <h3 class="text-xl font-bold mb-2">Dream Realized</h3>
              <p class="text-gray-600">Dandy Breeze Dairy officially launches, bringing fresh Jersey milk directly to Indiana families.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Photo Gallery Modal -->
    <div v-if="showGallery && currentImage" class="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center">
      <div class="relative max-w-4xl w-full mx-4">
        <!-- Close Button -->
        <button
          @click="closeGallery"
          class="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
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

          <!-- Caption -->
          <div class="absolute bottom-0 left-0 right-0 bg-black/75 text-white p-4">
            <p class="text-center">{{ currentImage.caption }}</p>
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