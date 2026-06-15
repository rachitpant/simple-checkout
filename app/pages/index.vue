<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next';
import {
  heroData,
  ctaSection,
  summerSection,
  productHighlights,
  productFeatures,
  testimonials,
  marqueeItems,
  instagramSection,
  productStrip,
  featuredProducts,
} from '~/data/jucier';

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

useHead({
  title: 'Jucier - Pure Sips, Straight From Nature\'s Can',
  meta: [
    { name: 'description', content: 'Fresh natural juices crafted from 100% real fruits. No additives, no artificial nonsense. Pure refreshment in every can.' },
  ],
});

const testimonialColors = ['bg-lime', 'bg-sky', 'bg-lemon', 'bg-lavender', 'bg-lime', 'bg-sky', 'bg-lemon'];
</script>

<template>
  <div>
    <!-- Hero Section -->
    <section
      class="relative bg-primary-700 h-[640px] overflow-hidden transition-all duration-700 ease-out"
      :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
    >
      <!-- Water splash background -->
      <img
        src="/images/jucier/water-splash.avif"
        alt=""
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[983px] h-[800px] object-contain pointer-events-none"
      />

      <!-- Title block -->
      <div class="relative z-10 pt-[100px] md:pt-[130px] px-4">
        <h1
          class="text-[clamp(48px,6.6vw,85px)] font-heading text-white leading-[1.15] transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
          style="transition-delay: 200ms"
        >
          {{ heroData.titleLine1 }}
          <span class="text-primary-700 font-bold italic" style="-webkit-text-stroke: 3px white; paint-order: stroke fill;">{{ heroData.titleHighlight }}</span>
        </h1>
        <h1
          class="text-[clamp(48px,6.6vw,85px)] font-heading text-white leading-[1.15] text-center transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
          style="transition-delay: 400ms"
        >
          {{ heroData.titleLine2 }}
        </h1>
      </div>

      <!-- Hero can images -->
      <div class="absolute left-1/2 -translate-x-[65%] top-[240px] z-[3] w-[266px] h-[524px] -rotate-[19deg]">
        <img src="/images/jucier/lime-can.avif" alt="Lime juice can" class="w-full h-full object-contain" />
      </div>
      <div class="absolute left-1/2 -translate-x-[30%] top-[240px] z-[2] w-[266px] h-[525px] rotate-[19deg]">
        <img src="/images/jucier/lemon-can.avif" alt="Lemon juice can" class="w-full h-full object-contain" />
      </div>

      <!-- Decorative wave line -->
      <img
        src="/images/jucier/hero-vector-image.svg"
        alt=""
        class="absolute bottom-[45px] left-0 right-0 w-full h-auto pointer-events-none"
      />

      <!-- Decorative fruit vectors -->
      <img src="/images/jucier/orange-vector.avif" alt="" class="absolute top-[180px] left-0 w-[100px] h-[90px] pointer-events-none" />
      <img src="/images/jucier/blueberry-vector.avif" alt="" class="absolute bottom-[45px] left-[26px] w-[205px] h-[126px] pointer-events-none" />
      <img src="/images/jucier/watermelon-vector.avif" alt="" class="absolute bottom-[31px] right-[102px] w-[100px] h-[91px] pointer-events-none" />
    </section>

    <!-- Product Strip -->
    <section class="py-[100px] bg-cream section-animate" :class="sectionClass(0)" data-section="0">
      <div class="max-w-[1250px] mx-auto px-[15px]">
        <div class="grid grid-cols-3 md:grid-cols-5 gap-[30px]">
          <div v-for="product in productStrip" :key="product.name" class="text-center">
            <NuxtLink to="/order" class="block">
              <img :src="product.image" :alt="product.name" class="w-[100px] h-auto mx-auto mb-4" />
            </NuxtLink>
            <NuxtLink to="/order" class="font-heading-medium text-[17px] text-black hover:text-primary-700 transition-colors">
              {{ product.name }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section — Freshness meets convenience -->
    <section class="py-[90px] pb-[100px] bg-warm-yellow section-animate" :class="sectionClass(1)" data-section="1">
      <div class="max-w-[1250px] mx-auto px-[15px]">
        <div class="grid lg:grid-cols-[58%_42%] items-center">
          <div>
            <h2 class="text-[clamp(36px,5vw,65px)] font-heading text-black leading-[1.15] mb-[30px]">
              {{ ctaSection.title }}
            </h2>
            <p class="text-[#444] text-[17px] leading-[30px] mb-8 max-w-[600px]">
              {{ ctaSection.description }}
            </p>
            <NuxtLink to="/order" class="btn-outline inline-flex items-center gap-2">
              {{ ctaSection.cta }}
            </NuxtLink>
          </div>
          <div class="relative flex justify-end">
            <img src="/images/jucier/cta-image.avif" alt="Fresh juice can" class="w-[480px] h-auto relative z-10" />
          </div>
        </div>
      </div>
    </section>

    <!-- Product Carousel — Explore your favorites -->
    <section class="py-[100px] bg-pink section-animate" :class="sectionClass(2)" data-section="2">
      <div class="max-w-[1250px] mx-auto px-[15px]">
        <h2 class="text-[clamp(36px,5vw,65px)] font-heading text-black mb-12 leading-[1.15]">
          Explore your favorites
        </h2>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            v-for="(item, index) in ['Apple juice', 'Orange juice', 'Dragonfruit juice', 'Strawberry juice']"
            :key="item"
            class="bg-white rounded-2xl p-6 text-center shadow-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 section-animate"
            :class="sectionClass(10 + index)"
            :data-section="10 + index"
            :style="{ transitionDelay: `${index * 150}ms` }"
          >
            <div
              class="w-full aspect-square rounded-xl mb-4 flex items-center justify-center overflow-hidden"
              :class="[
                index === 0 ? 'bg-lime' : '',
                index === 1 ? 'bg-lemon' : '',
                index === 2 ? 'bg-lavender' : '',
                index === 3 ? 'bg-pink' : '',
              ]"
            >
              <img
                :src="index === 0 ? '/images/jucier/product-10.png' : index === 1 ? '/images/jucier/product-06.png' : index === 2 ? '/images/jucier/product-09.png' : '/images/jucier/product-02.avif'"
                :alt="item"
                class="w-[120px] h-auto object-contain"
              />
            </div>
            <h3 class="font-heading text-xl text-black mb-1">{{ item }}</h3>
            <p class="text-[#444] text-sm mb-3">$ {{ (120 + index * 10).toFixed(2) }} USD</p>
            <NuxtLink to="/order" class="btn-outline text-sm mt-1 inline-block">
              Shop now
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Marquee Section — Rotating SVG text -->
    <section class="py-4 overflow-hidden section-animate" :class="sectionClass(3)" data-section="3">
      <div class="flex items-center">
        <img src="/images/jucier/curve-text-img.svg" alt="Fresh juice marquee" class="w-full h-auto" />
      </div>
    </section>

    <!-- Product Info Section — Features with arrows -->
    <section class="py-[100px] bg-peach section-animate" :class="sectionClass(4)" data-section="4">
      <div class="max-w-[1250px] mx-auto px-[15px]">
        <div class="relative flex flex-col md:flex-row items-center justify-center md:min-h-[684px] gap-8 md:gap-0">
          <!-- Left features -->
          <div class="md:absolute md:left-0 md:top-[80px] space-y-8 md:space-y-16 text-center order-2 md:order-1">
            <div>
              <img src="/images/jucier/arrow-shape-01.svg" alt="" class="w-[80px] md:w-[120px] h-auto mx-auto mb-2 hidden md:block" />
              <p class="font-heading text-[clamp(20px,2.5vw,30px)] text-black leading-tight">Gluten free<br>product</p>
            </div>
            <div>
              <img src="/images/jucier/arrow-shape-01.svg" alt="" class="w-[80px] md:w-[120px] h-auto mx-auto mb-2 hidden md:block" />
              <p class="font-heading text-[clamp(20px,2.5vw,30px)] text-black leading-tight">Zero calories sugar</p>
            </div>
          </div>

          <!-- Center product image -->
          <div class="relative z-10 order-1 md:order-2">
            <img src="/images/jucier/product-info.avif" alt="Product features" class="w-[280px] md:w-[400px] h-auto mx-auto" />
          </div>

          <!-- Right features -->
          <div class="md:absolute md:right-0 md:top-[80px] space-y-8 md:space-y-16 text-center order-3">
            <div>
              <img src="/images/jucier/arrow-shape-02.svg" alt="" class="w-[80px] md:w-[120px] h-auto mx-auto mb-2 hidden md:block" />
              <p class="font-heading text-[clamp(20px,2.5vw,30px)] text-black leading-tight">Lightly<br>carbonated</p>
            </div>
            <div>
              <img src="/images/jucier/arrow-shape-02.svg" alt="" class="w-[80px] md:w-[120px] h-auto mx-auto mb-2 hidden md:block" />
              <p class="font-heading text-[clamp(20px,2.5vw,30px)] text-black leading-tight">No artificial<br>sweetness</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Summer Juices CTA -->
    <section class="py-[100px] bg-cream section-animate" :class="sectionClass(5)" data-section="5">
      <div class="max-w-[1250px] mx-auto px-[15px]">
        <div
          class="relative rounded-[30px] overflow-hidden px-8 py-16 min-h-[500px] flex items-center justify-center bg-cover bg-center"
          style="background-image: url('/images/jucier/summer-bg.png');"
        >
          <div class="relative z-10 max-w-[650px] text-center mx-auto">
            <h2 class="text-[clamp(36px,5vw,65px)] font-heading text-black leading-[1.15] mb-5">
              {{ summerSection.title }}
            </h2>
            <p class="text-[#444] text-[17px] leading-[30px] mb-8">
              {{ summerSection.description }}
            </p>
            <NuxtLink to="/order" class="btn-dark inline-flex items-center gap-2">
              {{ summerSection.cta }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Products — 3 product cards -->
    <section class="pb-[100px] bg-cream section-animate" :class="sectionClass(6)" data-section="6">
      <div class="max-w-[1250px] mx-auto px-[15px]">
        <div class="grid md:grid-cols-3 gap-6">
          <div
            v-for="product in featuredProducts"
            :key="product.name"
            class="rounded-[30px] overflow-hidden relative"
            :class="product.color"
          >
            <div class="p-8 pb-0">
              <h3 class="font-heading text-[36px] text-black mb-4">{{ product.name }}</h3>
              <NuxtLink to="/order" class="btn-outline text-[17px] inline-block">
                Shop now
              </NuxtLink>
            </div>
            <div class="flex justify-center mt-6 h-[400px] overflow-hidden">
              <img :src="product.image" :alt="product.name" class="w-auto h-full object-contain" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials — Scrolling cards -->
    <section class="py-[108px] bg-mint overflow-hidden section-animate" :class="sectionClass(7)" data-section="7">
      <div class="max-w-[1250px] mx-auto px-[15px]">
        <div class="flex gap-[79px] overflow-x-auto pb-4 -mx-4 px-4 snap-x snap-mandatory scrollbar-hide">
          <div
            v-for="(testimonial, index) in testimonials"
            :key="testimonial.id"
            class="min-w-[447px] snap-start rounded-[25px] p-10 pb-9"
            :class="testimonialColors[index % testimonialColors.length]"
          >
            <div class="flex items-center gap-4 mb-4">
              <img
                v-if="testimonial.image"
                :src="testimonial.image"
                :alt="testimonial.name"
                class="w-[60px] h-[60px] rounded-full object-cover"
              />
              <div>
                <h3 class="font-heading-medium text-[20px] text-black capitalize">{{ testimonial.name }}</h3>
                <div class="flex gap-0.5 mt-1">
                  <img
                    v-for="i in 5"
                    :key="i"
                    src="/images/jucier/star-icon.svg"
                    alt="Star"
                    class="w-5 h-5"
                  />
                </div>
              </div>
            </div>
            <blockquote class="text-black text-[17px] leading-[27px]">
              "{{ testimonial.quote }}"
            </blockquote>
          </div>
        </div>
      </div>
    </section>

    <!-- Instagram / Crispness Section -->
    <section class="bg-mint section-animate" :class="sectionClass(8)" data-section="8">
      <div class="max-w-[1250px] mx-auto px-[15px] mb-12">
        <div class="flex items-center justify-between">
          <h2 class="text-[clamp(36px,5vw,65px)] font-heading text-black leading-[1.15]">
            {{ instagramSection.title }}
          </h2>
          <NuxtLink to="/order" class="btn-outline inline-flex items-center gap-2">
            {{ instagramSection.cta }}
          </NuxtLink>
        </div>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-0">
        <NuxtLink
          v-for="(img, index) in instagramSection.images"
          :key="index"
          to="/order"
          class="block aspect-square overflow-hidden"
        >
          <img :src="img" :alt="'Fresh juice ' + (index + 1)" class="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
