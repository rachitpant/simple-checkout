<script setup lang="ts">
import { ref } from 'vue';
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next';
import type { Image } from '~~/types';

useHead({
  title: 'Our Story — The Grove',
  meta: [
    { name: 'description', content: 'The Grove is a modern seasonal restaurant built around local farms, simple cooking, and genuine hospitality.' },
  ],
});

const showGallery = ref(false);
const currentImageIndex = ref(0);
const images = ref<Image[]>([]);

onMounted(async () => {
  const { data } = await useFetch<Image[]>('/api/images/list-images', {
    key: 'gallery-images',
    server: true,
    query: { prefix: 'gallery' }
  });
  if (data.value) {
    images.value = data.value;
  }
});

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
  <div>
    <!-- Hero Section -->
    <div class="bg-brand-oatmeal">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12 md:pt-28 md:pb-16">
        <h1 class="display-heading text-6xl sm:text-7xl md:text-8xl lg:text-[112px] text-brand-orange mb-12">
          We cook what we believe in
        </h1>

        <div class="grid md:grid-cols-2 gap-16">
          <div class="space-y-6">
            <p class="text-lg text-brand-dark/80 leading-relaxed">
              The Grove started with a simple conviction: that the best food comes from the best ingredients, and the best ingredients come from people who care about the land.
            </p>
            <p class="text-lg text-brand-dark/80 leading-relaxed">
              We're an independent kitchen with a small team, strong relationships with <strong class="text-brand-orange">22 local farms</strong>, and a genuine belief that cooking seasonally isn't a marketing position — it's just the right way to cook.
            </p>
            <p class="text-lg text-brand-dark/80 leading-relaxed">
              The Grove was founded by <strong class="text-brand-orange">Maya Chen</strong>, who spent a decade cooking in Michelin-starred kitchens before deciding she'd rather feed her neighbourhood than impress a critic.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Team Section -->
    <div class="bg-brand-oatmeal pb-20 md:pb-28">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-8 md:gap-12">
          <!-- Maya -->
          <div class="text-center">
            <div class="mb-4 overflow-hidden rounded-2xl">
              <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80" alt="Maya Chen" class="w-full aspect-[4/5] object-cover" />
            </div>
            <h6 class="display-heading text-2xl md:text-[32px] text-brand-dark">Maya Chen</h6>
            <p class="text-brand-orange font-medium mt-1">head chef & founder</p>
          </div>
          <!-- Theo -->
          <div class="text-center">
            <div class="mb-4 overflow-hidden rounded-2xl">
              <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80" alt="Theo Baird" class="w-full aspect-[4/5] object-cover" />
            </div>
            <h6 class="display-heading text-2xl md:text-[32px] text-brand-dark">Theo Baird</h6>
            <p class="text-brand-orange font-medium mt-1">pastry & bakes</p>
          </div>
          <!-- Rosa -->
          <div class="text-center">
            <div class="mb-4 overflow-hidden rounded-2xl">
              <img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80" alt="Rosa Delgado" class="w-full aspect-[4/5] object-cover" />
            </div>
            <h6 class="display-heading text-2xl md:text-[32px] text-brand-dark">Rosa Delgado</h6>
            <p class="text-brand-orange font-medium mt-1">front of house</p>
          </div>
        </div>

        <!-- Gallery button -->
        <div v-if="images.length > 0" class="mt-12 text-center">
          <button
            @click="showGallery = true"
            class="text-brand-orange font-medium hover:underline transition-colors inline-flex items-center"
          >
            View More Pictures
            <ChevronRight class="w-5 h-5 ml-1" />
          </button>
        </div>
      </div>
    </div>

    <!-- CTA Section (dark green bg) -->
    <div class="relative overflow-hidden bg-brand-green py-20 md:py-28">
      <div aria-hidden="true" class="absolute inset-0 flex items-center justify-center overflow-hidden">
        <svg class="h-full w-full scale-[1.3] -rotate-[8deg] text-white/[0.07]" fill="currentColor" preserveAspectRatio="xMidYMid slice" viewBox="0 0 347 325">
          <path d="M123.148 2.22619C145.949 -2.41595 168.84 1.03553 183.172 15.8453C185.937 18.7027 188.192 21.714 189.987 24.8356C194.057 24.5267 198.128 24.3922 202.192 24.4361C241.275 24.8588 278.606 41.5957 307.727 72.61L309.108 74.0983L309.111 74.1012C372.579 143.355 348.672 231.428 296.858 281.498C296.853 281.502 296.847 281.508 296.842 281.512C273.063 304.424 247.344 317.899 224.047 322.642C201.246 327.284 178.355 323.833 164.023 309.023C161.246 306.153 158.983 303.128 157.184 299.992C153.005 300.316 148.824 300.458 144.65 300.411C104.922 299.959 66.9931 282.648 37.6023 250.609C37.5921 250.598 37.5811 250.587 37.571 250.576C-25.6649 181.197 -1.84641 93.1541 50.3513 43.3551C74.131 20.4433 99.8505 6.96943 123.148 2.22619ZM201.889 52.4342C199.695 52.4105 197.492 52.454 195.281 52.5602C195.254 52.7915 195.228 53.0233 195.198 53.2545C193.564 65.6556 187.684 77.767 180.855 88.5035C167.301 109.815 146.565 130.752 134.459 143.927C133.896 144.569 133.843 145.462 134.397 146.175C134.667 146.39 135.033 146.55 135.44 146.587C135.875 146.625 136.18 146.516 136.415 146.341L136.452 146.314C159.114 129.578 181.719 113.668 203.325 105.88C214.37 101.898 225.858 99.756 237.484 101.048C248.927 102.321 259.664 106.83 269.539 114.774L270.491 115.554L270.548 115.601C299.819 140.206 312.65 199.485 258.96 251.374L258.95 251.383C237.736 271.845 214.233 285.918 189.995 293.575C196.226 296.476 205.717 297.799 218.461 295.205C235.729 291.689 256.809 281.198 277.4 261.363C321.788 218.47 338.694 147.824 288.468 93.0192C264.017 66.3605 233.324 52.7741 201.889 52.4342ZM157.058 31.2272C150.825 28.3718 141.382 27.0878 128.734 29.6627C111.462 33.1792 90.3753 43.6745 69.779 63.5191C69.7609 63.5366 69.7425 63.5536 69.7243 63.5709C25.1188 106.088 8.16058 176.707 58.2351 231.681L59.3904 232.925C83.737 258.855 114.008 272.06 144.968 272.413C147.275 272.439 149.592 272.391 151.917 272.274C151.943 272.054 151.968 271.833 151.997 271.613C153.631 259.212 159.511 247.1 166.34 236.364C179.897 215.047 200.638 194.104 212.743 180.929C213.297 180.289 213.348 179.403 212.798 178.693C212.528 178.478 212.161 178.318 211.754 178.282C211.319 178.243 211.014 178.353 210.78 178.527C210.768 178.536 210.755 178.545 210.743 178.554C188.08 195.291 165.474 211.199 143.869 218.988C132.823 222.97 121.335 225.111 109.71 223.819C97.8981 222.506 86.838 217.742 76.7029 209.313C47.1276 184.813 34.623 125.34 87.8767 73.526C87.8912 73.5119 87.9061 73.498 87.9206 73.484C109.19 52.9687 132.76 38.8749 157.058 31.2272ZM165.221 58.0152C145.402 64.2935 125.669 75.9764 107.359 93.6373C65.1376 134.754 78.9361 174.379 94.2185 187.459L94.5798 187.763L94.6071 187.786C100.829 192.961 106.815 195.324 112.803 195.99C118.978 196.676 126.045 195.649 134.373 192.647C150.444 186.853 168.519 174.78 189.807 159.194L194.109 156.03C206.111 147.134 222.248 148.981 232.259 158.55L232.732 159.012L233.003 159.291C243.639 170.535 243.984 188.007 233.59 199.625C233.55 199.669 233.509 199.714 233.468 199.758C220.131 214.285 201.839 232.722 189.966 251.39C186.419 256.966 183.762 262.101 182.017 266.728C201.715 260.427 221.316 248.781 239.511 231.23C282.301 189.868 267.981 150.066 252.567 137.066C246.352 131.902 240.372 129.543 234.39 128.878C228.216 128.191 221.149 129.218 212.821 132.22C195.679 138.4 176.257 151.725 153.086 168.838L153.085 168.837C140.892 177.874 124.433 175.825 114.463 165.855C114.371 165.763 114.28 165.671 114.191 165.577C103.555 154.332 103.21 136.861 113.604 125.243L113.725 125.109C127.062 110.583 145.355 92.1456 157.228 73.4772C160.806 67.8519 163.478 62.6746 165.221 58.0152Z" />
        </svg>
      </div>
      <div class="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 class="section-heading text-4xl md:text-5xl lg:text-[64px] text-brand-green-light mb-8">
          Come eat with us. You'll leave full and you'll come back.
        </h2>
        <NuxtLink
          to="/order"
          class="border-2 border-brand-green-light text-brand-green-light px-8 py-4 rounded-lg text-lg font-medium hover:bg-brand-green-light hover:text-brand-dark transition-all inline-block"
        >
          View the Menu
        </NuxtLink>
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
