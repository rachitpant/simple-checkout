<script setup lang="ts">
import { ref } from 'vue';
import { ChevronLeft, ChevronRight, X, ArrowRight, Star } from 'lucide-vue-next';
import type { Image } from '~~/types';
import { brandName, teamMembers, processSteps, timeline, howMadeFood, jobOpenings, instagramImages } from '~/data/bistora';

useHead({
  title: 'About — Bistora',
  meta: [
    { name: 'description', content: 'Learn about Bistora — bold flavors crafted with care, from our kitchen to yours.' },
  ],
});

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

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
  <!-- Hero Section -->
  <section
    class="relative min-h-[70vh] flex items-center justify-center overflow-hidden transition-all duration-700 ease-out"
    :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
  >
    <div class="absolute inset-0">
      <img src="/images/gallery/about-hero.webp" alt="About Bistora" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-black/50"></div>
    </div>
    <div class="relative z-10 text-center text-white px-4 max-w-4xl mx-auto pt-20">
      <span
        class="text-sm uppercase tracking-[3px] text-white/60 font-body block mb-6 transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
        style="transition-delay: 200ms"
      >About Us</span>
      <h1
        class="text-5xl md:text-[80px] font-bold uppercase leading-[0.95] tracking-[-4px] mb-6 transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
        style="transition-delay: 400ms"
      >
        Bold Flavors, From Our Kitchen to Yours
      </h1>
      <p
        class="text-base md:text-lg font-body text-white/80 max-w-xl mx-auto transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
        style="transition-delay: 600ms"
      >
        We started with one goal: to make food that speaks for itself. Fresh, bold, and unforgettable.
      </p>
    </div>
  </section>

  <!-- Stats Bar -->
  <section class="bg-primary py-6">
    <div class="max-w-[1470px] mx-auto px-6 md:px-10">
      <div class="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 text-white text-center">
        <div>
          <span class="text-3xl md:text-4xl font-bold">12,000+</span>
          <p class="text-sm font-body text-white/80">Meals Served</p>
        </div>
        <div class="hidden md:block w-px h-10 bg-white/30"></div>
        <div>
          <span class="text-3xl md:text-4xl font-bold">6</span>
          <p class="text-sm font-body text-white/80">Expert Chefs</p>
        </div>
        <div class="hidden md:block w-px h-10 bg-white/30"></div>
        <div>
          <span class="text-3xl md:text-4xl font-bold">2</span>
          <p class="text-sm font-body text-white/80">Locations</p>
        </div>
        <div class="hidden md:block w-px h-10 bg-white/30"></div>
        <div>
          <span class="text-3xl md:text-4xl font-bold">5★</span>
          <p class="text-sm font-body text-white/80">Average Rating</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Where Taste Meets Passion -->
  <section
    class="py-20 md:py-32 bg-accent section-animate"
    :class="sectionClass(0)"
    data-section="0"
  >
    <div class="max-w-[1470px] mx-auto px-6 md:px-10">
      <div class="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <span class="text-sm uppercase tracking-[3px] text-secondary/60 font-body block mb-4">Our Story</span>
          <h2 class="text-4xl md:text-[56px] font-bold uppercase leading-[1.05] tracking-[-3px] text-secondary mb-6">
            Where Taste Meets Passion
          </h2>
          <p class="text-secondary/70 font-body leading-relaxed mb-6">
            At {{ brandName }}, every dish is a story. We believe that great food isn't just about ingredients — it's about the love, effort, and creativity behind every plate. Our chefs pour their hearts into each recipe, blending bold flavors with fresh, locally sourced produce.
          </p>
          <p class="text-secondary/70 font-body leading-relaxed mb-8">
            From our very first kitchen to the vibrant restaurants we run today, one thing has never changed: our dedication to making every bite unforgettable.
          </p>
          <button
            v-if="images.length > 0"
            @click="showGallery = true"
            class="bistora-btn-outline"
          >
            View Gallery
            <ArrowRight class="w-5 h-5" />
          </button>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <img src="/images/gallery/about-1.webp" alt="About Bistora" class="w-full h-64 object-cover rounded-2xl" />
          <img src="/images/gallery/about-main.webp" alt="About Bistora" class="w-full h-64 object-cover rounded-2xl mt-8" />
          <img src="/images/gallery/about-2.webp" alt="About Bistora" class="w-full h-64 object-cover rounded-2xl" />
          <img src="/images/gallery/about-3.webp" alt="About Bistora" class="w-full h-64 object-cover rounded-2xl mt-8" />
        </div>
      </div>
    </div>
  </section>

  <!-- The Process Behind the Heat -->
  <section
    class="py-20 md:py-32 bg-white section-animate"
    :class="sectionClass(1)"
    data-section="1"
  >
    <div class="max-w-[1470px] mx-auto px-6 md:px-10">
      <div class="text-center mb-16">
        <span class="text-sm uppercase tracking-[3px] text-secondary/60 font-body block mb-4">Our Process</span>
        <h2 class="text-4xl md:text-[68px] font-bold uppercase leading-[1.05] tracking-[-3px] text-secondary">
          The Process Behind<br>the Heat
        </h2>
      </div>
      <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div
          v-for="(step, idx) in processSteps"
          :key="step.id"
          class="text-center section-animate"
          :class="sectionClass(10 + idx)"
          :data-section="10 + idx"
          :style="{ transitionDelay: `${idx * 150}ms` }"
        >
          <div class="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center text-2xl font-bold mx-auto mb-6">
            {{ step.number }}
          </div>
          <h3 class="text-xl font-bold uppercase tracking-[-0.5px] text-secondary mb-3">{{ step.title }}</h3>
          <p class="text-sm text-secondary/70 font-body leading-relaxed">{{ step.description }}</p>
        </div>
      </div>
    </div>
  </section>

  <!-- How Bistora Made Food -->
  <section
    class="py-20 md:py-32 bg-accent section-animate"
    :class="sectionClass(2)"
    data-section="2"
  >
    <div class="max-w-[1470px] mx-auto px-6 md:px-10">
      <div class="text-center mb-16">
        <span class="text-sm uppercase tracking-[3px] text-secondary/60 font-body block mb-4">Quality Promise</span>
        <h2 class="text-4xl md:text-[68px] font-bold uppercase leading-[1.05] tracking-[-3px] text-secondary">
          How {{ brandName }} Made Food
        </h2>
      </div>
      <div class="grid md:grid-cols-3 gap-12">
        <div
          v-for="(item, idx) in howMadeFood"
          :key="item.id"
          class="text-center section-animate"
          :class="sectionClass(20 + idx)"
          :data-section="20 + idx"
          :style="{ transitionDelay: `${idx * 150}ms` }"
        >
          <div class="w-24 h-24 mx-auto mb-6 text-secondary">
            <svg v-if="item.id === 1" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
              <circle cx="50" cy="50" r="45" stroke="currentColor" stroke-width="2"/>
              <path d="M35 65 C35 45 50 30 50 30 C50 30 65 45 65 65" stroke="currentColor" stroke-width="2" fill="none"/>
              <line x1="50" y1="30" x2="50" y2="70" stroke="currentColor" stroke-width="2"/>
              <path d="M40 55 Q50 45 60 55" stroke="currentColor" stroke-width="2" fill="none"/>
            </svg>
            <svg v-else-if="item.id === 2" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
              <circle cx="50" cy="50" r="45" stroke="currentColor" stroke-width="2"/>
              <ellipse cx="50" cy="55" rx="25" ry="15" stroke="currentColor" stroke-width="2" fill="none"/>
              <path d="M30 50 Q50 35 70 50" stroke="currentColor" stroke-width="2" fill="none"/>
              <circle cx="45" cy="48" r="3" stroke="currentColor" stroke-width="1.5" fill="none"/>
              <circle cx="55" cy="48" r="3" stroke="currentColor" stroke-width="1.5" fill="none"/>
            </svg>
            <svg v-else viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
              <circle cx="50" cy="50" r="45" stroke="currentColor" stroke-width="2"/>
              <rect x="30" y="35" width="40" height="30" rx="3" stroke="currentColor" stroke-width="2" fill="none"/>
              <path d="M30 45 L70 45" stroke="currentColor" stroke-width="2"/>
              <circle cx="42" cy="52" r="4" stroke="currentColor" stroke-width="1.5" fill="none"/>
              <circle cx="58" cy="52" r="4" stroke="currentColor" stroke-width="1.5" fill="none"/>
            </svg>
          </div>
          <h3 class="text-xl font-bold uppercase tracking-[-0.5px] text-secondary mb-3">{{ item.title }}</h3>
          <p class="text-sm text-secondary/70 font-body leading-relaxed max-w-sm mx-auto">{{ item.description }}</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Our Journey Through Flavor (Timeline) -->
  <section
    class="py-20 md:py-32 bg-white section-animate"
    :class="sectionClass(3)"
    data-section="3"
  >
    <div class="max-w-[1470px] mx-auto px-6 md:px-10">
      <div class="text-center mb-16">
        <span class="text-sm uppercase tracking-[3px] text-secondary/60 font-body block mb-4">Timeline</span>
        <h2 class="text-4xl md:text-[68px] font-bold uppercase leading-[1.05] tracking-[-3px] text-secondary">
          Our Journey Through Flavor
        </h2>
      </div>
      <div class="space-y-16">
        <div
          v-for="(entry, idx) in timeline"
          :key="entry.id"
          class="grid md:grid-cols-2 gap-12 items-center section-animate"
          :class="sectionClass(30 + idx, idx % 2 === 0 ? '-translate-x-8' : 'translate-x-8')"
          :data-section="30 + idx"
          :style="{ transitionDelay: `${idx * 200}ms` }"
        >
          <div :class="idx % 2 === 1 ? 'md:order-2' : ''">
            <img :src="entry.image" :alt="entry.title" class="w-full rounded-2xl" />
          </div>
          <div :class="idx % 2 === 1 ? 'md:order-1' : ''">
            <span class="text-6xl font-bold text-primary/20">{{ entry.year }}</span>
            <h3 class="text-2xl font-bold uppercase tracking-[-1px] text-secondary mt-2 mb-4">{{ entry.title }}</h3>
            <p class="text-secondary/70 font-body leading-relaxed">{{ entry.description }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Team Members -->
  <section
    class="py-20 md:py-32 bg-accent section-animate"
    :class="sectionClass(4)"
    data-section="4"
  >
    <div class="max-w-[1470px] mx-auto px-6 md:px-10">
      <div class="text-center mb-16">
        <span class="text-sm uppercase tracking-[3px] text-secondary/60 font-body block mb-4">Our Team</span>
        <h2 class="text-4xl md:text-[68px] font-bold uppercase leading-[1.05] tracking-[-3px] text-secondary">
          Meet the Team
        </h2>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-3 gap-8">
        <div v-for="member in teamMembers" :key="member.id" class="text-center">
          <div class="w-32 h-32 mx-auto mb-4 clip-flower overflow-hidden">
            <img :src="member.image" :alt="member.name" class="w-full h-full object-cover" />
          </div>
          <h3 class="text-lg font-bold uppercase tracking-[-0.5px] text-secondary">{{ member.name }}</h3>
          <p class="text-sm text-secondary/60 font-body">{{ member.role }}</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Marquee -->
  <div class="marquee-slant-wrapper">
    <div class="marquee-slant bg-primary py-4">
      <div class="marquee-track whitespace-nowrap">
        <span v-for="i in 10" :key="i" class="inline-flex items-center gap-4 mx-8 text-white text-lg md:text-xl uppercase font-bold tracking-wider">
          <Star class="w-4 h-4 fill-white" />
          JOIN OUR TEAM
        </span>
      </div>
    </div>
  </div>

  <!-- Job Openings -->
  <section
    class="py-20 md:py-32 bg-accent section-animate"
    :class="sectionClass(5)"
    data-section="5"
  >
    <div class="max-w-[1470px] mx-auto px-6 md:px-10">
      <div class="text-center mb-16">
        <span class="text-sm uppercase tracking-[3px] text-secondary/60 font-body block mb-4">Careers</span>
        <h2 class="text-4xl md:text-[68px] font-bold uppercase leading-[1.05] tracking-[-3px] text-secondary">
          We're Hiring!
        </h2>
      </div>
      <div class="max-w-3xl mx-auto space-y-4">
        <a
          v-for="job in jobOpenings"
          :key="job.id"
          :href="job.url"
          target="_blank"
          class="flex items-center justify-between bg-white rounded-xl p-6 hover:shadow-card transition-shadow group"
        >
          <span class="text-lg font-bold uppercase tracking-[-0.5px] text-secondary">{{ job.title }}</span>
          <ArrowRight class="w-5 h-5 text-primary group-hover:translate-x-1 transition-transform" />
        </a>
      </div>
    </div>
  </section>

  <!-- Instagram Section -->
  <section
    class="py-20 md:py-32 bg-accent section-animate"
    :class="sectionClass(6)"
    data-section="6"
  >
    <div class="max-w-[1470px] mx-auto px-6 md:px-10 text-center mb-12">
      <span class="text-sm uppercase tracking-[3px] text-secondary/60 font-body block mb-6">Follow Us</span>
      <h2 class="text-4xl md:text-[68px] font-bold uppercase leading-[1.05] tracking-[-3px] text-secondary">
        follow @bistora
      </h2>
    </div>
    <div class="overflow-hidden">
      <div class="marquee-track">
        <div class="flex gap-4" v-for="set in 2" :key="set">
          <div v-for="(img, idx) in instagramImages" :key="`${set}-${idx}`" class="flex-shrink-0">
            <img :src="img" :alt="`Instagram ${idx + 1}`" class="w-48 h-48 md:w-64 md:h-64 object-cover rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Photo Gallery Modal -->
  <div v-if="showGallery && currentImage" class="fixed inset-0 bg-black/75 z-50 flex items-center justify-center">
    <div class="relative max-w-4xl w-full mx-4">
      <button @click="closeGallery" class="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors">
        <X class="w-8 h-8" />
      </button>
      <div class="relative bg-black rounded-lg overflow-hidden">
        <img :src="currentImage.url" :alt="currentImage.caption" class="w-full h-[600px] object-cover">
        <button @click="previousImage" class="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full transition-colors">
          <ChevronLeft class="w-8 h-8" />
        </button>
        <button @click="nextImage" class="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full transition-colors">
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
</template>
