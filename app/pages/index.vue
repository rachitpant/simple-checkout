<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, Plus, Minus, Flame, Truck, Clock, ChevronDown } from 'lucide-vue-next'
import {
  heroData,
  features,
  products,
  featureCards,
  testimonials,
  blogPosts,
  faqs,
  ctaBanner
} from '~/data/neonstack'

useHead({
  title: 'Neon Stack — Portland\'s Boldest Smash Burger',
  meta: [
    { name: 'description', content: 'Hand-pressed smash burgers, fresh never frozen, open late every night. SE Portland, Oregon.' }
  ]
})

const activeFeature = ref(0)
const activeTestimonial = ref(0)

const openFaq = ref<number | null>(null)
const toggleFaq = (index: number) => {
  openFaq.value = openFaq.value === index ? null : index
}

const featureIcons: Record<string, any> = {
  '700° flat-top': Flame,
  'Daily delivery': Truck,
  'Open until 2am': Clock
}

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()
</script>

<template>
  <div>
    <!-- Hero Section -->
    <section
      class="px-4 sm:px-6 pt-[72px] transition-all duration-700 ease-out"
      :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
    >
      <div class="max-w-[1272px] mx-auto">
        <div class="relative bg-[#0a0a0a] rounded-[32px] sm:rounded-[48px] overflow-hidden min-h-[500px] sm:min-h-[600px] lg:min-h-[700px]">
          <!-- Background image -->
          <img
            src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1400&q=80"
            alt="Neon Stack smash burger"
            class="absolute inset-0 w-full h-full object-cover"
          >
          <!-- Dark overlay -->
          <div class="absolute inset-0 bg-black/65 z-[1]" />

          <!-- Neon orange accent line at top -->
          <div class="absolute top-0 left-0 right-0 h-1 bg-[#ff5c00] z-[3]" />

          <!-- Hero Content -->
          <div class="relative z-[2] flex flex-col lg:flex-row h-full min-h-[500px] sm:min-h-[600px] lg:min-h-[700px]">
            <!-- Left content -->
            <div class="flex-1 flex flex-col justify-end p-8 sm:p-10 lg:p-12">
              <div
                class="inline-flex items-center gap-2 bg-[#ff5c00]/20 border border-[#ff5c00]/40 text-[#ff8040] text-xs font-semibold uppercase tracking-widest px-4 py-1.5 rounded-full mb-6 w-fit transition-all duration-700 ease-out"
                :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
                style="transition-delay: 100ms"
              >
                SE Portland, Oregon
              </div>
              <h1
                class="text-white text-4xl sm:text-5xl lg:text-[64px] font-bold leading-[1.05] tracking-[-1px] mb-6 max-w-xl transition-all duration-700 ease-out"
                :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
                style="transition-delay: 200ms"
              >
                {{ heroData.title }}
              </h1>
              <p
                class="text-white/70 text-base sm:text-lg mb-8 max-w-md transition-all duration-700 ease-out"
                :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
                style="transition-delay: 400ms"
              >
                {{ heroData.subtitle }}
              </p>
              <div
                class="transition-all duration-700 ease-out"
                :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
                style="transition-delay: 600ms"
              >
                <NuxtLink
                  :to="heroData.ctaLink"
                  class="inline-flex items-center bg-[#ff5c00] text-white px-8 py-3.5 rounded-full font-semibold text-base hover:bg-[#e04e00] transition-colors"
                >
                  {{ heroData.ctaText }}
                  <ArrowRight class="ml-2 w-4 h-4" />
                </NuxtLink>
              </div>
            </div>

            <!-- Right: video card -->
            <div
              class="lg:absolute lg:bottom-8 lg:right-8 p-8 lg:p-0 transition-all duration-700 ease-out"
              :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'"
              style="transition-delay: 500ms"
            >
              <div class="bg-white rounded-[32px] p-5 max-w-[360px] shadow-lg">
                <div class="flex items-center gap-4 mb-4">
                  <div class="relative w-28 h-20 bg-gray-100 rounded-2xl overflow-hidden flex-shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=300&q=80"
                      alt="Burger on griddle"
                      class="w-full h-full object-cover"
                    >
                    <div class="absolute inset-0 flex items-center justify-center">
                      <div class="w-8 h-8 bg-[#ff5c00] rounded-full flex items-center justify-center">
                        <svg class="w-3 h-3 text-white ml-0.5" fill="currentColor" viewBox="0 0 8 10"><path d="M0 0l8 5-8 5z"/></svg>
                      </div>
                    </div>
                  </div>
                  <p class="text-[#0a0a0a] text-sm font-medium leading-snug">
                    {{ heroData.videoQuote }}
                  </p>
                </div>
                <button class="flex items-center gap-2 text-[#ff5c00] text-sm font-semibold hover:opacity-70 transition-opacity">
                  <span>{{ heroData.videoCtaText }}</span>
                  <ArrowRight class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- How we make it — accordion tabs -->
    <section
      class="section-animate py-20 lg:py-28"
      :class="sectionClass(0)"
      data-section="0"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-12 gap-4">
          <h2 class="text-[#0a0a0a] text-3xl sm:text-4xl lg:text-[48px] font-bold leading-tight tracking-[-0.48px]">
            How we make it
          </h2>
          <NuxtLink
            to="/order"
            class="inline-flex items-center bg-[#ff5c00] text-white px-8 py-3 rounded-full font-semibold text-base hover:bg-[#e04e00] transition-colors self-start sm:self-auto"
          >
            Order Now
          </NuxtLink>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <!-- Left: accordion -->
          <div class="space-y-0">
            <div
              v-for="(feature, index) in features"
              :key="feature.id"
              class="border-b border-gray-200 cursor-pointer"
              @click="activeFeature = index"
            >
              <div class="flex items-start justify-between py-6 gap-4">
                <div class="flex-1">
                  <h3
                    class="text-xl font-semibold mb-2 tracking-[-0.48px] transition-colors"
                    :class="activeFeature === index ? 'text-[#ff5c00]' : 'text-[#0a0a0a]'"
                  >
                    {{ feature.title }}
                  </h3>
                  <div
                    class="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
                    :class="activeFeature === index ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
                  >
                    <p class="text-[#444] text-base leading-relaxed overflow-hidden">
                      {{ feature.description }}
                    </p>
                  </div>
                </div>
                <button class="w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1">
                  <Plus v-if="activeFeature !== index" class="w-5 h-5 text-[#444]" />
                  <Minus v-else class="w-5 h-5 text-[#ff5c00]" />
                </button>
              </div>
            </div>
          </div>

          <!-- Right: image -->
          <div class="bg-[#0a0a0a] rounded-[32px] aspect-[4/3] overflow-hidden relative">
            <img
              src="https://images.unsplash.com/photo-1520072959219-c595dc870360?w=800&q=80"
              alt="Smash burger being pressed on flat-top"
              class="w-full h-full object-cover opacity-80"
            >
            <div class="absolute bottom-6 left-6 bg-[#ff5c00] text-white text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full">
              700° flat-top
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Signature Burgers -->
    <section class="py-20">
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="text-center mb-12">
          <h2 class="text-[#0a0a0a] text-3xl sm:text-4xl lg:text-[48px] font-bold leading-tight tracking-[-0.48px] mb-4">
            The signatures
          </h2>
          <p class="text-[#444] text-base max-w-lg mx-auto">
            Two burgers. Both perfect. Pick your level.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <NuxtLink
            v-for="(product, idx) in products"
            :key="product.id"
            :to="product.ctaLink"
            class="section-animate group block bg-[#0a0a0a] rounded-[32px] overflow-hidden hover:shadow-xl transition-shadow"
            :class="sectionClass(10 + idx)"
            :data-section="10 + idx"
            :style="{ transitionDelay: `${idx * 150}ms` }"
          >
            <div class="aspect-[4/3] overflow-hidden relative">
              <img
                :src="idx === 0
                  ? 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80'
                  : 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=800&q=80'"
                :alt="product.name"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              >
              <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div class="absolute bottom-6 left-6">
                <h3 class="text-white text-3xl font-bold tracking-[-0.48px]">
                  {{ product.name }}
                </h3>
              </div>
            </div>
            <div class="px-8 py-6">
              <p class="text-[#a0a0a0] text-sm leading-relaxed mb-4">{{ product.description }}</p>
              <div class="flex items-center gap-2 text-[#ff5c00] font-semibold text-sm">
                <span>{{ product.ctaText }}</span>
                <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </NuxtLink>
        </div>

        <div class="text-center">
          <NuxtLink
            to="/order"
            class="inline-flex items-center bg-[#0a0a0a] text-white px-8 py-3 rounded-full font-semibold text-base hover:bg-[#222] transition-colors"
          >
            See full menu
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- The kitchen — image + story -->
    <section
      class="section-animate py-20"
      :class="sectionClass(1)"
      data-section="1"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="bg-[#0a0a0a] rounded-[32px] overflow-hidden">
          <div class="grid grid-cols-1 lg:grid-cols-2">
            <!-- Left: image -->
            <div class="relative aspect-square lg:aspect-auto min-h-[400px] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80"
                alt="Neon Stack kitchen at night"
                class="w-full h-full object-cover opacity-80"
              >
              <div class="absolute inset-0 bg-gradient-to-r from-transparent to-[#0a0a0a]/60" />
            </div>

            <!-- Right: content -->
            <div class="p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
              <p class="text-[#ff5c00] text-xs font-bold uppercase tracking-widest mb-4">
                The kitchen
              </p>
              <h2 class="text-white text-3xl sm:text-4xl lg:text-[48px] font-bold leading-tight tracking-[-0.48px] mb-6">
                Built in a 400 sq ft kitchen on Division
              </h2>
              <p class="text-[#a0a0a0] text-base mb-8 leading-relaxed">
                No fryers. No walk-in freezer. One flat-top, one exhaust hood, and a team that cares way too much about crust. That's the whole setup.
              </p>
              <div class="space-y-0 mb-8">
                <div class="py-4 border-b border-[#222] text-[#f0f0f0] font-medium">
                  Beef ground fresh every morning
                </div>
                <div class="py-4 border-b border-[#222] text-[#f0f0f0] font-medium">
                  Buns baked by Little T Baker in SE
                </div>
                <div class="py-4 border-b border-[#222] text-[#f0f0f0] font-medium">
                  Sauce made in-house, recipe locked
                </div>
              </div>
              <div>
                <NuxtLink
                  to="/about"
                  class="inline-flex items-center bg-[#ff5c00] text-white px-8 py-3 rounded-full font-semibold text-base hover:bg-[#e04e00] transition-colors"
                >
                  Our story
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Why Neon Stack — feature cards -->
    <section class="py-20">
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-12 gap-4">
          <h2 class="text-[#0a0a0a] text-3xl sm:text-4xl lg:text-[48px] font-bold leading-tight tracking-[-0.48px]">
            Why Neon Stack
          </h2>
          <NuxtLink
            to="/order"
            class="inline-flex items-center bg-[#0a0a0a] text-white px-8 py-3 rounded-full font-semibold text-base hover:bg-[#222] transition-colors self-start sm:self-auto"
          >
            Order Now
          </NuxtLink>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="(card, idx) in featureCards"
            :key="card.title"
            class="section-animate"
            :class="sectionClass(20 + idx)"
            :data-section="20 + idx"
            :style="{ transitionDelay: `${idx * 150}ms` }"
          >
            <div class="bg-[#0a0a0a] rounded-[32px] aspect-[4/3] mb-6 overflow-hidden relative flex items-end p-6">
              <img
                :src="[
                  'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&q=80',
                  'https://images.unsplash.com/photo-1606131731446-5568d87113aa?w=600&q=80',
                  'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=600&q=80'
                ][idx]"
                :alt="card.title"
                class="absolute inset-0 w-full h-full object-cover opacity-60"
              >
              <div class="relative z-10 w-10 h-10 bg-[#ff5c00] rounded-xl flex items-center justify-center">
                <component :is="featureIcons[card.title] || Flame" class="w-5 h-5 text-white" />
              </div>
            </div>
            <h3 class="text-[#0a0a0a] text-xl font-bold tracking-[-0.48px] mb-3">
              {{ card.title }}
            </h3>
            <p class="text-[#444] text-base leading-relaxed">
              {{ card.description }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Banner -->
    <section
      class="section-animate py-20 lg:py-28"
      :class="sectionClass(2)"
      data-section="2"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="bg-[#ff5c00] rounded-[32px] px-8 sm:px-16 py-16 text-center">
          <h2 class="text-white text-3xl sm:text-4xl lg:text-[56px] font-bold leading-tight tracking-[-0.48px] mb-4 max-w-3xl mx-auto">
            {{ ctaBanner.title }}
          </h2>
          <p class="text-white/80 text-base mb-10 max-w-xl mx-auto">
            {{ ctaBanner.subtitle }}
          </p>
          <NuxtLink
            to="/order"
            class="inline-flex items-center bg-white text-[#ff5c00] px-8 py-3.5 rounded-full font-bold text-base hover:bg-gray-50 transition-colors"
          >
            Order for pickup
            <ArrowRight class="ml-2 w-4 h-4" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section
      class="section-animate py-20"
      :class="sectionClass(3)"
      data-section="3"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="flex flex-wrap gap-4 mb-8 border-b border-gray-200 pb-4">
          <button
            v-for="(testimonial, index) in testimonials"
            :key="testimonial.id"
            class="flex items-center gap-3 px-4 py-2 rounded-full transition-colors text-sm font-medium"
            :class="activeTestimonial === index ? 'bg-[#0a0a0a] text-white' : 'text-[#444] hover:bg-gray-100'"
            @click="activeTestimonial = index"
          >
            {{ testimonial.name }}
          </button>
        </div>

        <div class="max-w-4xl">
          <div class="text-[#ff5c00] text-6xl font-serif mb-4 leading-none">
            "
          </div>
          <p class="text-[#0a0a0a] text-2xl sm:text-3xl lg:text-4xl font-bold leading-snug tracking-[-0.48px] mb-8">
            {{ testimonials[activeTestimonial]?.quote }}
          </p>
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-[#ff5c00]/20 rounded-full flex-shrink-0 flex items-center justify-center">
              <span class="text-[#ff5c00] font-bold text-lg">{{ testimonials[activeTestimonial]?.name.charAt(0) }}</span>
            </div>
            <div>
              <p class="text-[#0a0a0a] font-semibold">
                {{ testimonials[activeTestimonial]?.name }}
              </p>
              <p class="text-[#888] text-sm">
                {{ testimonials[activeTestimonial]?.role }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- From the grill — updates -->
    <section
      class="section-animate py-20"
      :class="sectionClass(4)"
      data-section="4"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="mb-12">
          <h2 class="text-[#0a0a0a] text-3xl sm:text-4xl lg:text-[48px] font-bold leading-tight tracking-[-0.48px] mb-4">
            From the grill
          </h2>
          <p class="text-[#444] text-base max-w-lg">
            Menu news, sourcing stories, and the occasional rant about burger culture.
          </p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          <!-- Featured post -->
          <div class="bg-[#0a0a0a] rounded-[32px] overflow-hidden">
            <div class="aspect-[4/3] relative overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1562802378-063ec186a863?w=800&q=80"
                alt="Crispy chicken stack"
                class="w-full h-full object-cover opacity-80"
              >
              <div class="absolute bottom-6 left-6 flex gap-2">
                <span class="bg-[#ff5c00] text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide">
                  {{ blogPosts[0]?.category }}
                </span>
                <span class="bg-black/60 text-white px-4 py-1.5 rounded-full text-xs">
                  {{ blogPosts[0]?.date }}
                </span>
              </div>
            </div>
            <div class="p-8">
              <h3 class="text-white text-xl font-bold tracking-[-0.48px] mb-3">
                {{ blogPosts[0]?.title }}
              </h3>
              <p class="text-[#a0a0a0] text-base">
                {{ blogPosts[0]?.excerpt }}
              </p>
            </div>
          </div>

          <!-- Stacked posts -->
          <div class="space-y-0">
            <div
              v-for="post in blogPosts.slice(1)"
              :key="post.id"
              class="flex items-start gap-4 py-6 border-b border-gray-200"
            >
              <div class="flex-1">
                <h4 class="text-[#0a0a0a] text-lg font-bold tracking-[-0.48px] mb-3">
                  {{ post.title }}
                </h4>
                <div class="flex items-center gap-3">
                  <span class="bg-[#ff5c00]/10 text-[#ff5c00] px-4 py-1.5 rounded-full text-xs font-semibold border border-[#ff5c00]/20">
                    {{ post.category }}
                  </span>
                  <span class="bg-gray-50 px-4 py-1.5 rounded-full text-xs text-[#888] border border-gray-200">
                    {{ post.date }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="text-center">
          <NuxtLink
            to="/about"
            class="inline-flex items-center bg-white text-[#0a0a0a] px-8 py-3 rounded-full font-semibold text-base border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            Read more
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section
      id="faq"
      class="section-animate py-20 lg:py-28"
      :class="sectionClass(5)"
      data-section="5"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-12 gap-4">
          <h2 class="text-[#0a0a0a] text-3xl sm:text-4xl lg:text-[48px] font-bold leading-tight tracking-[-0.48px]">
            FAQs
          </h2>
          <NuxtLink
            to="/order"
            class="inline-flex items-center bg-[#ff5c00] text-white px-8 py-3 rounded-full font-semibold text-base hover:bg-[#e04e00] transition-colors self-start sm:self-auto"
          >
            Order Now
          </NuxtLink>
        </div>

        <div class="max-w-3xl">
          <div
            v-for="(faq, index) in faqs"
            :key="index"
            class="border-b border-gray-200"
          >
            <button
              class="w-full flex items-center justify-between py-6 text-left"
              @click="toggleFaq(index)"
            >
              <h3 class="text-[#0a0a0a] text-lg sm:text-xl font-semibold tracking-[-0.48px] pr-4">
                {{ faq.question }}
              </h3>
              <ChevronDown
                class="w-5 h-5 text-[#444] flex-shrink-0 transition-transform duration-300"
                :class="openFaq === index ? 'rotate-180 text-[#ff5c00]' : ''"
              />
            </button>
            <div
              class="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
              :class="openFaq === index ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
            >
              <div class="overflow-hidden">
                <p class="text-[#444] text-base leading-relaxed pb-6">
                  {{ faq.answer }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
