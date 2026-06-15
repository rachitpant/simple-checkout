<script setup lang="ts">
import {
  rooms,
  heroRoom,
  features,
  experienceSlides,
  accommodations,
  signatureExperiences,
  testimonial,
  stats,
  blogPosts,
  galleryImages,
  amenities,
} from '~/data/graandline';

useHead({
  title: 'Graandline | Fine Dining Vancouver',
  meta: [
    { name: 'description', content: 'Experience timeless fine dining at Graandline, Vancouver. Chef\'s tasting menus, private dining, and an unforgettable à la carte experience.' },
  ],
});

// Experience carousel state
const currentExperienceSlide = ref(0);
let experienceInterval: ReturnType<typeof setInterval> | null = null;

const goToExperienceSlide = (index: number) => {
  currentExperienceSlide.value = index;
  resetExperienceInterval();
};

const nextExperienceSlide = () => {
  currentExperienceSlide.value = (currentExperienceSlide.value + 1) % experienceSlides.length;
};

const resetExperienceInterval = () => {
  if (experienceInterval) clearInterval(experienceInterval);
  experienceInterval = setInterval(nextExperienceSlide, 5000);
};

// Signature experiences tab state
const activeSignatureTab = ref(0);

// Rooms carousel (slider-based)
const currentRoomSlide = ref(0);
const nextRoomSlide = () => {
  if (currentRoomSlide.value < rooms.length - 1) {
    currentRoomSlide.value++;
  }
};
const prevRoomSlide = () => {
  if (currentRoomSlide.value > 0) {
    currentRoomSlide.value--;
  }
};

// Feature icon mapping
const featureIconMap: Record<string, string> = {
  elegance: '/images/graandline/icon-group-11.svg',
  hospitality: '/images/graandline/icon-laundry.svg',
  dining: '/images/graandline/icon-room-service.svg',
  wellness: '/images/graandline/icon-lotus.svg',
};

// Scroll reveal animations
const { heroLoaded, heroContentLoaded, sectionClass, elementClass, elementDelay } = useScrollReveal();

onMounted(() => {
  resetExperienceInterval();
});

onUnmounted(() => {
  if (experienceInterval) clearInterval(experienceInterval);
});
</script>

<template>
  <!-- ============================================ -->
  <!-- 1. HERO SECTION -->
  <!-- ============================================ -->
  <section
    class="relative min-h-screen flex items-end overflow-hidden transition-all duration-700 ease-out"
    :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
    :style="{ backgroundImage: 'url(/images/graandline/hero-bg.png)', backgroundSize: 'cover', backgroundPosition: 'center' }"
  >
    <!-- Top gradient overlay -->
    <div class="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-transparent" />
    <!-- Bottom gradient overlay -->
    <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

    <div class="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-12 flex flex-col pt-48 pb-5 mt-auto">
      <!-- Content row: Text + Room card -->
      <div class="flex flex-col lg:flex-row items-end justify-between gap-12">
        <!-- Left side: Text content -->
        <div class="max-w-2xl">
          <p
            class="text-accent-light uppercase text-base tracking-widest mb-6 transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
            style="transition-delay: 100ms"
          >A Table for Every Occasion</p>
          <h1
            class="hero-title text-accent-light text-6xl md:text-7xl lg:text-[88px] mb-6 transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
            style="transition-delay: 300ms"
          >
            Experience Timeless Luxury
          </h1>
          <p
            class="text-accent-light/80 text-lg leading-relaxed max-w-lg transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
            style="transition-delay: 500ms"
          >
            Experience mornings kissed by sunlight and evenings painted in peace. Find your escape where elegance feels effortless.
          </p>
        </div>

        <!-- Right side: Room card -->
        <NuxtLink
          :to="`/rooms/${heroRoom.slug}`"
          class="hidden lg:flex flex-col w-[430px] rounded-3xl bg-black/10 backdrop-blur-[12px] border border-[rgba(218,181,120,0.25)] p-6 gap-4 transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
          style="transition-delay: 600ms"
        >
          <!-- Room card image -->
          <div class="w-full h-[200px] rounded-2xl overflow-hidden">
            <img
              :src="heroRoom.image"
              :alt="heroRoom.name"
              class="w-full h-full object-cover"
            >
          </div>
          <!-- Room card content -->
          <div class="flex flex-col gap-8">
            <div>
              <h2 class="font-display text-[#FAEDDD] text-[36px] leading-[1.4] tracking-[-1px] uppercase">{{ heroRoom.name }}</h2>
              <p class="text-[#FAEDDD] text-base">{{ heroRoom.description }}</p>
            </div>
            <div class="flex flex-col gap-2">
              <div class="flex items-center gap-2">
                <img v-for="n in 5" :key="n" src="/images/graandline/star-icon.svg" alt="Star" class="w-4 h-4">
              </div>
              <div class="flex items-end justify-between gap-2">
                <div class="flex items-center gap-1.5">
                  <p class="text-[#FAEDDD] text-2xl tracking-[-0.5px] uppercase">From</p>
                  <p class="text-[#FAEDDD] text-2xl tracking-[-0.5px] uppercase">{{ heroRoom.price }}</p>
                </div>
                <p class="text-[#FAEDDD] text-sm">235 Reviews</p>
              </div>
            </div>
          </div>
        </NuxtLink>
      </div>

      <!-- Decorative hero line - spans full container width below content -->
      <img
        src="/images/graandline/hero-line.svg"
        alt="Decorative line"
        class="w-full mt-8 transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-70 translate-y-0' : 'opacity-0 translate-y-6'"
        style="transition-delay: 700ms"
      >
    </div>
  </section>

  <!-- ============================================ -->
  <!-- 2. ELEGANCE SECTION -->
  <!-- ============================================ -->
  <section class="relative bg-accent py-[120px] overflow-hidden section-animate" :class="sectionClass(0)" data-section="0">
    <!-- Decorative background lines and circles -->
    <div class="absolute inset-0 pointer-events-none">
      <div class="relative max-w-[1320px] mx-auto h-full border-x border-[#e1c8c8]">
        <!-- Center vertical line -->
        <div class="absolute left-1/2 top-0 bottom-0 w-px bg-[#e1c8c8]" />
        <!-- Large center circle -->
        <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[715px] h-[715px] rounded-full border border-[#e1c8c8]">
          <div class="absolute top-1/2 left-0 right-0 h-px bg-[#e1c8c8]" />
        </div>
        <!-- Small left circle (half visible) -->
        <div class="absolute top-0 -left-[150px] w-[300px] h-[300px] rounded-full border border-[#e1c8c8]">
          <div class="absolute top-1/2 left-0 right-0 h-px bg-[#e1c8c8]" />
          <div class="absolute left-1/2 top-0 bottom-0 w-px bg-[#e1c8c8]" />
        </div>
        <!-- Small right circle (half visible) -->
        <div class="absolute bottom-[200px] -right-[150px] w-[300px] h-[300px] rounded-full border border-[#e1c8c8]">
          <div class="absolute top-1/2 left-0 right-0 h-px bg-[#e1c8c8]" />
          <div class="absolute left-1/2 top-0 bottom-0 w-px bg-[#e1c8c8]" />
        </div>
      </div>
    </div>

    <div class="relative z-10 max-w-[1320px] mx-auto px-6 md:px-12 flex flex-col gap-20">
      <!-- Centered heading -->
      <div class="flex flex-col items-center" :class="elementClass(0, 0)" :style="elementDelay(0)">
        <h2 class="section-heading text-4xl md:text-5xl lg:text-[68px] leading-[1.2] max-w-[1000px] text-center">
          Every corner of our hotel is designed to reflect elegance
        </h2>
      </div>

      <!-- Content row: Image left, Text+Image right -->
      <div class="flex flex-col lg:flex-row gap-[60px] justify-between">
        <!-- Left: Large image -->
        <div class="lg:w-1/2" :class="elementClass(0, 200)" :style="elementDelay(200)">
          <img
            src="/images/graandline/elegance-section.png"
            alt="Hotel elegance"
            class="w-full h-[500px] lg:h-[772px] object-cover"
          >
        </div>

        <!-- Right: Text + button + smaller image -->
        <div class="lg:w-[45%] flex flex-col justify-end gap-[60px]">
          <!-- Text content + button -->
          <div class="flex flex-col gap-10" :class="elementClass(0, 400)" :style="elementDelay(400)">
            <div class="flex flex-col gap-4">
              <p class="font-display text-primary-800 text-2xl uppercase tracking-[-0.5px]">Unforgettable Experiences</p>
              <p class="text-black/60 text-lg leading-relaxed">
                Whether you're here for a tranquil escape or a grand celebration, we ensure every moment feels exceptional, curated with care and attention to the finest details.
              </p>
            </div>
            <NuxtLink to="/about" class="btn-learn-more self-start">
              Learn more
            </NuxtLink>
          </div>

          <!-- Second image -->
          <img
            src="/images/graandline/elegance-secondary.png"
            alt="Hotel elegance detail"
            class="w-full h-[280px] lg:h-[352px] object-cover"
            :class="elementClass(0, 600)"
            :style="elementDelay(600)"
          >
        </div>
      </div>
    </div>
  </section>

  <!-- ============================================ -->
  <!-- 3. DISCOVER ROOMS CAROUSEL -->
  <!-- ============================================ -->
  <section class="relative bg-accent pb-[120px] overflow-hidden section-animate" :class="sectionClass(1)" data-section="1">
    <!-- Decorative background lines and circles -->
    <div class="absolute inset-0 pointer-events-none">
      <div class="relative max-w-[1320px] mx-auto h-full border-x border-[#e1c8c8]">
        <!-- Center vertical line -->
        <div class="absolute left-1/2 top-0 bottom-0 w-px bg-[#e1c8c8]" />
        <!-- Top center circle with crosshairs -->
        <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-[300px] rounded-full border border-[#e1c8c8]">
          <div class="absolute top-1/2 left-0 right-0 h-px bg-[#e1c8c8]" />
          <div class="absolute left-1/2 top-0 bottom-0 w-px bg-[#e1c8c8]" />
        </div>
        <!-- Small left circle (half visible) -->
        <div class="absolute top-0 -left-[150px] w-[300px] h-[300px] rounded-full border border-[#e1c8c8]">
          <div class="absolute top-1/2 left-0 right-0 h-px bg-[#e1c8c8]" />
          <div class="absolute left-1/2 top-0 bottom-0 w-px bg-[#e1c8c8]" />
        </div>
        <!-- Small right circle (lower) -->
        <div class="absolute -right-[150px] w-[300px] h-[300px] rounded-full border border-[#e1c8c8]" style="top: 729px">
          <div class="absolute top-1/2 left-0 right-0 h-px bg-[#e1c8c8]" />
          <div class="absolute left-1/2 top-0 bottom-0 w-px bg-[#e1c8c8]" />
        </div>
      </div>
    </div>

    <div class="relative z-10 max-w-[1320px] mx-auto px-6 md:px-[30px] flex flex-col gap-[100px] pt-6">
      <!-- Centered heading + subtitle -->
      <div class="flex flex-col items-center gap-4 max-w-[715px] mx-auto" :class="elementClass(1, 0)" :style="elementDelay(0)">
        <h2 class="section-heading text-4xl md:text-5xl lg:text-[68px] leading-[1.2] text-center">
          Discover Our Dining Experiences
        </h2>
        <p class="text-body text-center text-base">
          Step into a world where calm meets sophistication. Every moment whispers serenity, wrapped in timeless beauty.
        </p>
      </div>

      <!-- Slider -->
      <div class="relative" :class="elementClass(1, 200)" :style="elementDelay(200)">
        <!-- Slider mask - 80% width with visible overflow for adjacent slides -->
        <div class="mx-auto overflow-visible" style="width: 80%;">
          <div
            class="flex transition-transform duration-700 ease-in-out"
            :style="{ transform: `translateX(-${currentRoomSlide * 100}%)` }"
          >
            <div
              v-for="(room, index) in rooms"
              :key="room.slug"
              class="w-full flex-shrink-0 px-1 transition-transform duration-700 ease-in-out origin-center"
              :style="{ transform: index === currentRoomSlide ? 'scale(1)' : 'scale(0.7)' }"
            >
              <div class="relative overflow-hidden cursor-pointer" @click="currentRoomSlide = index">
                <!-- Room image -->
                <img :src="room.image" :alt="room.name" class="w-full h-[560px] object-cover">
                <!-- Dark gradient overlay -->
                <img
                  src="/images/graandline/room-overlay.png"
                  alt=""
                  class="absolute bottom-0 left-0 w-full h-[82%] object-fill pointer-events-none"
                >
                <!-- Content - slides down when inactive -->
                <div
                  class="absolute bottom-0 left-0 w-full flex flex-col items-center gap-6 px-5 pb-8 z-[2] transition-transform duration-700 ease-in-out"
                  :style="{ transform: index === currentRoomSlide ? 'translateY(0)' : 'translateY(100%)' }"
                >
                  <div class="flex flex-col items-center gap-1">
                    <!-- Star rating -->
                    <div class="flex gap-2">
                      <img v-for="n in 5" :key="n" src="/images/graandline/star-icon.svg" alt="Star" class="w-4 h-4">
                    </div>
                    <h3 class="font-display text-[#FAEDDD] text-[36px] uppercase tracking-[-1px] leading-[1.4]">{{ room.name }}</h3>
                  </div>
                  <p class="text-[#FAEDDD] text-base">{{ room.description }}</p>
                  <!-- Feature list -->
                  <div class="flex flex-wrap justify-center gap-4">
                    <div class="flex items-center gap-2">
                      <img src="/images/graandline/icon-full-size.svg" alt="Size" class="w-6 h-6">
                      <span class="text-[#FAEDDD] text-lg">{{ room.size }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <img src="/images/graandline/icon-mountain.svg" alt="View" class="w-6 h-6">
                      <span class="text-[#FAEDDD] text-lg">{{ room.view }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <img src="/images/graandline/icon-bed.svg" alt="Bed" class="w-5 h-5">
                      <span class="text-[#FAEDDD] text-lg">{{ room.bed }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <img src="/images/graandline/icon-sale.svg" alt="Price" class="w-6 h-6">
                      <span class="text-[#FAEDDD] text-lg">{{ room.price }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Left arrow (hidden on first slide) -->
        <button
          v-show="currentRoomSlide > 0"
          class="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-[100px] h-[100px] rounded-full bg-gold flex items-center justify-center hover:bg-gold-dark transition-all duration-300"
          @click="prevRoomSlide"
          aria-label="Previous room"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-primary-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <!-- Right arrow (hidden on last slide) -->
        <button
          v-show="currentRoomSlide < rooms.length - 1"
          class="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-[100px] h-[100px] rounded-full bg-gold flex items-center justify-center hover:bg-gold-dark transition-all duration-300"
          @click="nextRoomSlide"
          aria-label="Next room"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-primary-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <!-- CTA section -->
      <div class="flex flex-col items-center gap-10 max-w-[862px] mx-auto" :class="elementClass(1, 400)" :style="elementDelay(400)">
        <h3 class="font-display text-primary-800 text-[36px] uppercase tracking-[-1px] leading-[1.4] text-center">
          Experience timeless sophistication in our chef-curated dining menus.
        </h3>
        <NuxtLink to="/order" class="btn-learn-more">
          Learn more
        </NuxtLink>
      </div>
    </div>
  </section>

  <!-- ============================================ -->
  <!-- 4. DETAILS SECTION -->
  <!-- ============================================ -->
  <section class="bg-[#faeddd] py-8 section-animate" :class="sectionClass(2)" data-section="2">
    <div class="max-w-[1320px] mx-auto px-[30px]">
      <div class="flex flex-col gap-[80px]">
        <!-- Top SVG separator -->
        <img
          src="/images/graandline/section-top-border.svg"
          alt=""
          class="w-full -mb-[4%]"
        >

        <!-- Title area with decorative circle -->
        <div class="relative flex flex-col items-center gap-4 max-w-[715px] mx-auto text-center" :class="elementClass(2, 0)" :style="elementDelay(0)">
          <!-- Decorative circle with crosshairs -->
          <div class="absolute top-0 left-1/2 -translate-x-1/2 -mt-[30px] w-[300px] h-[300px] rounded-full border border-[#e1c8c8] flex items-center justify-center pointer-events-none">
            <div class="absolute top-1/2 left-0 right-0 h-px bg-[#e1c8c8]" />
            <div class="absolute left-1/2 top-0 bottom-0 w-px bg-[#e1c8c8]" />
          </div>
          <h2 class="section-heading text-4xl md:text-5xl lg:text-[68px] leading-[1.2] relative z-[2]">
            Because Every Detail Matters
          </h2>
          <p class="text-body text-base max-w-[515px] relative z-[2]">
            Breathe in the essence of paradise. Let nature's grace surround you with comfort and pure tranquility.
          </p>
        </div>

        <!-- Feature grid: 7-column layout (2-3-2) -->
        <div class="hidden lg:grid grid-cols-7 gap-6">
          <!-- Left column: 2 stacked cards -->
          <div class="col-span-2 flex flex-col gap-6">
            <div class="flex-1 flex flex-col items-center gap-4 bg-accent py-[80px] px-[40px] text-center" :class="elementClass(2, 150)" :style="elementDelay(150)">
              <img :src="featureIconMap['elegance']" alt="Unmatched Elegance" class="w-[94px] h-[94px]">
              <div class="flex flex-col items-center gap-2 max-w-[202px]">
                <p class="font-display text-black text-2xl uppercase tracking-[-0.5px] leading-[1.4]">Unmatched Elegance</p>
                <p class="text-body text-base">Every guest is unique — and so is our approach.</p>
              </div>
            </div>
            <div class="flex-1 flex flex-col items-center gap-4 bg-accent py-[80px] px-[40px] text-center" :class="elementClass(2, 300)" :style="elementDelay(300)">
              <img :src="featureIconMap['hospitality']" alt="Personalized Hospitality" class="w-[100px] h-[100px]">
              <div class="flex flex-col items-center gap-2 max-w-[202px]">
                <p class="font-display text-black text-2xl uppercase tracking-[-0.5px] leading-[1.4]">Personalized Hospitality</p>
                <p class="text-body text-base">Every touch is thoughtful — and made to inspire.</p>
              </div>
            </div>
          </div>

          <!-- Center image: spans 3 columns -->
          <div class="col-span-3 overflow-hidden" :class="elementClass(2, 200, 'scale-95')" :style="elementDelay(200)">
            <img
              src="/images/graandline/details-image.png"
              alt="Hotel detail"
              class="w-full h-full object-cover"
            >
          </div>

          <!-- Right column: 2 stacked cards -->
          <div class="col-span-2 flex flex-col gap-6">
            <div class="flex-1 flex flex-col items-center gap-4 bg-accent py-[80px] px-[40px] text-center" :class="elementClass(2, 350)" :style="elementDelay(350)">
              <img :src="featureIconMap['dining']" alt="World-Class Dining" class="w-[100px] h-[100px]">
              <div class="flex flex-col items-center gap-2 max-w-[202px]">
                <p class="font-display text-black text-2xl uppercase tracking-[-0.5px] leading-[1.4]">World-Class Dining</p>
                <p class="text-body text-base">Every space tells a story — and yours begins here.</p>
              </div>
            </div>
            <div class="flex-1 flex flex-col items-center gap-4 bg-accent py-[80px] px-[40px] text-center" :class="elementClass(2, 500)" :style="elementDelay(500)">
              <img :src="featureIconMap['wellness']" alt="Serenity & Wellness" class="w-[100px] h-[100px]">
              <div class="flex flex-col items-center gap-2 max-w-[202px]">
                <p class="font-display text-black text-2xl uppercase tracking-[-0.5px] leading-[1.4]">Serenity & Wellness</p>
                <p class="text-body text-base">Every moment is special — and crafted just for you.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Mobile fallback: simple stack -->
        <div class="lg:hidden flex flex-col gap-6">
          <div
            v-for="feature in features"
            :key="feature.title"
            class="flex flex-col items-center gap-4 bg-accent py-[60px] px-[30px] text-center"
          >
            <img :src="featureIconMap[feature.icon]" :alt="feature.title" class="w-[80px] h-[80px]">
            <div class="flex flex-col items-center gap-2">
              <p class="font-display text-black text-xl uppercase tracking-[-0.5px] leading-[1.4]">{{ feature.title }}</p>
              <p class="text-body text-base">{{ feature.description }}</p>
            </div>
          </div>
          <img src="/images/graandline/details-image.png" alt="Hotel detail" class="w-full h-[400px] object-cover">
        </div>

        <!-- Bottom tagline -->
        <h3 class="font-display text-primary-800 text-[36px] uppercase tracking-[-1px] leading-[1.4] text-center max-w-[636px] mx-auto" :class="elementClass(2, 600)" :style="elementDelay(600)">
          We believe true luxury is found in the details.
        </h3>

        <!-- Bottom SVG separator -->
        <img
          src="/images/graandline/section-bottom-border.svg"
          alt=""
          class="w-full -mt-[4%]"
        >
      </div>
    </div>
  </section>

  <!-- ============================================ -->
  <!-- 5. EXPERIENCE CAROUSEL -->
  <!-- ============================================ -->
  <section class="relative bg-black section-animate" :class="sectionClass(3)" data-section="3">
    <!-- Full-bleed image slides -->
    <div class="relative h-[600px] md:h-[700px] overflow-hidden">
      <div
        v-for="(slide, index) in experienceSlides"
        :key="index"
        class="absolute inset-0 transition-opacity duration-1000"
        :class="currentExperienceSlide === index ? 'opacity-100 z-10' : 'opacity-0 z-0'"
      >
        <img
          :src="slide.image"
          :alt="slide.title"
          class="w-full h-full object-cover"
        >
        <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <!-- Text overlay -->
        <div class="absolute bottom-20 left-6 md:left-12 z-20 max-w-lg">
          <h4 class="font-display text-accent-light text-2xl md:text-3xl mb-3">{{ slide.title }}</h4>
          <p class="text-accent-light/80 text-sm md:text-base leading-relaxed">{{ slide.description }}</p>
        </div>
      </div>
    </div>

    <!-- Next button -->
    <button
      class="absolute right-6 md:right-12 top-1/2 -translate-y-1/2 z-30 w-12 h-12 bg-gold text-primary-800 flex items-center justify-center hover:bg-gold-dark transition-colors"
      @click="nextExperienceSlide"
      aria-label="Next slide"
    >
      <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    </button>

    <!-- Dot navigation -->
    <div class="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-3">
      <button
        v-for="(_, index) in experienceSlides"
        :key="index"
        class="w-3 h-3 rounded-full transition-all duration-300"
        :class="currentExperienceSlide === index ? 'bg-gold w-8' : 'bg-white/40 hover:bg-white/60'"
        @click="goToExperienceSlide(index)"
        :aria-label="`Show slide ${index + 1} of ${experienceSlides.length}`"
      />
    </div>

    <!-- Amenity labels -->
    <div class="absolute bottom-6 right-6 md:right-12 z-30 flex gap-6">
      <h4
        v-for="amenity in amenities"
        :key="amenity.title"
        class="font-display text-accent-light text-sm md:text-base"
      >
        {{ amenity.title }}
      </h4>
    </div>
  </section>

  <!-- ============================================ -->
  <!-- 6. ACCOMMODATIONS GRID -->
  <!-- ============================================ -->
  <section class="bg-primary-800 py-8 section-animate" :class="sectionClass(4)" data-section="4">
    <div class="max-w-[1320px] mx-auto px-[30px]">
      <div class="flex flex-col gap-[80px]">
        <!-- Top SVG separator -->
        <img
          src="/images/graandline/accommodations-top-border.svg"
          alt=""
          class="w-full -mb-[4%]"
        >

        <!-- Title area with decorative circle -->
        <div class="relative flex flex-col items-center gap-4 max-w-[715px] mx-auto text-center z-[5]" :class="elementClass(4, 0)" :style="elementDelay(0)">
          <!-- Decorative circle with crosshairs -->
          <div class="absolute top-0 left-1/2 -translate-x-1/2 -mt-[8%] w-[350px] h-[350px] rounded-full border border-[#e1c8c8] opacity-30 pointer-events-none flex items-center justify-center">
            <div class="absolute top-1/2 left-0 right-0 h-px bg-[#e1c8c8]" />
            <div class="absolute left-1/2 top-0 bottom-0 w-px bg-[#e1c8c8]" />
          </div>
          <h2 class="section-heading !text-[#faeddd] text-4xl md:text-5xl lg:text-[68px] leading-[1.2] relative z-[2]">
            Our Dining Spaces
          </h2>
          <p class="text-[#f8f2ed]/80 text-base max-w-[515px] relative z-[2]">
            From intimate chef's counter seats to grand private dining salons — every space is crafted for the extraordinary.
          </p>
        </div>

        <!-- Accommodations grid: 3 columns, first card spans 2 rows -->
        <div class="hidden lg:grid grid-cols-3 gap-6" style="grid-template-rows: 439px 439px;">
          <!-- Card 1: Premier Room (tall, spans 2 rows) -->
          <div class="group relative row-span-2 overflow-hidden cursor-pointer" :class="elementClass(4, 150)" :style="elementDelay(150)">
            <img
              :src="accommodations[0].image"
              :alt="accommodations[0].name"
              class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            >
            <img
              src="/images/graandline/room-overlay.png"
              alt=""
              class="absolute bottom-0 left-0 w-full h-[70%] object-cover z-[2] pointer-events-none"
            >
            <div class="absolute bottom-0 left-0 w-full z-[5] flex flex-col gap-6 px-8 pb-10">
              <div class="flex gap-2">
                <img v-for="n in 5" :key="n" src="/images/graandline/star-icon.svg" alt="Star" class="w-4 h-4">
              </div>
              <div class="flex flex-col gap-2">
                <h2 class="font-display text-[#faeddd] text-2xl uppercase tracking-[-0.5px] leading-[1.4]">{{ accommodations[0].name }}</h2>
                <p class="text-[#f8f2ed]/75 text-sm leading-relaxed">{{ accommodations[0].details }}</p>
              </div>
            </div>
          </div>

          <!-- Cards 2-5: Regular size -->
          <div
            v-for="(accommodation, index) in accommodations.slice(1)"
            :key="index"
            class="group relative overflow-hidden cursor-pointer"
            :class="elementClass(4, 250 + index * 100)"
            :style="elementDelay(250 + index * 100)"
          >
            <img
              :src="accommodation.image"
              :alt="accommodation.name"
              class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            >
            <img
              src="/images/graandline/room-overlay.png"
              alt=""
              class="absolute bottom-0 left-0 w-full h-[70%] object-cover z-[2] pointer-events-none"
            >
            <div class="absolute bottom-0 left-0 w-full z-[5] flex flex-col gap-6 px-8 pb-10">
              <div class="flex gap-2">
                <img v-for="n in 5" :key="n" src="/images/graandline/star-icon.svg" alt="Star" class="w-4 h-4">
              </div>
              <div class="flex flex-col gap-2">
                <h2 class="font-display text-[#faeddd] text-2xl uppercase tracking-[-0.5px] leading-[1.4]">{{ accommodation.name }}</h2>
                <p class="text-[#f8f2ed]/75 text-sm leading-relaxed">{{ accommodation.details }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Mobile fallback: simple stack -->
        <div class="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div
            v-for="(accommodation, index) in accommodations"
            :key="index"
            class="group relative h-[350px] overflow-hidden cursor-pointer"
          >
            <img
              :src="accommodation.image"
              :alt="accommodation.name"
              class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            >
            <img
              src="/images/graandline/room-overlay.png"
              alt=""
              class="absolute bottom-0 left-0 w-full h-[70%] object-cover z-[2] pointer-events-none"
            >
            <div class="absolute bottom-0 left-0 w-full z-[5] flex flex-col gap-4 px-6 pb-8">
              <div class="flex gap-2">
                <img v-for="n in 5" :key="n" src="/images/graandline/star-icon.svg" alt="Star" class="w-4 h-4">
              </div>
              <div class="flex flex-col gap-1">
                <h2 class="font-display text-[#faeddd] text-xl uppercase tracking-[-0.5px] leading-[1.4]">{{ accommodation.name }}</h2>
                <p class="text-[#f8f2ed]/75 text-xs">{{ accommodation.details }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom tagline -->
        <h2 class="font-display text-[#faeddd] text-[36px] uppercase tracking-[-1px] leading-[1.4] text-center max-w-[822px] mx-auto" :class="elementClass(4, 700)" :style="elementDelay(700)">
          Experience a collection of rooms and suites for ultimate indulgence.
        </h2>

        <!-- Bottom SVG separator -->
        <img
          src="/images/graandline/accommodations-bottom-border.svg"
          alt=""
          class="w-full -mt-[4%]"
        >
      </div>
    </div>
  </section>

  <!-- ============================================ -->
  <!-- 7. STATS SECTION -->
  <!-- ============================================ -->
  <section class="relative py-[120px] px-[30px] section-animate" :class="sectionClass(5)" data-section="5">
    <!-- Decorative border elements -->
    <div class="absolute inset-0 pointer-events-none hidden lg:block">
      <!-- Left & right vertical border lines -->
      <div class="absolute top-0 bottom-0 left-1/2 -translate-x-[660px] w-px bg-[#e1c8c8]" />
      <div class="absolute top-0 bottom-0 right-1/2 translate-x-[660px] w-px bg-[#e1c8c8]" />
      <!-- Center vertical line -->
      <div class="absolute top-0 bottom-0 left-1/2 -translate-x-px w-px bg-[#e1c8c8]" />
      <!-- Large circle at top center -->
      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[632px] h-[632px] rounded-full border border-[#e1c8c8]">
        <!-- Horizontal crosshair line through circle center -->
        <div class="absolute top-1/2 left-0 w-full h-px bg-[#e1c8c8]" />
      </div>
    </div>

    <!-- Two-column layout -->
    <div class="max-w-[1320px] mx-auto">
      <div class="hidden lg:flex flex-row justify-between gap-[60px]">
        <!-- Left: Image -->
        <div class="w-[660px] shrink-0 relative z-10" :class="elementClass(5, 0)" :style="elementDelay(0)">
          <img
            src="/images/graandline/stats-image.png"
            alt="Luxury resort interior"
            class="w-full h-[700px] object-cover"
          >
        </div>

        <!-- Right: Text + Stats -->
        <div class="flex flex-col justify-center gap-[60px]">
          <!-- Heading group -->
          <div class="flex flex-col gap-6" :class="elementClass(5, 200)" :style="elementDelay(200)">
            <h2 class="section-heading text-[68px] leading-[1.2]">
              Crafted With Perfection
            </h2>
            <p class="text-body text-base leading-[1.6] max-w-[515px]">
              Every stay with us is more than just a visit — it's a journey of refined hospitality, comfort, and care. From personalized service.
            </p>
          </div>

          <!-- Stats grid -->
          <div class="grid grid-cols-[210px_210px] gap-6">
            <div v-for="(stat, index) in stats" :key="stat.label" :class="elementClass(5, 350 + index * 100)" :style="elementDelay(350 + index * 100)">
              <h3 class="font-display text-primary-800 text-[78px] leading-[1.15] tracking-[-2px] uppercase">{{ stat.value }}</h3>
              <p class="text-black text-[20px] font-medium mt-1">{{ stat.label }}</p>
              <p class="text-body text-[14px] mt-1">{{ stat.description }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Mobile fallback -->
      <div class="lg:hidden flex flex-col gap-12">
        <div class="text-center">
          <h2 class="section-heading text-4xl md:text-5xl leading-tight mb-4">
            Crafted With Perfection
          </h2>
          <p class="text-body max-w-md mx-auto">
            Every stay with us is more than just a visit — it's a journey of refined hospitality, comfort, and care. From personalized service.
          </p>
        </div>
        <img
          src="/images/graandline/stats-image.png"
          alt="Luxury resort interior"
          class="w-full h-[400px] object-cover"
        >
        <div class="grid grid-cols-2 gap-8">
          <div v-for="stat in stats" :key="stat.label" class="text-center">
            <h3 class="font-display text-primary-800 text-5xl md:text-6xl tracking-[-2px] uppercase">{{ stat.value }}</h3>
            <p class="text-black text-lg font-medium mt-1">{{ stat.label }}</p>
            <p class="text-body text-sm mt-1">{{ stat.description }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ============================================ -->
  <!-- 8. SIGNATURE EXPERIENCES -->
  <!-- ============================================ -->
  <section class="relative pb-[120px] px-[30px] section-animate" :class="sectionClass(6)" data-section="6">
    <!-- Decorative border elements -->
    <div class="absolute inset-0 pointer-events-none hidden lg:block">
      <!-- Left & right vertical border lines -->
      <div class="absolute top-0 bottom-0 left-1/2 -translate-x-[660px] w-px bg-[#e1c8c8]" />
      <div class="absolute top-0 bottom-0 right-1/2 translate-x-[660px] w-px bg-[#e1c8c8]" />
      <!-- Center vertical line -->
      <div class="absolute top-0 bottom-0 left-1/2 -translate-x-px w-px bg-[#e1c8c8]" />
      <!-- Large circle at bottom center -->
      <div class="absolute bottom-[40px] left-1/2 -translate-x-1/2 w-[632px] h-[632px] rounded-full border border-[#e1c8c8]">
        <div class="absolute top-1/2 left-0 w-full h-px bg-[#e1c8c8]" />
      </div>
    </div>

    <!-- Two-column layout -->
    <div class="max-w-[1320px] mx-auto">
      <div class="hidden lg:flex flex-row justify-between gap-[60px]">
        <!-- Left: Heading + Tabs -->
        <div class="flex flex-col justify-center gap-10 w-[507px] shrink-0">
          <!-- Heading -->
          <h2 class="section-heading text-[68px] leading-[1.2]" :class="elementClass(6, 0)" :style="elementDelay(0)">
            Our Signature Experiences
          </h2>

          <!-- Tab list -->
          <div class="flex flex-col gap-4" :class="elementClass(6, 200)" :style="elementDelay(200)">
            <button
              v-for="(experience, index) in signatureExperiences"
              :key="index"
              class="flex flex-row justify-between items-start gap-4 py-[9px] text-left cursor-pointer transition-all duration-300"
              @click="activeSignatureTab = index"
            >
              <div class="flex flex-col">
                <span class="text-black text-[20px] font-medium">{{ experience.title }}</span>
                <p
                  class="text-body text-[14px] leading-[1.6] transition-all duration-300 overflow-hidden"
                  :class="activeSignatureTab === index ? 'max-h-40 opacity-100 mt-2' : 'max-h-0 opacity-0 mt-0'"
                >
                  {{ experience.description }}
                </p>
              </div>
              <img
                src="/images/graandline/arrow-right.svg"
                alt=""
                class="w-6 h-6 mt-0.5 shrink-0"
              >
            </button>
          </div>
        </div>

        <!-- Right: Image -->
        <div class="relative w-[558px] h-[592px] overflow-hidden" :class="elementClass(6, 300)" :style="elementDelay(300)">
          <img
            v-for="(experience, index) in signatureExperiences"
            :key="index"
            :src="experience.image"
            :alt="experience.title"
            class="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
            :class="activeSignatureTab === index ? 'opacity-100' : 'opacity-0'"
          >
        </div>
      </div>

      <!-- Mobile fallback -->
      <div class="lg:hidden flex flex-col gap-10">
        <h2 class="section-heading text-4xl md:text-5xl leading-tight">
          Our Signature Experiences
        </h2>
        <div class="relative h-[400px] overflow-hidden">
          <img
            v-for="(experience, index) in signatureExperiences"
            :key="index"
            :src="experience.image"
            :alt="experience.title"
            class="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
            :class="activeSignatureTab === index ? 'opacity-100' : 'opacity-0'"
          >
        </div>
        <div class="flex flex-col gap-2">
          <button
            v-for="(experience, index) in signatureExperiences"
            :key="index"
            class="flex flex-row justify-between items-start gap-4 py-3 text-left cursor-pointer"
            @click="activeSignatureTab = index"
          >
            <div class="flex flex-col">
              <span class="text-black text-lg font-medium">{{ experience.title }}</span>
              <p
                class="text-body text-sm leading-relaxed transition-all duration-300 overflow-hidden"
                :class="activeSignatureTab === index ? 'max-h-40 opacity-100 mt-2' : 'max-h-0 opacity-0 mt-0'"
              >
                {{ experience.description }}
              </p>
            </div>
            <img
              src="/images/graandline/arrow-right.svg"
              alt=""
              class="w-5 h-5 mt-1 shrink-0"
            >
          </button>
        </div>
      </div>
    </div>
  </section>

  <!-- ============================================ -->
  <!-- 9. TESTIMONIAL -->
  <!-- ============================================ -->
  <section class="relative pb-[120px] px-[30px] section-animate" :class="sectionClass(7)" data-section="7">
    <!-- Decorative border elements -->
    <div class="absolute inset-0 pointer-events-none hidden lg:block">
      <div class="absolute top-0 bottom-0 left-1/2 -translate-x-[660px] w-px bg-[#e1c8c8]" />
      <div class="absolute top-0 bottom-0 right-1/2 translate-x-[660px] w-px bg-[#e1c8c8]" />
      <div class="absolute top-0 bottom-0 left-1/2 -translate-x-px w-px bg-[#e1c8c8]" />
    </div>

    <div class="max-w-[1320px] mx-auto">
      <!-- Content wrapper -->
      <div class="flex flex-col gap-[80px]">
        <!-- Heading -->
        <h2 class="section-heading text-[68px] leading-[1.2] text-center" :class="elementClass(7, 0)" :style="elementDelay(0)">
          What Our Guests Say
        </h2>

        <!-- Two-column testimonial: image left, content right -->
        <div class="hidden lg:flex flex-row items-center gap-[60px]">
          <!-- Left: Image -->
          <div class="w-[338px] shrink-0 relative z-10" :class="elementClass(7, 200)" :style="elementDelay(200)">
            <img
              src="/images/graandline/testimonial-image.png"
              alt="Guest experience"
              class="w-full h-[339px] object-cover"
            >
          </div>

          <!-- Right: Testimonial content -->
          <div class="flex flex-col gap-10" :class="elementClass(7, 400)" :style="elementDelay(400)">
            <!-- Title wrapper: stars + title + quote -->
            <div class="flex flex-col gap-4 items-start">
              <!-- Star rating -->
              <div class="flex flex-row gap-2 items-center">
                <img v-for="n in 5" :key="n" src="/images/graandline/star-icon.svg" alt="Star" class="w-6 h-6">
              </div>
              <!-- Title -->
              <h3 class="font-display text-primary-800 text-[36px] uppercase tracking-[-1px] leading-[1.2]">
                "{{ testimonial.title }}"
              </h3>
              <!-- Quote -->
              <p class="text-body text-[20px] leading-[1.6]">
                "{{ testimonial.quote }}"
              </p>
            </div>

            <!-- Author -->
            <div class="flex flex-row items-center gap-4">
              <img
                :src="testimonial.avatar"
                :alt="testimonial.author"
                class="w-[60px] h-[60px] rounded-full object-cover"
              >
              <div class="flex flex-col">
                <p class="text-black text-base font-medium">{{ testimonial.author }}</p>
                <p class="text-body text-sm">{{ testimonial.location }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Mobile fallback -->
        <div class="lg:hidden flex flex-col gap-8">
          <img
            src="/images/graandline/testimonial-image.png"
            alt="Guest experience"
            class="w-full h-[300px] object-cover"
          >
          <div class="flex flex-col gap-6">
            <div class="flex flex-row gap-2">
              <img v-for="n in 5" :key="n" src="/images/graandline/star-icon.svg" alt="Star" class="w-5 h-5">
            </div>
            <h3 class="font-display text-primary-800 text-2xl md:text-3xl uppercase tracking-[-1px]">
              "{{ testimonial.title }}"
            </h3>
            <p class="text-body text-base leading-relaxed">
              "{{ testimonial.quote }}"
            </p>
            <div class="flex flex-row items-center gap-3">
              <img
                :src="testimonial.avatar"
                :alt="testimonial.author"
                class="w-12 h-12 rounded-full object-cover"
              >
              <div>
                <p class="text-black text-sm font-medium">{{ testimonial.author }}</p>
                <p class="text-body text-xs">{{ testimonial.location }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ============================================ -->
  <!-- 10. GALLERY SECTION -->
  <!-- ============================================ -->
  <section class="relative pb-[120px] px-[30px] section-animate" :class="sectionClass(8)" data-section="8">
    <!-- Decorative border elements -->
    <div class="absolute inset-0 pointer-events-none hidden lg:block">
      <div class="absolute top-0 bottom-0 left-1/2 -translate-x-[560px] w-px bg-[#e1c8c8]" />
      <div class="absolute top-0 bottom-0 right-1/2 translate-x-[560px] w-px bg-[#e1c8c8]" />
      <div class="absolute top-0 bottom-0 left-1/2 -translate-x-px w-px bg-[#e1c8c8]" />
    </div>

    <div class="max-w-[1125px] mx-auto relative">
      <!-- Desktop layout -->
      <div class="hidden lg:flex flex-col gap-[80px]">
        <!-- Heading wrapper -->
        <div class="flex flex-col items-center gap-4 text-center relative" :class="elementClass(8, 0)" :style="elementDelay(0)">
          <!-- Decorative circle with crosshair -->
          <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-[300px] rounded-full border border-[#e1c8c8] pointer-events-none hidden lg:block">
            <div class="absolute top-1/2 left-0 w-full h-px bg-[#e1c8c8]" />
            <div class="absolute top-0 left-1/2 w-px h-full bg-[#e1c8c8]" />
          </div>
          <h2 class="section-heading text-[68px] leading-[1.2]">
            Discover Our Dining Experiences
          </h2>
          <p class="text-body text-base leading-[1.6] max-w-[463px]">
            Awaken your senses to serene beauty. A retreat where every detail reflects harmony and refinement.
          </p>
        </div>

        <!-- Gallery mosaic -->
        <div class="flex flex-row flex-wrap justify-between items-start gap-[60px]">
          <!-- The Grand Lobby -->
          <div class="flex flex-col gap-4 w-[450px]" :class="elementClass(8, 150)" :style="elementDelay(150)">
            <img
              :src="galleryImages[0].image"
              :alt="galleryImages[0].title"
              class="w-full h-[291px] object-cover"
            >
            <p class="font-display text-black text-[24px] uppercase">
              {{ galleryImages[0].title }}
            </p>
          </div>
          <!-- Outdoor Escapes -->
          <div class="flex flex-col gap-4 w-[506px]" :class="elementClass(8, 300)" :style="elementDelay(300)">
            <img
              :src="galleryImages[1].image"
              :alt="galleryImages[1].title"
              class="w-full h-[473px] object-cover"
            >
            <p class="font-display text-black text-[24px] uppercase">
              {{ galleryImages[1].title }}
            </p>
          </div>
          <!-- Infinity Pool & Lounge -->
          <div class="flex flex-col gap-4 w-[360px] mx-auto" :class="elementClass(8, 450)" :style="elementDelay(450)">
            <img
              :src="galleryImages[2].image"
              :alt="galleryImages[2].title"
              class="w-full h-[451px] object-cover"
            >
            <p class="font-display text-black text-[24px] uppercase">
              {{ galleryImages[2].title }}
            </p>
          </div>
        </div>

        <!-- Learn more button -->
        <div class="flex justify-center" :class="elementClass(8, 600)" :style="elementDelay(600)">
          <NuxtLink to="/order" class="btn-learn-more">
            Learn more
          </NuxtLink>
        </div>
      </div>

      <!-- Mobile layout -->
      <div class="lg:hidden flex flex-col gap-10">
        <div class="text-center">
          <h2 class="section-heading text-4xl md:text-5xl leading-tight mb-4">
            Discover Our Dining Experiences
          </h2>
          <p class="text-body text-base">
            Awaken your senses to serene beauty. A retreat where every detail reflects harmony and refinement.
          </p>
        </div>
        <div class="flex flex-col gap-8">
          <div
            v-for="(gallery, index) in galleryImages"
            :key="index"
            class="flex flex-col gap-3"
          >
            <img
              :src="gallery.image"
              :alt="gallery.title"
              class="w-full h-[300px] object-cover"
            >
            <p class="font-display text-black text-xl uppercase">
              {{ gallery.title }}
            </p>
          </div>
        </div>
        <div class="flex justify-center">
          <NuxtLink to="/order" class="btn-learn-more">
            Learn more
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>

  <!-- ============================================ -->
  <!-- 11. BLOG SECTION -->
  <!-- ============================================ -->
  <section class="bg-accent py-20 md:py-28 section-animate" :class="sectionClass(9)" data-section="9">
    <div class="max-w-[1400px] mx-auto px-6 md:px-12">
      <!-- Header -->
      <div class="mb-12" :class="elementClass(9, 0)" :style="elementDelay(0)">
        <h2 class="section-heading text-4xl md:text-5xl lg:text-6xl leading-tight mb-4">
          Our Journal Of Experiences
        </h2>
        <p class="text-body max-w-xl">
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
          :class="elementClass(9, 200 + index * 150)"
          :style="elementDelay(200 + index * 150)"
        >
          <!-- Image -->
          <div class="relative h-[260px] overflow-hidden mb-4">
            <img
              :src="post.image"
              :alt="post.title"
              class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            >
          </div>
          <!-- Content -->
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
  </section>
</template>

