<script setup lang="ts">
useHead({
  title: 'Bakzy — Freshly Baked Magic',
  meta: [
    { name: 'description', content: 'From golden crusted breads to indulgent pastries and cakes, everything we make is crafted fresh daily with love, care, and the finest ingredients.' }
  ]
})

const categories = [
  { name: 'Freshly Baked', img: '/images/bakzy/menu-thumb-01.avif' },
  { name: 'Daily Delights', img: '/images/bakzy/menu-thumb-02.avif' },
  { name: 'Sweet Indulgence', img: '/images/bakzy/menu-thumb-03.avif' },
  { name: 'Seasonal Favorites', img: '/images/bakzy/menu-thumb-04.avif' },
  { name: 'Coffee Companions', img: '/images/bakzy/menu-thumb-05.avif' },
  { name: 'Celebration Cakes', img: '/images/bakzy/menu-thumb-06.avif' },
]

const openingHours = [
  { days: 'Monday to Thursday', time: '07:00 AM – 11:00 PM' },
  { days: 'Friday & Saturday', time: '08:00 AM – 09:00 PM' },
  { days: 'Sunday', time: '08:00 AM – 06:00 PM' },
]

const menuItems = [
  { name: 'Classic Sourdough Loaf', description: 'Flour, water, natural starter, salt.', price: '4.50', img: '/images/bakzy/menu-01.avif' },
  { name: 'Cinnamon Roll', description: 'Flour, butter, sugar, cinnamon glaze.', price: '5.00', img: '/images/bakzy/menu-02.avif' },
  { name: 'Whole Wheat Multigrain', description: 'Whole wheat flour, oats, seeds, honey.', price: '6.40', img: '/images/bakzy/menu-03.avif' },
  { name: 'Garlic & Herb Focaccia', description: 'Olive oil, rosemary, garlic, sea salt.', price: '8.20', img: '/images/bakzy/menu-04.avif' },
  { name: 'Fresh Fruit Tart', description: 'Short-crust pastry, seasonal fruits.', price: '5.00', img: '/images/bakzy/menu-05.avif' },
  { name: 'Brownie Square', description: 'Dark chocolate, butter, sugar, eggs.', price: '5.00', img: '/images/bakzy/menu-06.avif' },
  { name: 'Cappuccino', description: 'Creamy espresso drinks with frothy milk.', price: '4.50', img: '/images/bakzy/menu-07.avif' },
  { name: 'Hot Chocolate', description: 'Smooth, velvety & topped with cream.', price: '5.00', img: '/images/bakzy/menu-08.avif' },
  { name: 'French Baguette', description: 'Wheat flour, yeast, water, salt.', price: '12.00', img: '/images/bakzy/menu-09.avif' },
  { name: 'Rye Loaf', description: 'Rye flour, caraway seeds, honey.', price: '6.70', img: '/images/bakzy/menu-10.avif' },
  { name: 'Almond Danish', description: 'Puff pastry, almond paste, sugar glaze.', price: '9.90', img: '/images/bakzy/menu-11.avif' },
  { name: 'Apple Turnover', description: 'Puff pastry, apples, cinnamon sugar.', price: '7.00', img: '/images/bakzy/menu-12.avif' },
]

const featureItems = [
  {
    title: 'Freshly Baked Daily',
    img: '/images/bakzy/features-01.avif',
    caption: 'Each morning begins with the aroma of freshly baked goods, crafted with care to brighten your day.'
  },
  {
    title: 'Quality Ingredients',
    img: '/images/bakzy/features-02.avif',
    caption: 'We use only the finest, natural ingredients to ensure freshness and flavor in every bite.'
  },
  {
    title: 'Custom Orders',
    img: '/images/bakzy/features-03.avif',
    caption: 'From celebration cakes to custom loaves, we craft every order with attention and care.'
  },
  {
    title: 'Wholesome Choices',
    img: '/images/bakzy/features-04.avif',
    caption: 'Our wholesome options bring you authentic flavor without compromise.'
  },
]

const testimonials = [
  {
    quote: 'Every visit feels like stepping into a warm kitchen. The croissants are absolutely divine and the staff always makes you feel at home.',
    name: 'Sarah M.',
    role: 'Regular Customer',
    img: '/images/bakzy/review-thumb-01.avif'
  },
  {
    quote: 'The celebration cake they made for our anniversary was stunning and delicious. Best bakery in the city by far!',
    name: 'James K.',
    role: 'Happy Customer',
    img: '/images/bakzy/review-thumb-02.avif'
  },
  {
    quote: 'Fresh, quality ingredients in everything. You can taste the difference with every bite.',
    name: 'Elena R.',
    role: 'Food Blogger',
    img: '/images/bakzy/review-thumb-03.avif'
  },
  {
    quote: 'I order custom cakes for all my events here. Never disappointed, always spectacular.',
    name: 'Michael B.',
    role: 'Event Planner',
    img: '/images/bakzy/review-thumb-04.avif'
  },
]

const activeTestimonial = ref(0)
const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

const activeFeature = ref(0)
const featureBlockEls: (HTMLElement | null)[] = [null, null, null, null]
let featureObserver: IntersectionObserver | null = null

function setFeatureBlockRef(el: HTMLElement | null, idx: number) {
  featureBlockEls[idx] = el
}

const gallerySlotRef = ref<HTMLElement | null>(null)
const gallerySlotVisible = ref(false)
let gallerySlotObserver: IntersectionObserver | null = null

onMounted(() => {
  featureObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const idx = featureBlockEls.indexOf(entry.target as HTMLElement)
          if (idx !== -1) activeFeature.value = idx
        }
      })
    },
    { threshold: 0.4, rootMargin: '-15% 0px -15% 0px' }
  )
  featureBlockEls.forEach(el => { if (el) featureObserver!.observe(el) })

  if (gallerySlotRef.value) {
    gallerySlotObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          gallerySlotVisible.value = true
          gallerySlotObserver?.disconnect()
        }
      },
      { threshold: 0 }
    )
    gallerySlotObserver.observe(gallerySlotRef.value)
  }
})

onBeforeUnmount(() => {
  featureObserver?.disconnect()
  gallerySlotObserver?.disconnect()
})
</script>

<template>
  <!-- Hero Section -->
  <section
    class="bg-primary overflow-hidden transition-all duration-700 ease-out"
    :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
  >
    <div class="flex flex-col" style="padding-top: 80px; gap: 118px;">
      <!-- Hero top: centered text + absolute floating images -->
      <div class="relative flex flex-col items-center text-center text-white px-4" style="min-height: 255px;">
        <!-- Floating food images (absolutely positioned) -->
        <img
          src="/images/bakzy/hero-float-3.webp"
          alt=""
          class="absolute pointer-events-none select-none"
          style="width: 115px; height: 115px; top: -15%; right: 6%; object-fit: cover;"
        />
        <img
          src="/images/bakzy/hero-float-2.webp"
          alt=""
          class="absolute pointer-events-none select-none"
          style="width: 192px; height: 192px; top: 25%; left: -2%; object-fit: cover;"
        />
        <img
          src="/images/bakzy/hero-float-1.webp"
          alt=""
          class="absolute pointer-events-none select-none"
          style="width: 96px; height: 96px; top: 55%; right: 8%; object-fit: cover;"
        />

        <h1
          class="font-normal uppercase leading-none mb-8 tracking-wide relative z-10 transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
          style="font-family: 'Lilita One', sans-serif; font-size: clamp(3rem, 6.7vw, 86px); transition-delay: 200ms;"
        >
          Freshly Baked Magic<br />In Every Bite
        </h1>
        <NuxtLink
          to="/order"
          class="relative z-10 inline-flex items-center gap-3 px-8 py-3 rounded-md text-sm font-medium uppercase tracking-wide transition-all duration-700 ease-out hover:opacity-90"
          :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
          style="background: #d59b4a; color: #4c2e2d; transition-delay: 400ms;"
        >
          View Our Menu <span>→</span>
        </NuxtLink>
      </div>

      <!-- Hero bottom: 4 square plate photos full-width -->
      <div class="flex w-full">
        <img src="/images/bakzy/hero-1.webp" alt="" class="transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'" style="width: 25%; aspect-ratio: 1/1; object-fit: cover; display: block; transition-delay: 500ms;" />
        <img src="/images/bakzy/hero-2.webp" alt="" class="transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'" style="width: 25%; aspect-ratio: 1/1; object-fit: cover; display: block; transition-delay: 600ms;" />
        <img src="/images/bakzy/hero-3.webp" alt="" class="transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'" style="width: 25%; aspect-ratio: 1/1; object-fit: cover; display: block; transition-delay: 700ms;" />
        <img src="/images/bakzy/hero-4.webp" alt="" class="transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'" style="width: 25%; aspect-ratio: 1/1; object-fit: cover; display: block; transition-delay: 800ms;" />
      </div>
    </div>
  </section>

  <!-- Who We Are -->
  <section class="section-animate pt-24 pb-8 bg-accent" :class="sectionClass(0)" data-section="0">
    <div class="max-w-6xl mx-auto px-10">
      <p class="text-sm mb-8 text-center" style="color: #ba652d;">Who We Are</p>
      <h2
        class="font-medium leading-tight text-center mb-8"
        style="font-family: 'Manrope', sans-serif; color: #333333; font-size: clamp(2.5rem, 5vw, 72px);"
      >
        From the aroma of freshly
        <span style="display:inline-block; border-radius:100px; overflow:hidden; vertical-align:middle; margin: 0 12px;">
          <img src="/images/bakzy/about-small-01.avif" alt="" class="object-cover" style="width:120px;height:64px;display:block;" />
        </span>
        baked bread to the sweetness
        <span style="display:inline-block; border-radius:100px; overflow:hidden; vertical-align:middle; margin: 0 12px;">
          <img src="/images/bakzy/about-small-02.avif" alt="" class="object-cover" style="width:130px;height:64px;display:block;" />
        </span>
        of our cakes and pastries,
        every recipe is carefully
        <span style="display:inline-block; border-radius:100px; overflow:hidden; vertical-align:middle; margin: 0 12px;">
          <img src="/images/bakzy/about-small-03.avif" alt="" class="object-cover" style="width:180px;height:64px;display:block;" />
        </span>
        crafted.
      </h2>
      <div class="border-t border-dashed border-accent-dark pt-8">
        <p class="text-base text-center max-w-2xl mx-auto" style="color: #666;">
          From golden crusted breads to indulgent pastries and cakes, everything we make is crafted fresh daily with love, care, and the finest ingredients.
        </p>
      </div>
    </div>
  </section>

  <!-- About photos -->
  <section class="section-animate bg-accent py-8" :class="sectionClass(1)" data-section="1">
    <div class="max-w-6xl mx-auto px-10">
      <div class="flex gap-4 relative">
        <img
          src="/images/bakzy/about-01.avif"
          alt="Our bakers"
          class="object-cover rounded-lg"
          style="width: 57%; aspect-ratio: 680/520;"
        />
        <img
          src="/images/bakzy/about-02.avif"
          alt="Fresh bread"
          class="object-cover rounded-lg"
          style="width: 40%; aspect-ratio: 480/520;"
        />
        <NuxtLink
          to="/about"
          class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-3 text-white px-6 py-3 rounded-md text-sm font-medium transition-opacity hover:opacity-90 whitespace-nowrap z-10"
          style="background: #4c2e2d;"
        >
          More About us →
        </NuxtLink>
      </div>
    </div>
  </section>

  <!-- Flavors of Happiness (Category Grid) -->
  <section class="section-animate bg-accent pt-20 pb-0" :class="sectionClass(2)" data-section="2">
    <div class="max-w-6xl mx-auto px-10 text-center mb-10">
      <img src="/images/bakzy/menu-title-2.avif" alt="" class="w-12 h-12 object-contain mx-auto mb-3" />
      <h2
        class="font-medium"
        style="font-family: 'Manrope', sans-serif; color: #4c2e2d; font-size: clamp(2rem, 4vw, 3rem);"
      >
        Flavors of Happiness
      </h2>
    </div>
    <div class="grid grid-cols-3">
      <div
        v-for="category in categories"
        :key="category.name"
        class="relative overflow-hidden group cursor-pointer"
        style="aspect-ratio: 399/340;"
      >
        <img
          :src="category.img"
          :alt="category.name"
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <span class="absolute bottom-4 left-5 text-white text-base font-medium" style="font-family: 'Manrope', sans-serif;">{{ category.name }}</span>
      </div>
    </div>
  </section>

  <!-- Menu Items (first 6) -->
  <section class="section-animate py-16 bg-accent" :class="sectionClass(3)" data-section="3">
    <div class="max-w-6xl mx-auto px-10">
      <div class="grid md:grid-cols-2 gap-3">
        <div
          v-for="item in menuItems.slice(0, 6)"
          :key="item.name"
          class="flex items-center gap-4 bg-white rounded-lg p-4"
        >
          <img
            :src="item.img"
            :alt="item.name"
            class="w-[120px] h-[120px] object-cover rounded-md flex-shrink-0"
          />
          <div class="flex-1 min-w-0">
            <p class="font-medium text-gray-800 mb-1">{{ item.name }}</p>
            <p class="text-sm text-gray-500">{{ item.description }}</p>
          </div>
          <span class="flex-shrink-0 text-sm border border-gray-200 text-gray-700 px-3 py-1 rounded-full">
            ${{ item.price }}
          </span>
        </div>
      </div>
    </div>
  </section>

  <!-- Hours + Video / Location -->
  <section class="section-animate" :class="sectionClass(4)" data-section="4" style="background: #4c2e2d; padding: 40px;">
    <div class="flex gap-10 items-stretch">
      <!-- Left: large photo with play button -->
      <div class="relative overflow-hidden rounded-lg flex-shrink-0" style="width: 656px; height: 498px;">
        <img
          src="/images/bakzy/menu-main.avif"
          alt="Our bakery"
          class="w-full h-full object-cover"
        />
        <div class="absolute inset-0 flex items-center justify-center">
          <div class="w-14 h-14 rounded-full flex items-center justify-center border border-white/40" style="background: rgba(255,255,255,0.08);">
            <svg class="w-5 h-5 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Right: cream card with location + hours -->
      <div class="flex-1 rounded-lg p-8 flex flex-col justify-between" style="background: #e7e1d5;">
        <!-- Location card -->
        <div class="rounded-lg p-5 mb-6" style="background: #8a4d26;">
          <p class="text-white text-sm font-medium mb-2">Location</p>
          <p class="text-white text-sm">Washington Ave. Manchester, Kentucky 39495</p>
        </div>

        <!-- Hours -->
        <div class="flex-1">
          <h3
            class="font-medium mb-6"
            style="font-family: 'Manrope', sans-serif; color: #4c2e2d; font-size: 1.5rem;"
          >
            When we're open
          </h3>
          <div>
            <div
              v-for="(hours, idx) in openingHours"
              :key="idx"
              class="flex justify-between py-4 border-b border-dashed"
              style="border-color: #d4cdc0;"
            >
              <span style="color: #4c2e2d;" class="text-sm">{{ hours.days }}</span>
              <span style="color: #4c2e2d;" class="text-sm">{{ hours.time }}</span>
            </div>
          </div>
        </div>

        <NuxtLink
          to="/order"
          class="inline-flex items-center gap-3 mt-8 text-white px-6 py-3 rounded-md text-sm font-medium transition-opacity hover:opacity-90"
          style="background: #4c2e2d;"
        >
          View All Menu →
        </NuxtLink>
      </div>
    </div>
  </section>

  <!-- Menu Items (last 6) -->
  <section class="section-animate py-16 bg-accent" :class="sectionClass(5)" data-section="5">
    <div class="max-w-6xl mx-auto px-10">
      <div class="grid md:grid-cols-2 gap-3">
        <div
          v-for="item in menuItems.slice(6)"
          :key="item.name"
          class="flex items-center gap-4 bg-white rounded-lg p-4"
        >
          <img
            :src="item.img"
            :alt="item.name"
            class="w-[120px] h-[120px] object-cover rounded-md flex-shrink-0"
          />
          <div class="flex-1 min-w-0">
            <p class="font-medium text-gray-800 mb-1">{{ item.name }}</p>
            <p class="text-sm text-gray-500">{{ item.description }}</p>
          </div>
          <span class="flex-shrink-0 text-sm border border-gray-200 text-gray-700 px-3 py-1 rounded-full">
            ${{ item.price }}
          </span>
        </div>
      </div>
    </div>
  </section>

  <!-- Freshly Baked Daily / Features — Sticky scroll -->
  <section class="bg-accent" style="position: relative; padding-bottom: 200px;">
    <!-- Sticky panel: label + 4 large text items stacked vertically, centered -->
    <div style="position: sticky; top: 80px; z-index: 10; padding-top: 48px;">
      <p class="text-sm text-center" style="color: #ba652d; margin-bottom: 2rem;">Baked With Love</p>
      <div style="display: flex; flex-direction: column; align-items: center; gap: 26px;">
        <div
          v-for="(feat, idx) in featureItems"
          :key="feat.title + '-text'"
          class="leading-none text-center"
          style="font-family: 'Manrope', sans-serif; font-size: clamp(2.5rem, 4.7vw, 68px); font-weight: 600; color: #ba652d; will-change: opacity; transition: opacity 0.5s ease;"
          :style="{ opacity: activeFeature === idx ? 1 : 0.3 }"
        >{{ feat.title }}</div>
      </div>
    </div>

    <!-- Scrollable blocks: alternate left/right, scroll past the sticky text -->
    <div style="display: flex; flex-direction: column; gap: 60px; margin-top: 60px; padding-bottom: 120px;">
      <div
        v-for="(feat, idx) in featureItems"
        :key="feat.title + '-block'"
        :ref="(el) => setFeatureBlockRef(el as HTMLElement | null, idx)"
        style="width: 268px; display: flex; flex-direction: column; gap: 14px;"
        :style="{
          alignSelf: idx % 2 === 0 ? 'flex-start' : 'flex-end',
          marginLeft: idx % 2 === 0 ? '40px' : undefined,
          marginRight: idx % 2 !== 0 ? '40px' : undefined
        }"
      >
        <img
          :src="feat.img"
          :alt="feat.title"
          style="width: 268px; height: 200px; object-fit: cover; border-radius: 6px; display: block;"
        />
        <p style="font-family: Poppins, sans-serif; font-size: 20px; font-weight: 600; color: #ba652d;">{{ feat.title }}</p>
        <p class="text-sm leading-relaxed" style="color: #666;">{{ feat.caption }}</p>
      </div>
    </div>
  </section>

  <!-- Gallery section — wide banner contracts into center slot as it enters viewport -->
  <section
    class="section-animate bg-accent"
    :class="sectionClass(8)"
    data-section="8"
    style="padding: 0 0 64px; position: relative; overflow: hidden;"
  >
    <div style="max-width: 1360px; margin: 0 auto; padding: 0 40px;">
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; column-gap: 38px; align-items: start;">
        <!-- Left column: 4 images × 520px -->
        <div style="display: flex; flex-direction: column; gap: 38px;">
          <img src="/images/bakzy/gallery-002.avif" alt="Gallery" class="w-full object-cover" style="height: 520px; display: block;" />
          <img src="/images/bakzy/gallery-003.avif" alt="Gallery" class="w-full object-cover" style="height: 520px; display: block;" />
          <img src="/images/bakzy/gallery-004.avif" alt="Gallery" class="w-full object-cover" style="height: 520px; display: block;" />
          <img src="/images/bakzy/gallery-002.avif" alt="Gallery" class="w-full object-cover" style="height: 520px; display: block;" />
        </div>

        <!-- Center column: mixed heights + the slotting banner -->
        <div style="display: flex; flex-direction: column; gap: 38px;">
          <img src="/images/bakzy/gallery-008.avif" alt="Gallery" class="w-full object-cover" style="height: 172px; display: block;" />
          <img src="/images/bakzy/gallery-012.avif" alt="Gallery" class="w-full object-cover" style="height: 172px; display: block;" />
          <img src="/images/bakzy/gallery-005.avif" alt="Gallery" class="w-full object-cover" style="height: 520px; display: block;" />

          <!-- The slot: gallery-001 starts at 100vw (full viewport width) and contracts into this column -->
          <div ref="gallerySlotRef" style="height: 520px; position: relative;">
            <div
              style="
                position: absolute;
                top: 0;
                left: 50%;
                height: 520px;
                overflow: hidden;
                will-change: width, opacity;
                transition: width 1.2s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.6s ease 0.25s;
                transform: translateX(-50%);
              "
              :style="{
                width: gallerySlotVisible ? '100%' : '100vw',
                opacity: gallerySlotVisible ? '1' : '0',
              }"
            >
              <img
                src="/images/bakzy/gallery-001.avif"
                alt="Gallery"
                class="w-full object-cover"
                style="height: 520px; display: block;"
              />
            </div>
          </div>

          <img src="/images/bakzy/gallery-007.avif" alt="Gallery" class="w-full object-cover" style="height: 520px; display: block;" />
          <img src="/images/bakzy/gallery-008.avif" alt="Gallery" class="w-full object-cover" style="height: 172px; display: block;" />
        </div>

        <!-- Right column: 4 images × 520px -->
        <div style="display: flex; flex-direction: column; gap: 38px;">
          <img src="/images/bakzy/gallery-011.avif" alt="Gallery" class="w-full object-cover" style="height: 520px; display: block;" />
          <img src="/images/bakzy/gallery-009.avif" alt="Gallery" class="w-full object-cover" style="height: 520px; display: block;" />
          <img src="/images/bakzy/gallery-010.avif" alt="Gallery" class="w-full object-cover" style="height: 520px; display: block;" />
          <img src="/images/bakzy/gallery-011.avif" alt="Gallery" class="w-full object-cover" style="height: 520px; display: block;" />
        </div>
      </div>
    </div>
  </section>

  <!-- Testimonials + Reservation -->
  <section class="section-animate bg-primary py-20" :class="sectionClass(9)" data-section="9">
    <div class="max-w-6xl mx-auto px-10 grid md:grid-cols-2 gap-16">
      <!-- Testimonials slider -->
      <div>
        <p class="text-sm mb-8" style="color: #dbb6b4;">What They Say</p>
        <!-- Testimonial card -->
        <div class="rounded-xl p-8" style="background: #e7e1d5;">
          <p class="text-base leading-relaxed mb-6" style="color: #4c2e2d;">
            "{{ testimonials[activeTestimonial].quote }}"
          </p>
          <div class="flex items-center gap-3">
            <img
              :src="testimonials[activeTestimonial].img"
              :alt="testimonials[activeTestimonial].name"
              class="w-12 h-12 rounded-full object-cover flex-shrink-0"
            />
            <div>
              <p class="font-medium text-sm" style="color: #4c2e2d;">{{ testimonials[activeTestimonial].name }}</p>
              <p class="text-xs" style="color: #8a4d26;">{{ testimonials[activeTestimonial].role }}</p>
            </div>
          </div>
        </div>
        <!-- Dots -->
        <div class="flex gap-2 mt-4">
          <button
            v-for="(_, idx) in testimonials"
            :key="idx"
            class="w-2 h-2 rounded-full transition-colors"
            :style="{ background: activeTestimonial === idx ? '#e7e1d5' : 'rgba(231,225,213,0.3)' }"
            @click="activeTestimonial = idx"
          />
        </div>
      </div>

      <!-- Reservation Form -->
      <div>
        <div class="flex items-center gap-3 mb-4">
          <img src="/images/bakzy/appinment-title.avif" alt="" class="w-10 h-10 object-contain" />
          <p class="text-sm" style="color: #dbb6b4;">Make a Reservation</p>
        </div>
        <h2
          class="font-medium text-white mb-8"
          style="font-family: 'Manrope', sans-serif; font-size: 1.75rem;"
        >
          Book Your Table
        </h2>
        <div class="space-y-3">
          <input
            type="text"
            placeholder="Full Name*"
            class="w-full text-white placeholder-white/40 rounded-md px-4 py-3 text-sm focus:outline-none"
            style="background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.15);"
          />
          <input
            type="email"
            placeholder="Email Address*"
            class="w-full text-white placeholder-white/40 rounded-md px-4 py-3 text-sm focus:outline-none"
            style="background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.15);"
          />
          <input
            type="tel"
            placeholder="+(xxx) xxx-xxxx"
            class="w-full text-white placeholder-white/40 rounded-md px-4 py-3 text-sm focus:outline-none"
            style="background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.15);"
          />
          <textarea
            placeholder="Type message here..."
            rows="4"
            class="w-full text-white placeholder-white/40 rounded-md px-4 py-3 text-sm focus:outline-none resize-none"
            style="background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.15);"
          />
          <button
            class="w-full py-4 rounded-md text-sm font-medium transition-opacity hover:opacity-90"
            style="background: #d59b4a; color: #4c2e2d;"
          >
            Reserve Now
          </button>
        </div>
      </div>
    </div>
  </section>

  <!-- Instagram Feed -->
  <section class="section-animate bg-accent py-10" :class="sectionClass(10)" data-section="10">
    <div class="overflow-hidden">
      <div class="flex">
        <img
          v-for="n in 5"
          :key="n"
          :src="`/images/bakzy/instagram-0${n}.avif`"
          :alt="`Instagram ${n}`"
          class="flex-1 object-cover"
          style="height: 320px; min-width: 0;"
        />
      </div>
    </div>
    <div class="max-w-6xl mx-auto px-10 pt-8 flex items-start gap-16">
      <p class="text-sm max-w-lg" style="color: #666;">
        Stay connected on Instagram for new arrivals, custom cakes, special offers, and a taste of daily happiness.
      </p>
      <a
        href="#"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-white flex-shrink-0"
        style="background: #8a4d26;"
      >
        @bakzybake_
      </a>
    </div>
  </section>
</template>
