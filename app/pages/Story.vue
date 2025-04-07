<script setup lang="ts">
import { ref } from 'vue';
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next';

const showGallery = ref(false);
const currentImageIndex = ref(0);

const images = [
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123749582-ICGW1WGMZ7RGHM1FHUBM/IMG_0001.JPG",
    caption: "Tom and Sally Waitt at Dandy Breeze Dairy"
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123627573-WPOL1NNSTWBYX3H8T3TR/DSC_8335%2B%282%29.jpeg",
    caption: "Farm and the barn."
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123475916-6PYY4VJT2RI9EYLIOEMA/DSC_8398%2B%282%29.jpeg",
    caption: "The barn."
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123612176-3DN2Q6IOP9Z34EUQUYTA/DSC_0099.jpg",
    caption: ""
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123617058-GHAL3HLJI3DWLOAW9I06/DSC_6080.jpg",
    caption: ""
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123627573-WPOL1NNSTWBYX3H8T3TR/DSC_8335+(2).jpeg",
    caption: ""
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123749582-ICGW1WGMZ7RGHM1FHUBM/IMG_0001.JPG",
    caption: ""
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123630854-DCU8IKUAEQK1ZXXRQLEP/DSC_9584.jpg",
    caption: ""
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123749771-7RZJBO02X984ZX435ZLV/IMG_0005.JPG",
    caption: ""
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123751659-RUOEQSV5HK91X0AMI7U1/IMG_0010.JPG",
    caption: ""
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123750714-6K1YJEOLULNRKZ59SY62/IMG_0020.JPG",
    caption: ""
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123751733-AJ31P1FV2ZUDGX2398TH/IMG_0023.JPG",
    caption: ""
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123753625-50OU03VEGI9INWD4CYR7/IMG_0026.JPG",
    caption: ""
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123753939-EJ45KU6T25MU5C4G9IGJ/IMG_1134.JPG",
    caption: ""
  },
  {
    url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123897481-JOVLO04RP9F7IJ5ONDG6/DSC_2565n.jpg",
    caption: ""
  }
];

const nextImage = () => {
  currentImageIndex.value = (currentImageIndex.value + 1) % images.length;
};

const previousImage = () => {
  currentImageIndex.value = currentImageIndex.value === 0
    ? images.length - 1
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
              <span class="text-blue-600 font-bold">1993</span>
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
    <div v-if="showGallery" class="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center">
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
            :src="images[currentImageIndex].url"
            :alt="images[currentImageIndex].caption"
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
            <p class="text-center">{{ images[currentImageIndex].caption }}</p>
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