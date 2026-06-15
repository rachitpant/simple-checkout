<script setup lang="ts">
import { ref } from 'vue';
import { Star, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-vue-next';
import { brandName, tagline, heroSubtext, menuItems, testimonials, locations, instagramImages, howMadeFood } from '~/data/bistora';

useHead({
  title: 'Bistora — Bold Flavors, Fresh Every Time',
  meta: [
    { name: 'description', content: tagline },
  ],
});

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

const activeCategory = ref('All menu');
const categories = ['All menu', 'Featured Recipes', 'breakfast', 'dinner', 'dessert', 'lunch'];

const filteredMenu = computed(() => {
  if (activeCategory.value === 'All menu') return menuItems;
  return menuItems.filter(item => item.category === activeCategory.value);
});

// Testimonial scroll
const testimonialContainer = ref<HTMLElement | null>(null);
const scrollTestimonials = (direction: 'left' | 'right') => {
  if (!testimonialContainer.value) return;
  const scrollAmount = 400;
  testimonialContainer.value.scrollBy({
    left: direction === 'left' ? -scrollAmount : scrollAmount,
    behavior: 'smooth',
  });
};
</script>

<template>
  <!-- Hero Section -->
  <section
    class="relative min-h-screen flex items-center justify-center overflow-hidden transition-all duration-700 ease-out"
    :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
  >
    <div class="absolute inset-0">
      <img src="/images/gallery/hero.webp" alt="Bistora Hero" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-black/40"></div>
    </div>
    <div class="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
      <p
        class="text-sm md:text-base uppercase tracking-[4px] mb-6 font-body transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
        style="transition-delay: 200ms"
      >Bold flavors crafted fresh</p>
      <h1
        class="text-6xl md:text-[109px] font-bold uppercase leading-[0.9] tracking-[-5px] mb-8 transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
        style="transition-delay: 400ms"
      >
        MOOD MADE<br>{{ brandName.toUpperCase() }}
      </h1>
      <p
        class="text-base md:text-lg font-body text-white/80 max-w-xl mx-auto mb-10 transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
        style="transition-delay: 600ms"
      >{{ heroSubtext }}</p>
      <div
        class="transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
        style="transition-delay: 800ms"
      >
        <NuxtLink to="/order" class="bistora-btn">
          EXPLORE MENU
          <ArrowRight class="w-5 h-5" />
        </NuxtLink>
      </div>
    </div>
  </section>

  <!-- Quote Section -->
  <section
    class="py-20 md:py-32 bg-accent section-animate"
    :class="sectionClass(0, 'scale-95')"
    data-section="0"
  >
    <div class="max-w-[1470px] mx-auto px-6 md:px-10">
      <div class="flex flex-col md:flex-row items-center gap-8 md:gap-16">
        <!-- Left image -->
        <div class="w-full md:w-1/4 flex-shrink-0">
          <img src="/images/gallery/food-side-1.webp" alt="Fresh food" class="w-full rounded-2xl" />
        </div>
        <!-- Center quote -->
        <div class="flex-1 text-center">
          <h2 class="text-3xl md:text-5xl lg:text-[68px] font-bold uppercase leading-[1.05] tracking-[-3px] text-secondary">
            The people said {{ brandName }} deserves damn great taste, and cleaner processes.
          </h2>
        </div>
        <!-- Right image -->
        <div class="w-full md:w-1/4 flex-shrink-0">
          <img src="/images/gallery/food-side-2.webp" alt="Fresh food" class="w-full rounded-2xl" />
        </div>
      </div>
    </div>
  </section>

  <!-- Marquee: Available for Home Delivery -->
  <div class="marquee-slant-wrapper">
    <div class="marquee-slant bg-primary py-4">
      <div class="marquee-track whitespace-nowrap">
        <span v-for="i in 10" :key="i" class="inline-flex items-center gap-4 mx-8 text-white text-lg md:text-xl uppercase font-bold tracking-wider">
          <Star class="w-4 h-4 fill-white" />
          AVAILABLE FOR HOME DELIVERY
        </span>
      </div>
    </div>
  </div>

  <!-- Menu Section -->
  <section
    class="py-20 md:py-32 bg-accent section-animate"
    :class="sectionClass(1)"
    data-section="1"
  >
    <div class="max-w-[1470px] mx-auto px-6 md:px-10">
      <h2 class="text-4xl md:text-[68px] font-bold uppercase leading-[1.05] tracking-[-3px] text-secondary text-center mb-12">
        our menu
      </h2>

      <!-- Category Tabs -->
      <div class="flex flex-wrap justify-center gap-3 mb-12">
        <button
          v-for="cat in categories"
          :key="cat"
          @click="activeCategory = cat"
          :class="['bistora-tab', activeCategory === cat ? 'active' : '']"
        >
          {{ cat }}
        </button>
      </div>

      <!-- Menu Grid -->
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div
          v-for="(item, idx) in filteredMenu"
          :key="item.id"
          class="bg-white rounded-2xl overflow-hidden shadow-card group section-animate"
          :class="sectionClass(10 + idx)"
          :data-section="10 + idx"
          :style="{ transitionDelay: `${idx * 150}ms` }"
        >
          <div class="relative overflow-hidden">
            <img :src="item.image" :alt="item.name" class="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500" />
          </div>
          <div class="p-6">
            <div class="flex items-center gap-3 mb-3 text-xs text-secondary/60 font-body uppercase tracking-wider">
              <span>{{ item.prepTime }}</span>
              <span class="w-1 h-1 bg-secondary/30 rounded-full"></span>
              <span>{{ item.servings }}</span>
            </div>
            <h3 class="text-xl font-bold uppercase tracking-[-1px] text-secondary mb-2">{{ item.name }}</h3>
            <p class="text-sm text-secondary/70 font-body mb-4">{{ item.description }}</p>
            <div class="flex items-center justify-between">
              <span class="text-2xl font-bold text-primary">${{ item.price }}</span>
              <NuxtLink to="/order" class="bistora-btn !py-2 !px-5 !text-sm">
                Order
                <ArrowRight class="w-4 h-4" />
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Perfect Food CTA Section - Dark BG -->
  <section
    class="relative py-20 md:py-32 overflow-hidden section-animate"
    :class="sectionClass(2, 'scale-95')"
    data-section="2"
  >
    <div class="absolute inset-0">
      <img src="/images/gallery/hero.webp" alt="Background" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-secondary/90"></div>
    </div>
    <div class="relative z-10 max-w-[1470px] mx-auto px-6 md:px-10 text-center">
      <span class="text-sm uppercase tracking-[3px] text-white/60 font-body block mb-6">Crafted With Love</span>
      <h2 class="text-4xl md:text-[68px] font-bold uppercase leading-[1.05] tracking-[-3px] text-white mb-8">
        Perfect food for<br>any occasion
      </h2>
      <NuxtLink to="/order" class="bistora-btn">
        ORDER NOW
        <ArrowRight class="w-5 h-5" />
      </NuxtLink>
    </div>
  </section>

  <!-- How Bistora Made Food -->
  <section
    class="py-20 md:py-32 bg-accent section-animate"
    :class="sectionClass(3)"
    data-section="3"
  >
    <div class="max-w-[1470px] mx-auto px-6 md:px-10">
      <div class="text-center mb-6">
        <span class="text-sm uppercase tracking-[3px] text-secondary/60 font-body">Our Process</span>
      </div>
      <h2 class="text-4xl md:text-[68px] font-bold uppercase leading-[1.05] tracking-[-3px] text-secondary text-center mb-16">
        How {{ brandName }} Made Food
      </h2>
      <div class="grid md:grid-cols-3 gap-12">
        <div
          v-for="(item, idx) in howMadeFood"
          :key="item.id"
          class="text-center section-animate"
          :class="sectionClass(20 + idx)"
          :data-section="20 + idx"
          :style="{ transitionDelay: `${idx * 150}ms` }"
        >
          <!-- SVG Icon -->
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

  <!-- Second Marquee -->
  <div class="marquee-slant-wrapper">
    <div class="marquee-slant-reverse bg-primary py-4">
      <div class="marquee-track-reverse whitespace-nowrap">
        <span v-for="i in 10" :key="i" class="inline-flex items-center gap-4 mx-8 text-white text-lg md:text-xl uppercase font-bold tracking-wider">
          <Star class="w-4 h-4 fill-white" />
          FRESH INGREDIENTS DAILY
        </span>
      </div>
    </div>
  </div>

  <!-- Testimonials Section -->
  <section
    class="py-20 md:py-32 bg-accent section-animate"
    :class="sectionClass(4)"
    data-section="4"
  >
    <div class="max-w-[1470px] mx-auto px-6 md:px-10">
      <h2 class="text-4xl md:text-[68px] font-bold uppercase leading-[1.05] tracking-[-3px] text-secondary text-center mb-16">
        Good folks that already love {{ brandName.toLowerCase() }}
      </h2>

      <!-- Scroll Container -->
      <div class="relative">
        <div ref="testimonialContainer" class="testimonial-scroll">
          <div
            v-for="t in testimonials"
            :key="t.id"
            class="min-w-[350px] md:min-w-[420px] bg-white rounded-2xl p-8 scroll-snap-start flex-shrink-0"
          >
            <!-- Stars -->
            <div class="flex gap-1 mb-4">
              <Star v-for="s in t.rating" :key="s" class="w-5 h-5 fill-primary text-primary" />
            </div>
            <h4 class="text-lg font-bold uppercase tracking-[-0.5px] text-secondary mb-3">{{ t.title }}</h4>
            <p class="text-sm text-secondary/70 font-body leading-relaxed mb-6">"{{ t.quote }}"</p>
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 clip-flower overflow-hidden flex-shrink-0">
                <img :src="t.avatar" :alt="t.name" class="w-full h-full object-cover" />
              </div>
              <span class="font-bold uppercase text-secondary text-sm">— {{ t.name }}</span>
            </div>
          </div>
        </div>
        <!-- Navigation Arrows -->
        <div class="flex justify-center gap-3 mt-8">
          <button @click="scrollTestimonials('left')" class="w-12 h-12 rounded-full border-2 border-secondary flex items-center justify-center hover:bg-secondary hover:text-white transition-colors">
            <ChevronLeft class="w-5 h-5" />
          </button>
          <button @click="scrollTestimonials('right')" class="w-12 h-12 rounded-full border-2 border-secondary flex items-center justify-center hover:bg-secondary hover:text-white transition-colors">
            <ChevronRight class="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  </section>

  <!-- Locations Section -->
  <section
    class="py-20 md:py-32 bg-accent section-animate"
    :class="sectionClass(5)"
    data-section="5"
  >
    <div class="max-w-[1470px] mx-auto px-6 md:px-10 space-y-8">
      <div v-for="loc in locations" :key="loc.id" class="flex flex-col md:flex-row bg-white rounded-2xl overflow-hidden shadow-card">
        <div class="md:w-1/2">
          <img :src="loc.image" :alt="loc.name" class="w-full h-72 md:h-full object-cover" />
        </div>
        <div class="md:w-1/2 p-8 md:p-12 flex flex-col justify-between">
          <div>
            <h2 class="text-3xl md:text-[48px] font-bold uppercase leading-[1.05] tracking-[-2px] text-secondary mb-4">
              we are in {{ loc.name.toLowerCase() }}
            </h2>
            <div class="flex items-center gap-2 mb-2">
              <p class="text-secondary/70 font-body text-sm">{{ loc.address }}</p>
              <img v-if="loc.tag" src="/images/gallery/tag-2.png" alt="tag" class="w-10 h-10" />
            </div>
            <p class="text-secondary/70 font-body text-sm">Phone: <a :href="`tel:${loc.phone.replace(/\\s/g, '')}`" class="text-primary hover:text-primary-dark">{{ loc.phone }}</a></p>
          </div>
          <div class="mt-6">
            <a href="#" class="bistora-btn-outline">
              explore locations
              <ArrowRight class="w-5 h-5" />
            </a>
          </div>
        </div>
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
    <!-- Instagram Image Marquee -->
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
</template>
