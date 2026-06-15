<script setup lang="ts">
import {
  brandName,
  tagline,
  heroDescription,
  menuItems,
  products,
  partyCards,
  testimonials,
  galleryImages,
  cookingTabs,
  tabImages,
} from '~/data/forkly'

useHead({
  title: `${brandName} - Fresh Food, Bold Flavors`,
  meta: [
    { name: 'description', content: heroDescription },
  ],
})

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()
const activeTab = ref(cookingTabs[0])

// Testimonials scroll-driven parallax
const testimonialsRef = ref<HTMLElement | null>(null)
const testimonialCol1Y = ref(0)
const testimonialCol2Y = ref(0)
const testimonialCol3Y = ref(0)

// About section scroll-driven image rotation
const aboutImagesRef = ref<HTMLElement | null>(null)
const aboutImgOneRotation = ref(-35)
const aboutImgOneTranslateX = ref(-100)
const aboutImgOneTranslateY = ref(-100)
const aboutImgTwoRotation = ref(35)
const aboutImgTwoTranslateX = ref(100)
const aboutImgTwoTranslateY = ref(100)

onMounted(() => {
  const handleScroll = () => {
    const windowHeight = window.innerHeight

    // About section scroll-driven rotation
    if (aboutImagesRef.value) {
      const rect = aboutImagesRef.value.getBoundingClientRect()
      const startPoint = windowHeight * 0.85
      const endPoint = windowHeight * 0.3
      const progress = Math.min(1, Math.max(0, (startPoint - rect.top) / (startPoint - endPoint)))
      const eased = 1 - Math.pow(1 - progress, 3)

      aboutImgOneRotation.value = -35 * (1 - eased)
      aboutImgOneTranslateX.value = -100 * (1 - eased)
      aboutImgOneTranslateY.value = -100 * (1 - eased)
      aboutImgTwoRotation.value = 35 * (1 - eased)
      aboutImgTwoTranslateX.value = 100 * (1 - eased)
      aboutImgTwoTranslateY.value = 100 * (1 - eased)
    }

    // Testimonials scroll-driven parallax
    if (testimonialsRef.value) {
      const rect = testimonialsRef.value.getBoundingClientRect()
      const scrollProgress = Math.min(1, Math.max(0, (windowHeight - rect.top) / (windowHeight + rect.height)))
      // Each column scrolls at a different rate creating parallax
      testimonialCol1Y.value = -scrollProgress * 180
      testimonialCol2Y.value = -scrollProgress * 100
      testimonialCol3Y.value = -scrollProgress * 220
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true })
  handleScroll()

  onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
  })
})
</script>

<template>
  <!-- 1. Hero Section -->
  <section
    class="bg-cream pt-24 pb-13 relative overflow-hidden transition-all duration-700 ease-out"
    :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
  >
    <div class="max-w-7xl mx-auto px-6">
      <div class="grid md:grid-cols-2 gap-12 items-center">
        <!-- Left Column -->
        <div class="relative">
          <h1
            class="text-[86px] font-bold uppercase leading-[0.88] tracking-[-1.72px] text-dark mb-8 transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
            style="transition-delay: 200ms"
          >
            FRIES SPEAK LOUDER<span class="text-primary">@</span>
          </h1>
          <div
            class="absolute -right-4 top-[87px] -rotate-[12.4deg] z-10 transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-75'"
            style="transition-delay: 500ms"
          >
            <BtnStriped to="/order">Order Now</BtnStriped>
          </div>
          <p
            class="text-primary text-base leading-relaxed max-w-md mt-16 transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
            style="transition-delay: 400ms"
          >
            {{ heroDescription }}
          </p>
        </div>

        <!-- Right Column -->
        <div
          class="relative transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'"
          style="transition-delay: 300ms"
        >
          <div class="relative">
            <img
              src="/images/forkly/hero-banner.avif"
              alt="Banner"
              class="w-full rounded-2xl object-cover aspect-[4/3]"
            />
            <!-- Play/Pause Button Overlay -->
            <button class="absolute bottom-4 right-4 w-12 h-12 bg-cream/90 rounded-full flex items-center justify-center shadow-lg hover:bg-cream transition-colors">
              <img src="/images/forkly/pause.svg" alt="Pause video" class="w-5 h-5" />
            </button>
          </div>
          <!-- Border Shape Decoration -->
          <img
            src="/images/forkly/border-shape.png"
            alt=""
            class="absolute -bottom-4 -right-4 w-24 h-24 pointer-events-none"
          />
        </div>
      </div>

      <!-- Decorative Stars -->
      <div
        class="flex items-center gap-4 mt-8 transition-all duration-700 ease-out"
        :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
        style="transition-delay: 600ms"
      >
        <img src="/images/forkly/shape-1.svg" alt="Shape" class="w-10 h-10" />
        <img src="/images/forkly/shape-2.svg" alt="Shape" class="w-10 h-10" />
      </div>
    </div>
  </section>

  <!-- 2. Yumminess Section -->
  <section class="section-animate relative isolate overflow-hidden lg:py-[52px]" :class="sectionClass(0)" data-section="0">
    <!-- Split Background -->
    <div class="absolute inset-0 grid grid-cols-1 lg:grid-cols-[55.5%_44.5%] -z-10">
      <div class="bg-primary bg-[url('/images/forkly/element-bg.png')] bg-repeat bg-[length:auto]" />
      <div class="bg-secondary/86" />
    </div>

    <div class="max-w-[540px] md:max-w-[765px] lg:max-w-7xl mx-auto px-3 md:px-8 lg:px-6">
      <div class="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr]">
        <!-- Left Column -->
        <div class="lg:pr-10">
          <div class="max-w-[400px]">
            <h2 class="text-[28px] md:text-[48px] font-semibold uppercase leading-[1] tracking-[-0.02em] text-dark">
              YUMMINESS ON THE BRAIN
            </h2>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-8">
            <div
              v-for="item in menuItems"
              :key="item.name"
              class="group bg-peach rounded-xl p-4 pr-5 border-solid border-dark border-t border-l border-r-[4px] border-b-[4px] grid grid-cols-1 md:grid-cols-[1.4fr_1fr] lg:grid-cols-1 gap-5"
            >
              <NuxtLink to="/order" class="block overflow-hidden rounded-lg">
                <img
                  :src="item.image"
                  :alt="item.name"
                  class="w-full h-auto md:h-full lg:h-[165px] object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </NuxtLink>
              <div>
                <NuxtLink to="/order" class="font-bold text-dark text-2xl uppercase hover:text-primary transition-colors mb-2 inline-block">
                  {{ item.name }}
                </NuxtLink>
                <p class="text-dark text-base leading-6 mb-6">{{ item.description }}</p>
                <NuxtLink
                  to="/order"
                  class="inline-block bg-primary text-dark text-base font-medium uppercase tracking-[-0.04em] px-5 py-[7px] rounded hover:bg-primary-dark transition-colors"
                >
                  {{ item.price }}
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column -->
        <div class="p-6 md:p-10 lg:pl-[26px] lg:pr-0 lg:py-0 flex flex-col justify-between gap-[30px] md:gap-10">
          <div class="max-w-[520px] lg:mt-8">
            <h3 class="text-[32px] md:text-[64px] font-bold uppercase leading-[1] tracking-[-0.02em] text-dark inline">
              YOU CAN
            </h3>
            {{ ' ' }}
            <h3 class="text-[32px] md:text-[64px] font-bold uppercase leading-[1] tracking-[-0.02em] text-transparent [-webkit-text-stroke:1px_#070707] inline">
              feel the
            </h3>
            {{ ' ' }}
            <h3 class="text-[32px] md:text-[64px] font-bold uppercase leading-[1] tracking-[-0.02em] text-dark inline">
              love from our grill
            </h3>
          </div>
          <p class="text-dark text-base leading-6 max-w-[498px]">
            Forkly is more than just a restaurant&mdash;it's a place where fresh flavors meet healthy living. Our low-carb menu is designed for fitness lovers, foodies, and families alike.
          </p>
        </div>
      </div>
    </div>
  </section>

  <!-- 3. About Section -->
  <section class="section-animate bg-cream py-24 overflow-hidden" :class="sectionClass(1)" data-section="1">
    <div class="max-w-7xl mx-auto px-6 relative">
      <div class="max-w-4xl">
        <span class="section-label mb-6 inline-block">About Us</span>
        <h2 class="text-[72px] font-semibold uppercase leading-[1] text-dark mb-10">
          THE BEST LINE OF LOW-CARB, PROTEIN-RICH, FIBER-RICH PRODUCTS ANYONE CAN GET
        </h2>
        <BtnStriped to="/order">Get Started</BtnStriped>
      </div>

      <!-- About Images -->
      <div ref="aboutImagesRef" class="relative mt-16">
        <!-- Large image (left) -->
        <div
          ref="aboutImgOneWrap"
          class="w-[65%] origin-center"
          :style="{ transform: `rotate(${aboutImgOneRotation}deg) translate(${aboutImgOneTranslateX}px, ${aboutImgOneTranslateY}px)` }"
        >
          <div
            class="rounded-2xl overflow-hidden animate-about-bob"
            style="border-top: 1px solid #C94430; border-left: 1px solid #C94430; border-right: 6px solid #C94430; border-bottom: 6px solid #C94430;"
          >
            <img
              src="/images/forkly/about-one.png"
              alt="about"
              class="w-full object-cover"
            />
          </div>
        </div>
        <!-- Small image (right, overlapping into text area) -->
        <div
          ref="aboutImgTwoWrap"
          class="absolute right-0 -top-[200px] w-[30%] origin-center"
          :style="{ transform: `rotate(${aboutImgTwoRotation}deg) translate(${aboutImgTwoTranslateX}px, ${aboutImgTwoTranslateY}px)` }"
        >
          <div
            class="rounded-2xl overflow-hidden animate-about-bob-delayed"
            style="border-top: 1px solid #C94430; border-left: 1px solid #C94430; border-right: 6px solid #C94430; border-bottom: 6px solid #C94430;"
          >
            <img
              src="/images/forkly/about-two.png"
              alt="Banner"
              class="w-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 4. Products Section -->
  <section class="section-animate bg-primary py-24 relative overflow-hidden" :class="sectionClass(2)" data-section="2">
    <div class="max-w-7xl mx-auto px-6">
      <div class="flex flex-col md:flex-row md:items-end md:justify-between mb-16">
        <h2 class="text-[72px] font-semibold uppercase leading-[1] text-cream max-w-2xl">
          PROTEIN FOODS TO SUPPORT YOU
        </h2>
        <NuxtLink
          to="/order"
          class="inline-block mt-6 md:mt-0 px-6 py-3.5 rounded font-semibold text-sm uppercase tracking-tight transition-all duration-300 text-cream border border-cream hover:bg-cream hover:text-primary"
        >
          Get Started
        </NuxtLink>
      </div>

      <!-- Product Grid -->
      <ul class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <li
          v-for="(product, idx) in products"
          :key="product.name"
          class="section-animate"
          :class="sectionClass(10 + idx)"
          :data-section="10 + idx"
          :style="{ transitionDelay: `${idx * 150}ms` }"
        >
          <div class="group">
            <NuxtLink to="/order" class="block relative overflow-hidden rounded-2xl mb-4 border border-dashed border-cream">
              <img
                :src="product.image"
                :alt="product.name"
                class="w-full aspect-square object-cover rounded-2xl group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute inset-0 bg-dark/0 group-hover:bg-dark/40 transition-colors duration-300 flex items-center justify-center rounded-2xl">
                <span class="text-cream font-semibold text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">View</span>
              </div>
            </NuxtLink>
            <div class="flex items-center justify-between">
              <NuxtLink to="/order" class="text-cream font-semibold text-lg hover:text-cream/80 transition-colors">
                {{ product.name }}
              </NuxtLink>
              <span class="text-cream/80 text-sm">{{ product.price }}</span>
            </div>
          </div>
        </li>
      </ul>
    </div>

    <!-- Food Marquee -->
    <div class="mt-20 overflow-hidden">
      <div class="marquee-track">
        <img v-for="n in 8" :key="n" src="/images/forkly/foods-marquee.svg" alt="food icons" class="h-16 mx-4 opacity-30" />
      </div>
    </div>
  </section>

  <!-- 5. Hospitality / Party Section -->
  <section class="section-animate bg-cream py-24 lg:py-[120px]" :class="sectionClass(3)" data-section="3">
    <div class="max-w-[1423px] mx-auto px-6 lg:px-[60px]">
      <h2 class="text-5xl md:text-[72px] lg:text-[88px] font-semibold uppercase leading-[1] text-dark mb-12 lg:mb-16 max-w-[760px]">
        RESTAURANT HOSPITALITY AT ITS BEST
      </h2>

      <div class="flex flex-col gap-5">
        <!-- Top Row: Two cards side by side -->
        <div class="grid md:grid-cols-2 gap-5">
          <!-- New Year Party (Yellow) -->
          <div class="relative">
            <div
              class="flex flex-col sm:flex-row items-end gap-6 sm:gap-[30px] rounded-2xl p-8 sm:p-[50px] bg-secondary-light"
              style="border-top: 1px solid #C94430; border-left: 1px solid #C94430; border-right: 6px solid #C94430; border-bottom: 6px solid #C94430;"
            >
              <div class="flex-1">
                <h3 class="text-2xl font-bold text-dark uppercase mb-3">{{ partyCards[0].title }}</h3>
                <p class="text-dark text-base leading-relaxed">{{ partyCards[0].description }}</p>
              </div>
              <div class="w-full sm:w-[246px] h-[212px] rounded-xl overflow-hidden shrink-0">
                <img
                  :src="partyCards[0].image"
                  :alt="partyCards[0].title"
                  class="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <!-- Success Party (Peach/Orange) with dot pattern -->
          <div class="relative">
            <!-- Dot pattern decoration (top-right) -->
            <img
              src="/images/forkly/party-shape.svg"
              alt=""
              class="absolute -top-10 -right-10 w-[394px] h-[172px] pointer-events-none hidden lg:block animate-float"
            />
            <div
              class="flex flex-col sm:flex-row items-end gap-6 sm:gap-[30px] rounded-2xl p-8 sm:p-[50px] bg-peach relative z-10"
              style="border-top: 1px solid #C94430; border-left: 1px solid #C94430; border-right: 6px solid #C94430; border-bottom: 6px solid #C94430;"
            >
              <div class="flex-1">
                <h4 class="text-2xl font-bold text-dark uppercase mb-3">{{ partyCards[1].title }}</h4>
                <p class="text-dark text-base leading-relaxed">{{ partyCards[1].description }}</p>
              </div>
              <div class="w-full sm:w-[246px] h-[212px] rounded-xl overflow-hidden shrink-0">
                <img
                  :src="partyCards[1].image"
                  :alt="partyCards[1].title"
                  class="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Row: Kitty Party centered -->
        <div class="flex justify-center relative">
          <!-- Dot pattern decoration (bottom-left) -->
          <img
            src="/images/forkly/party-shape.svg"
            alt=""
            class="absolute top-[140px] -left-[60px] w-[394px] h-[172px] pointer-events-none hidden lg:block animate-float-reverse"
          />
          <div class="w-full md:w-1/2 relative z-10">
            <div
              class="flex flex-col sm:flex-row items-end gap-6 sm:gap-[30px] rounded-2xl p-8 sm:p-[50px] bg-green-light"
              style="border-top: 1px solid #C94430; border-left: 1px solid #C94430; border-right: 6px solid #C94430; border-bottom: 6px solid #C94430;"
            >
              <div class="flex-1">
                <h4 class="text-2xl font-bold text-dark uppercase mb-3">{{ partyCards[2].title }}</h4>
                <p class="text-dark text-base leading-relaxed">{{ partyCards[2].description }}</p>
              </div>
              <div class="w-full sm:w-[246px] h-[212px] rounded-xl overflow-hidden shrink-0">
                <img
                  :src="partyCards[2].image"
                  :alt="partyCards[2].title"
                  class="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 6. Cooking Tabs Section -->
  <section class="section-animate bg-primary py-24 relative overflow-hidden" :class="sectionClass(4)" data-section="4">
    <div class="max-w-7xl mx-auto px-6">
      <!-- Scattered Tab Buttons -->
      <div class="relative h-[320px] mb-12">
        <button
          v-for="(tab, index) in cookingTabs"
          :key="tab"
          class="absolute px-5 py-2.5 rounded font-semibold text-sm uppercase tracking-tight transition-all duration-300 cursor-pointer"
          :class="[
            activeTab === tab
              ? 'bg-cream text-primary'
              : 'bg-transparent text-cream border border-cream/40 hover:bg-cream/10',
          ]"
          :style="{
            top: [
              '10%', '25%', '55%', '40%', '65%', '78%', '90%'
            ][index],
            left: [
              '15%', '45%', '5%', '35%', '20%', '10%', '40%'
            ][index],
          }"
          @click="activeTab = tab"
        >
          {{ tab }}
        </button>

        <!-- Active Tab Image -->
        <div class="absolute right-0 top-0 w-1/2 h-full flex items-center justify-center">
          <div class="relative w-full max-w-md">
            <img
              :src="tabImages[activeTab]"
              :alt="activeTab"
              class="w-full rounded-2xl object-cover aspect-[4/3]"
            />
            <NuxtLink
              to="/order"
              class="absolute bottom-4 left-4 bg-cream text-primary px-5 py-2.5 rounded font-semibold text-sm uppercase tracking-tight hover:bg-cream/90 transition-colors"
            >
              Get Started
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>

    <!-- Marquee Text -->
    <div class="mt-12 overflow-hidden space-y-4">
      <div class="marquee-track whitespace-nowrap">
        <span v-for="n in 4" :key="'a' + n" class="text-cream/20 text-6xl font-bold uppercase mx-8">
          {{ n % 2 === 1 ? 'Grill. Fry. Roast. Garnish. Your way.' : 'Sear it, sauce it, serve it.' }}
        </span>
      </div>
      <div class="marquee-track-reverse whitespace-nowrap">
        <span v-for="n in 4" :key="'b' + n" class="text-cream/20 text-6xl font-bold uppercase mx-8">
          {{ n % 2 === 1 ? 'Grill. Fry. Roast. Garnish. Your way.' : 'Sear it, sauce it, serve it.' }}
        </span>
      </div>
    </div>
  </section>

  <!-- 7. Food Gallery Section -->
  <section class="section-animate bg-cream py-24" :class="sectionClass(5)" data-section="5">
    <div class="max-w-7xl mx-auto px-6">
      <div class="flex items-center justify-between mb-12">
        <h2 class="text-[48px] font-bold uppercase text-dark">FOOD GALLERY</h2>
        <a href="#" class="text-primary font-medium hover:text-primary-dark transition-colors">
          follow us @{{ brandName }}
        </a>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-3 gap-6">
        <div
          v-for="(image, index) in galleryImages"
          :key="index"
          class="overflow-hidden rounded-xl"
          :class="image.rotated ? 'rotate-2' : ''"
        >
          <img
            :src="image.src"
            :alt="image.alt"
            class="w-full h-64 object-cover rounded-xl hover:scale-105 transition-transform duration-300"
          />
        </div>
      </div>
    </div>
  </section>

  <!-- 8. Testimonials Section -->
  <section
    ref="testimonialsRef"
    class="section-animate bg-primary py-[120px] relative overflow-hidden"
    :class="sectionClass(6)"
    data-section="6"
  >
    <div class="max-w-7xl mx-auto px-6">
      <h2 class="text-[48px] font-bold uppercase text-cream text-center mb-16">
        WE HEAR FROM OUR CLIENTS
      </h2>

      <!-- Parallax Grid Container - fixed height with overflow hidden -->
      <div class="hidden md:grid md:grid-cols-3 gap-4 overflow-hidden" style="height: 680px;">
        <!-- Column 1 -->
        <div
          class="flex flex-col gap-4 will-change-transform"
          :style="{ transform: `translateY(${testimonialCol1Y}px)` }"
        >
          <div class="testimonial-card">
            <div class="flex gap-1 mb-4">
              <img v-for="s in 5" :key="s" src="/images/forkly/star.svg" alt="star" class="w-5 h-5" />
            </div>
            <p class="text-dark/70 text-sm leading-relaxed">{{ testimonials[0].text }}</p>
          </div>
          <div class="rounded-2xl overflow-hidden">
            <img :src="testimonials[0].image" alt="testimonial" class="w-full h-56 object-cover" />
          </div>
          <div class="testimonial-card">
            <div class="flex gap-1 mb-4">
              <img v-for="s in 5" :key="s" src="/images/forkly/star.svg" alt="star" class="w-5 h-5" />
            </div>
            <p class="text-dark/70 text-sm leading-relaxed">{{ testimonials[1].text }}</p>
          </div>
        </div>

        <!-- Column 2 -->
        <div
          class="flex flex-col gap-4 will-change-transform"
          :style="{ transform: `translateY(${testimonialCol2Y}px)` }"
        >
          <div class="rounded-2xl overflow-hidden">
            <img :src="testimonials[2].image" alt="testimonial" class="w-full h-56 object-cover" />
          </div>
          <div class="testimonial-card">
            <div class="flex gap-1 mb-4">
              <img v-for="s in 5" :key="s" src="/images/forkly/star.svg" alt="star" class="w-5 h-5" />
            </div>
            <p class="text-dark/70 text-sm leading-relaxed">{{ testimonials[2].text }}</p>
          </div>
          <div class="rounded-2xl overflow-hidden">
            <img :src="testimonials[3].image" alt="testimonial" class="w-full h-56 object-cover" />
          </div>
        </div>

        <!-- Column 3 -->
        <div
          class="flex flex-col gap-4 will-change-transform"
          :style="{ transform: `translateY(${testimonialCol3Y}px)` }"
        >
          <div class="testimonial-card">
            <div class="flex gap-1 mb-4">
              <img v-for="s in 5" :key="s" src="/images/forkly/star.svg" alt="star" class="w-5 h-5" />
            </div>
            <p class="text-dark/70 text-sm leading-relaxed">{{ testimonials[1].text }}</p>
          </div>
          <div class="testimonial-card">
            <div class="flex gap-1 mb-4">
              <img v-for="s in 5" :key="s" src="/images/forkly/star.svg" alt="star" class="w-5 h-5" />
            </div>
            <p class="text-dark/70 text-sm leading-relaxed">{{ testimonials[3].text }}</p>
          </div>
          <div class="rounded-2xl overflow-hidden">
            <img :src="testimonials[4].image" alt="testimonial" class="w-full h-56 object-cover" />
          </div>
          <div class="testimonial-card">
            <div class="flex gap-1 mb-4">
              <img v-for="s in 5" :key="s" src="/images/forkly/star.svg" alt="star" class="w-5 h-5" />
            </div>
            <p class="text-dark/70 text-sm leading-relaxed">{{ testimonials[4].text }}</p>
          </div>
        </div>
      </div>

      <!-- Mobile: simple stacked layout (no parallax) -->
      <div class="flex flex-col gap-4 md:hidden">
        <div v-for="(t, idx) in testimonials" :key="idx" class="testimonial-card">
          <div class="flex gap-1 mb-4">
            <img v-for="s in t.rating" :key="s" src="/images/forkly/star.svg" alt="star" class="w-5 h-5" />
          </div>
          <p class="text-dark/70 text-sm leading-relaxed">{{ t.text }}</p>
        </div>
      </div>
    </div>
  </section>

  <!-- 9. Newsletter Section -->
  <section class="section-animate bg-cream py-24" :class="sectionClass(7, 'scale-95')" data-section="7">
    <div class="max-w-7xl mx-auto px-6">
      <div class="flex flex-col md:flex-row items-center gap-12">
        <!-- Left Image -->
        <div class="flex-shrink-0 -rotate-3">
          <img
            src="/images/forkly/cta-1.png"
            alt="food"
            class="w-64 rounded-2xl object-cover"
          />
        </div>

        <!-- Center Content -->
        <div class="flex-1 text-center">
          <h2 class="text-[48px] font-bold uppercase text-dark leading-tight mb-6">
            SUBSCRIBE TO OUR NEWSLETTER
          </h2>
          <p class="text-dark/60 leading-relaxed max-w-xl mx-auto mb-8">
            Welcome to Forkly -- where flavor meets healthy living. We serve fresh, low-carb meals designed for every lifestyle, from comforting soups and crisp salads to wood-oven pizzas and party favorites.
          </p>
          <form class="flex max-w-md mx-auto" @submit.prevent>
            <input
              type="email"
              placeholder="Enter Your Email"
              class="flex-1 px-5 py-3.5 border border-dark/10 rounded-l-lg bg-cream focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
            />
            <button
              type="submit"
              class="bg-primary text-cream px-6 py-3.5 rounded-r-lg font-semibold text-sm uppercase tracking-tight hover:bg-primary-dark transition-colors whitespace-nowrap"
            >
              See All Food
            </button>
          </form>
        </div>

        <!-- Right Image -->
        <div class="flex-shrink-0 rotate-3">
          <img
            src="/images/forkly/cta-2.png"
            alt="food"
            class="w-64 rounded-2xl object-cover"
          />
        </div>
      </div>
    </div>
  </section>
</template>
