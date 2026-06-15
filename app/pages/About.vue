<script setup lang="ts">
import { ref } from 'vue';
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next';
import type { Image } from '~~/types';
import { features, blogPosts, testimonial } from '~/data/graandline';

const { heroLoaded, heroContentLoaded, sectionClass, elementClass, elementDelay } = useScrollReveal()

useHead({
  title: 'About - Graandline Fine Dining',
  meta: [
    { name: 'description', content: 'Discover the story behind Graandline — Vancouver\'s destination for chef\'s tasting menus, private dining, and unforgettable culinary experiences.' },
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

const featureIcons: Record<string, string> = {
  elegance: '/images/graandline/icon-group-11.svg',
  hospitality: '/images/graandline/icon-laundry.svg',
  dining: '/images/graandline/icon-room-service.svg',
  wellness: '/images/graandline/icon-lotus.svg',
};

const culinaryPanels = [
  { image: '/images/graandline/about-culinary-1.png', label: 'The Main Dining Room' },
  { image: '/images/graandline/about-culinary-2.png', label: 'The Garden Terrace' },
  { image: '/images/graandline/about-culinary-3.png', label: "The Chef's Lounge" },
];

const renewPanels = [
  { image: '/images/graandline/about-renew-1.png', label: 'The Main Dining Room' },
  { image: '/images/graandline/about-renew-2.png', label: 'The Garden Terrace' },
  { image: '/images/graandline/about-renew-3.png', label: "The Chef's Lounge" },
];
</script>

<template>
  <div class="bg-accent">
    <!-- ============================================ -->
    <!-- HERO SECTION -->
    <!-- ============================================ -->
    <section class="relative min-h-[600px] flex items-center justify-center overflow-hidden transition-all duration-700 ease-out" :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'">
      <img
        src="/images/graandline/about-hero-bg.png"
        alt="About hero background"
        class="absolute inset-0 w-full h-full object-cover"
      />
      <div class="absolute inset-0 bg-black/40"></div>
      <div class="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <h1 class="hero-title text-accent-light text-5xl md:text-6xl lg:text-[80px] mb-6 transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 200ms">
          The Story Behind Our Elegance
        </h1>
        <p class="text-accent-light/80 text-lg md:text-xl max-w-2xl mx-auto mb-8 transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 400ms">
          Wake up to golden horizons and soothing waves. Immerse yourself in nature's luxury, redefined with elegance and comfort.
        </p>
        <img
          src="/images/graandline/hero-line.svg"
          alt=""
          class="mx-auto w-full max-w-[600px] transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-70 translate-y-0' : 'opacity-0 translate-y-6'"
          style="transition-delay: 600ms"
        />
      </div>
    </section>

    <!-- ============================================ -->
    <!-- WELCOME SECTION -->
    <!-- ============================================ -->
    <section class="relative bg-accent py-[120px] overflow-hidden section-animate" :class="sectionClass(0)" data-section="0">
      <!-- Decorative background lines and circles -->
      <div class="absolute inset-0 pointer-events-none hidden lg:block">
        <div class="relative max-w-[1320px] mx-auto h-full border-x border-[#e1c8c8]">
          <!-- Center vertical line -->
          <div class="absolute left-1/2 top-0 bottom-0 w-px bg-[#e1c8c8]" />
          <!-- Large center circle -->
          <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[715px] h-[715px] rounded-full border border-[#e1c8c8]">
            <div class="absolute top-1/2 left-0 right-0 h-px bg-[#e1c8c8]" />
          </div>
          <!-- Small left circle -->
          <div class="absolute top-0 -left-[150px] w-[300px] h-[300px] rounded-full border border-[#e1c8c8]">
            <div class="absolute top-1/2 left-0 right-0 h-px bg-[#e1c8c8]" />
            <div class="absolute left-1/2 top-0 bottom-0 w-px bg-[#e1c8c8]" />
          </div>
          <!-- Small right circle -->
          <div class="absolute bottom-[200px] -right-[150px] w-[300px] h-[300px] rounded-full border border-[#e1c8c8]">
            <div class="absolute top-1/2 left-0 right-0 h-px bg-[#e1c8c8]" />
            <div class="absolute left-1/2 top-0 bottom-0 w-px bg-[#e1c8c8]" />
          </div>
        </div>
      </div>

      <div class="relative z-10 max-w-[1320px] mx-auto px-[30px] flex flex-col gap-[80px]">
        <!-- Top: Heading + Description row -->
        <div class="grid md:grid-cols-2 gap-12 md:gap-20 items-start">
          <div :class="elementClass(0, 0)" :style="elementDelay(0)">
            <h2 class="section-heading text-4xl md:text-5xl lg:text-[68px] leading-[1.2]">
              Welcome To A World Of Timeless Luxury
            </h2>
          </div>
          <div class="flex flex-col justify-start" :class="elementClass(0, 200)" :style="elementDelay(200)">
            <p class="text-body text-base leading-[1.6] mb-8">
              Where every moment is crafted with passion, comfort, and the art of true hospitality.
            </p>
            <NuxtLink to="/order" class="btn-learn-more self-start">
              Order now
            </NuxtLink>
          </div>
        </div>

        <!-- Feature Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            v-for="(feature, index) in features"
            :key="feature.title"
            class="bg-accent p-8 text-center flex flex-col items-center gap-4"
            :class="elementClass(0, 300 + index * 120)"
            :style="elementDelay(300 + index * 120)"
          >
            <div class="flex justify-center">
              <img :src="featureIcons[feature.icon]" :alt="feature.title" class="w-[94px] h-[94px]" />
            </div>
            <div class="flex flex-col items-center gap-2">
              <h3 class="font-display text-black text-2xl uppercase tracking-[-0.5px] leading-[1.4]">
                {{ feature.title }}
              </h3>
              <p class="text-body text-base">
                {{ feature.description }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================ -->
    <!-- CULINARY SECTION -->
    <!-- ============================================ -->
    <section class="relative bg-accent py-[120px] overflow-hidden section-animate" :class="sectionClass(1)" data-section="1">
      <!-- Decorative background lines and circles -->
      <div class="absolute inset-0 pointer-events-none hidden lg:block">
        <div class="absolute top-0 bottom-0 left-1/2 -translate-x-[660px] w-px bg-[#e1c8c8]" />
        <div class="absolute top-0 bottom-0 right-1/2 translate-x-[660px] w-px bg-[#e1c8c8]" />
        <div class="absolute top-0 bottom-0 left-1/2 -translate-x-px w-px bg-[#e1c8c8]" />
        <!-- Large circle at top center -->
        <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[632px] h-[632px] rounded-full border border-[#e1c8c8]">
          <div class="absolute top-1/2 left-0 w-full h-px bg-[#e1c8c8]" />
        </div>
      </div>

      <div class="relative z-10 max-w-[1320px] mx-auto px-[30px]">
        <div class="flex flex-col gap-[60px]">
          <!-- Heading + subtitle centered -->
          <div class="flex flex-col items-center text-center max-w-[715px] mx-auto" :class="elementClass(1, 0)" :style="elementDelay(0)">
            <h2 class="section-heading text-4xl md:text-5xl lg:text-[68px] leading-[1.2] mb-4">
              A Culinary Symphony Of Flavors
            </h2>
            <p class="text-body text-base leading-[1.6]">
              Step into a world where serenity meets sophistication, and every sunrise feels like a gentle embrace.
            </p>
          </div>

          <!-- Three vertical image panels -->
          <div class="grid grid-cols-3 gap-4 h-[500px] md:h-[600px]">
            <div
              v-for="(panel, index) in culinaryPanels"
              :key="panel.label"
              class="relative overflow-hidden group"
              :class="elementClass(1, 200 + index * 150)"
              :style="elementDelay(200 + index * 150)"
            >
              <img
                :src="panel.image"
                :alt="panel.label"
                class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
              <div class="absolute bottom-0 left-0 right-0 p-4">
                <p class="text-white text-sm font-display uppercase tracking-wide text-center">
                  {{ panel.label }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================ -->
    <!-- RENEW SECTION -->
    <!-- ============================================ -->
    <section class="relative bg-accent py-[120px] overflow-hidden section-animate" :class="sectionClass(2)" data-section="2">
      <!-- Decorative background lines and circles -->
      <div class="absolute inset-0 pointer-events-none hidden lg:block">
        <div class="absolute top-0 bottom-0 left-1/2 -translate-x-[660px] w-px bg-[#e1c8c8]" />
        <div class="absolute top-0 bottom-0 right-1/2 translate-x-[660px] w-px bg-[#e1c8c8]" />
        <div class="absolute top-0 bottom-0 left-1/2 -translate-x-px w-px bg-[#e1c8c8]" />
        <!-- Large circle at bottom center -->
        <div class="absolute bottom-[40px] left-1/2 -translate-x-1/2 w-[632px] h-[632px] rounded-full border border-[#e1c8c8]">
          <div class="absolute top-1/2 left-0 w-full h-px bg-[#e1c8c8]" />
        </div>
      </div>

      <div class="relative z-10 max-w-[1320px] mx-auto px-[30px]">
        <div class="flex flex-col gap-[60px]">
          <!-- Heading + subtitle centered -->
          <div class="flex flex-col items-center text-center max-w-[715px] mx-auto" :class="elementClass(2, 0)" :style="elementDelay(0)">
            <h2 class="section-heading text-4xl md:text-5xl lg:text-[68px] leading-[1.2] mb-4">
              Renew, Restore & Reconnect
            </h2>
            <p class="text-body text-base leading-[1.6]">
              Experience nature's embrace, where every detail speaks of comfort and care. Escape into pure bliss, where time fades.
            </p>
          </div>

          <!-- Three vertical image panels -->
          <div class="grid grid-cols-3 gap-4 h-[500px] md:h-[600px]">
            <div
              v-for="(panel, index) in renewPanels"
              :key="panel.label"
              class="relative overflow-hidden group"
              :class="elementClass(2, 200 + index * 150)"
              :style="elementDelay(200 + index * 150)"
            >
              <img
                :src="panel.image"
                :alt="panel.label"
                class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
              <div class="absolute bottom-0 left-0 right-0 p-4">
                <p class="text-white text-sm font-display uppercase tracking-wide text-center">
                  {{ panel.label }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================ -->
    <!-- TESTIMONIAL SECTION -->
    <!-- ============================================ -->
    <section class="relative bg-accent py-[120px] overflow-hidden section-animate" :class="sectionClass(3)" data-section="3">
      <!-- Decorative background lines -->
      <div class="absolute inset-0 pointer-events-none hidden lg:block">
        <div class="absolute top-0 bottom-0 left-1/2 -translate-x-[660px] w-px bg-[#e1c8c8]" />
        <div class="absolute top-0 bottom-0 right-1/2 translate-x-[660px] w-px bg-[#e1c8c8]" />
        <div class="absolute top-0 bottom-0 left-1/2 -translate-x-px w-px bg-[#e1c8c8]" />
      </div>

      <div class="relative z-10 max-w-[1320px] mx-auto px-[30px]">
        <div class="flex flex-col gap-[80px]">
          <!-- Heading -->
          <h2 class="section-heading text-4xl md:text-5xl lg:text-[68px] leading-[1.2] text-center" :class="elementClass(3, 0)" :style="elementDelay(0)">
            What Our Guests Say
          </h2>

          <!-- Testimonial card -->
          <div class="relative overflow-hidden" :class="elementClass(3, 200)" :style="elementDelay(200)">
            <img
              src="/images/graandline/testimonial-bg.png"
              alt="Testimonial background"
              class="absolute inset-0 w-full h-full object-cover"
            />
            <div class="absolute inset-0 bg-black/50"></div>
            <div class="relative z-10 py-20 px-8 md:px-16 lg:px-24 text-center max-w-4xl mx-auto">
              <!-- Stars -->
              <div class="flex justify-center gap-2 mb-8">
                <img
                  v-for="n in 5"
                  :key="n"
                  src="/images/graandline/star-icon.svg"
                  alt="Star"
                  class="w-5 h-5"
                />
              </div>

              <h3 class="font-display text-white text-[36px] uppercase tracking-[-1px] leading-[1.2] mb-6">
                "{{ testimonial.title }}"
              </h3>

              <p class="text-white/90 text-xl leading-relaxed mb-8">
                "{{ testimonial.quote }}"
              </p>

              <div>
                <p class="text-gold font-display text-lg uppercase tracking-wide">
                  {{ testimonial.author }}
                </p>
                <p class="text-white/70 text-sm mt-1">
                  {{ testimonial.location }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================ -->
    <!-- BLOG SECTION -->
    <!-- ============================================ -->
    <section class="relative bg-accent py-[120px] overflow-hidden section-animate" :class="sectionClass(4)" data-section="4">
      <!-- Decorative background lines and circle -->
      <div class="absolute inset-0 pointer-events-none hidden lg:block">
        <div class="absolute top-0 bottom-0 left-1/2 -translate-x-[660px] w-px bg-[#e1c8c8]" />
        <div class="absolute top-0 bottom-0 right-1/2 translate-x-[660px] w-px bg-[#e1c8c8]" />
        <div class="absolute top-0 bottom-0 left-1/2 -translate-x-px w-px bg-[#e1c8c8]" />
        <!-- Circle at top -->
        <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-[300px] rounded-full border border-[#e1c8c8]">
          <div class="absolute top-1/2 left-0 w-full h-px bg-[#e1c8c8]" />
          <div class="absolute top-0 left-1/2 w-px h-full bg-[#e1c8c8]" />
        </div>
      </div>

      <div class="relative z-10 max-w-[1320px] mx-auto px-[30px]">
        <div class="flex flex-col gap-[60px]">
          <!-- Header -->
          <div class="flex flex-col items-center text-center max-w-[715px] mx-auto" :class="elementClass(4, 0)" :style="elementDelay(0)">
            <h2 class="section-heading text-4xl md:text-5xl lg:text-[68px] leading-[1.2] mb-4">
              Our Journal Of Experiences
            </h2>
            <p class="text-body text-base leading-[1.6]">
              Discover the world of luxury living, travel inspiration, and insider stories from our team of experts and explorers.
            </p>
          </div>

          <!-- Blog cards grid -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <NuxtLink
              v-for="(post, index) in blogPosts"
              :key="post.slug"
              :to="`/blogs/${post.slug}`"
              class="group"
              :class="elementClass(4, 200 + index * 150)"
              :style="elementDelay(200 + index * 150)"
            >
              <div class="relative h-[260px] overflow-hidden mb-4">
                <img
                  :src="post.image"
                  :alt="post.title"
                  class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div>
                <p class="text-body/60 text-sm mb-2">{{ post.date }}</p>
                <h3 class="font-display text-primary-800 text-lg leading-snug mb-2 group-hover:text-primary-600 transition-colors">
                  {{ post.title }}
                </h3>
                <p class="text-body text-sm leading-relaxed">{{ post.excerpt }}</p>
              </div>
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Photo Gallery Modal -->
    <div v-if="showGallery && currentImage" class="fixed inset-0 bg-black/75 z-50 flex items-center justify-center">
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
