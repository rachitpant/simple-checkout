<script setup lang="ts">
import { ref } from 'vue';
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next';
import type { Image } from '~~/types';
import { brandDescription, testimonials } from '~/data/dishora';

useHead({
  title: 'About Us - Dishora',
  meta: [
    { name: 'description', content: 'Learn about Dishora - where great food is more than a meal, it\'s an experience.' },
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

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal();
</script>

<template>
  <div class="pt-[84px]">
    <!-- Hero Section -->
    <section class="bg-primary-600 py-24 md:py-32 text-center transition-all duration-700 ease-out" :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'">
      <div class="max-w-[1400px] mx-auto px-6">
        <h1 class="text-[80px] md:text-[120px] leading-none text-[#f8f8f8] mb-6 transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 200ms">ABOUT US</h1>
        <p class="text-accent-100 text-xl max-w-2xl mx-auto transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 400ms">
          Discover the story behind Dishora and our passion for exceptional cuisine.
        </p>
      </div>
    </section>

    <!-- About Section with Counter -->
    <section class="section-animate py-20 bg-cream" :class="sectionClass(0)" data-section="0">
      <div class="max-w-[1400px] mx-auto px-6">
        <div class="grid md:grid-cols-2 gap-16 items-center">
          <!-- Left: Restaurant Image -->
          <div class="relative">
            <img
              src="/images/about-restaurant.avif"
              alt="Dishora restaurant interior"
              class="w-full h-[500px] object-cover rounded-3xl"
            />
          </div>

          <!-- Right: Content -->
          <div>
            <h2 class="text-[60px] md:text-[80px] leading-none text-primary mb-6">FROM</h2>
            <div class="text-[100px] md:text-[140px] leading-none text-accent font-normal mb-8">
              1950
            </div>
            <p class="text-primary-300 text-xl leading-relaxed">
              {{ brandDescription }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Food Images Grid -->
    <section class="section-animate bg-cream pb-20" :class="sectionClass(1)" data-section="1">
      <div class="max-w-[1400px] mx-auto px-6">
        <div class="grid grid-cols-2 md:grid-cols-3 gap-6">
          <div class="col-span-1">
            <img
              src="/images/about-noodles.avif"
              alt="Noodles"
              class="w-full h-72 object-cover rounded-3xl border-4 border-primary"
            />
          </div>
          <div class="col-span-1">
            <img
              src="/images/about-steak-grill.avif"
              alt="Steak on grill"
              class="w-full h-72 object-cover rounded-3xl border-4 border-primary"
            />
          </div>
          <div class="col-span-2 md:col-span-1">
            <img
              src="/images/about-serving.avif"
              alt="Serving food"
              class="w-full h-72 object-cover rounded-3xl"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Our Story Section -->
    <section class="section-animate py-20 bg-primary-600" :class="sectionClass(2)" data-section="2">
      <div class="max-w-[1400px] mx-auto px-6 text-center">
        <h2 class="text-[60px] md:text-[80px] leading-none text-[#f8f8f8] mb-12">OUR STORY</h2>
        <div class="max-w-3xl mx-auto">
          <p class="text-accent-100 text-xl leading-relaxed mb-8">
            Dishora was born from a simple belief: that food should bring people together. Founded in 1950, we started as a small family kitchen serving authentic recipes passed down through generations.
          </p>
          <p class="text-accent-100 text-xl leading-relaxed mb-8">
            Over the decades, we've grown into a beloved dining destination, but our core values remain the same — fresh ingredients, genuine hospitality, and dishes made with love.
          </p>
          <p class="text-accent-100 text-xl leading-relaxed">
            Every plate that leaves our kitchen carries the legacy of our founders and the passion of our talented chefs who continue to innovate while honoring tradition.
          </p>
        </div>
      </div>
    </section>

    <!-- Team Section -->
    <section class="section-animate py-20 bg-cream" :class="sectionClass(3)" data-section="3">
      <div class="max-w-[1400px] mx-auto px-6">
        <h2 class="text-[60px] md:text-[80px] leading-none text-primary text-center mb-16">OUR VALUES</h2>
        <div class="grid md:grid-cols-3 gap-12">
          <div class="text-center">
            <div class="w-24 h-24 bg-accent rounded-full flex items-center justify-center mx-auto mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-12 h-12 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
              </svg>
            </div>
            <h3 class="text-3xl text-primary mb-4">FRESH INGREDIENTS</h3>
            <p class="text-primary-300 text-lg">We source the finest local and seasonal ingredients to ensure every dish bursts with natural flavor.</p>
          </div>
          <div class="text-center">
            <div class="w-24 h-24 bg-accent rounded-full flex items-center justify-center mx-auto mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-12 h-12 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z" />
              </svg>
            </div>
            <h3 class="text-3xl text-primary mb-4">CRAFTED WITH PASSION</h3>
            <p class="text-primary-300 text-lg">Our chefs bring decades of experience and genuine love for cooking to every plate they create.</p>
          </div>
          <div class="text-center">
            <div class="w-24 h-24 bg-accent rounded-full flex items-center justify-center mx-auto mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-12 h-12 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
            </div>
            <h3 class="text-3xl text-primary mb-4">GENUINE HOSPITALITY</h3>
            <p class="text-primary-300 text-lg">Every guest is family. We create warm, memorable dining experiences that keep people coming back.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials Carousel -->
    <section class="section-animate py-20 bg-primary-800" :class="sectionClass(4)" data-section="4">
      <div class="max-w-[1400px] mx-auto px-6">
        <h2 class="text-[60px] md:text-[80px] leading-none text-accent text-center mb-16">WHAT OUR GUESTS SAY</h2>
        <div class="grid md:grid-cols-3 gap-8">
          <div
            v-for="(testimonial, index) in testimonials.slice(0, 3)"
            :key="index"
            class="bg-primary-700 rounded-3xl p-8"
          >
            <h3 class="text-accent text-2xl mb-4">{{ testimonial.title }}</h3>
            <p class="text-accent-100/80 text-lg mb-6">{{ testimonial.text }}</p>
            <div class="flex items-center gap-4">
              <!-- Stars -->
              <div class="flex gap-1">
                <svg v-for="s in 5" :key="s" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
            </div>
            <div class="flex items-center gap-3 mt-6">
              <img :src="testimonial.image" :alt="testimonial.name" class="w-14 h-14 rounded-full object-cover" />
              <h4 class="text-accent text-xl">{{ testimonial.name }}</h4>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="section-animate py-20 bg-cream" :class="sectionClass(5)" data-section="5">
      <div class="max-w-[1400px] mx-auto px-6 text-center">
        <h2 class="text-[60px] md:text-[80px] leading-none text-primary mb-8">VISIT US TODAY</h2>
        <p class="text-primary-300 text-xl max-w-2xl mx-auto mb-12">
          Experience the Dishora difference. Whether for a quick coffee, a leisurely brunch, or an unforgettable dinner, we're ready to welcome you.
        </p>
        <NuxtLink
          to="/order"
          class="inline-flex items-center gap-2 bg-accent text-primary px-10 py-4 rounded-full text-xl hover:bg-accent-dark transition-all"
        >
          ORDER NOW
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="14" viewBox="0 0 19 16" fill="none">
            <path d="M18.4209 8.67476L11.6709 15.4248C11.4596 15.6361 11.1729 15.7548 10.8741 15.7548C10.5752 15.7548 10.2885 15.6361 10.0772 15.4248C9.86584 15.2134 9.74711 14.9268 9.74711 14.6279C9.74711 14.329 9.86584 14.0424 10.0772 13.831L14.9062 9.00383H1.125C0.826631 9.00383 0.540483 8.8853 0.329505 8.67432C0.118526 8.46334 0 8.17719 0 7.87883C0 7.58046 0.118526 7.29431 0.329505 7.08333C0.540483 6.87236 0.826631 6.75383 1.125 6.75383H14.9062L10.0772 1.92476C9.86584 1.71338 9.74711 1.42672 9.74711 1.12783C9.74711 0.828935 9.86584 0.542269 10.0772 0.330883C10.2885 0.119497 10.5752 0.000782013 10.8741 0.000782013C11.1729 0.000782013 11.4596 0.119497 11.6709 0.330883L18.4209 7.08088C18.5258 7.18545 18.6091 7.30954 18.6662 7.44594C18.7233 7.58234 18.7528 7.72856 18.7528 7.87611C18.7528 8.02366 18.7233 8.16989 18.6662 8.30629C18.6091 8.44268 18.5258 8.56677 18.4209 8.67134V8.67476Z" fill="currentColor"/>
          </svg>
        </NuxtLink>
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
        <div class="relative bg-black rounded-lg overflow-hidden">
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
