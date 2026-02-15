<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { ArrowRight, Users, Heart, Trophy, Zap, MapPin, UserPlus, Sliders, Calendar, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import {
  heroData,
  galleryImages,
  whoWeAreText,
  whyChooseItems,
  activities,
  howToJoinSteps,
  testimonials,
  ctaBanner
} from '~/data/padelthon'

useHead({
  title: 'Ember & Grain — Wood-Fired Cooking, Seasonal Ingredients',
  meta: [
    { name: 'description', content: 'We source local, cook seasonal, and plate every dish with care. Order fresh food for pickup today.' }
  ]
})

const activeStep = ref(0)
const currentTestimonial = ref(0)
const nextTestimonial = () => { currentTestimonial.value = (currentTestimonial.value + 1) % testimonials.length }
const prevTestimonial = () => { currentTestimonial.value = currentTestimonial.value === 0 ? testimonials.length - 1 : currentTestimonial.value - 1 }

const whyIcons: Record<string, any> = { users: Users, heart: Heart, trophy: Trophy, zap: Zap }
const stepIcons: Record<string, any> = { 'map-pin': MapPin, 'user-plus': UserPlus, 'sliders': Sliders, 'calendar': Calendar, 'users': Users }

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

// Activities section: margin animation + sticky scroll
const activitiesRef = ref<HTMLElement | null>(null)
const activitiesExpanded = ref(false)
let activitiesObserver: IntersectionObserver | null = null

onMounted(() => {
  if (activitiesRef.value) {
    activitiesObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          activitiesExpanded.value = true
          activitiesObserver?.disconnect()
        }
      },
      { threshold: 0.05 }
    )
    activitiesObserver.observe(activitiesRef.value)
  }
})

onBeforeUnmount(() => {
  activitiesObserver?.disconnect()
})
</script>

<template>
  <div>
    <!-- Hero Section — sticky so content slides over it -->
    <section
      class="sticky top-0 z-0 px-4 sm:px-6 pt-4 min-h-screen flex items-center transition-all duration-700 ease-out"
      :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'"
    >
      <div class="max-w-[1272px] mx-auto text-center py-12 lg:py-20 w-full">
        <h1
          class="text-6xl sm:text-7xl lg:text-[112px] leading-[0.9] mb-2 transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
          style="font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-weight: 600; transition-delay: 200ms; letter-spacing: normal;"
        >
          {{ heroData.scriptTitle }}
        </h1>
        <h1
          class="text-5xl sm:text-6xl lg:text-[112px] font-medium leading-[0.9] tracking-[-4px] text-[#1a1a17] mb-8 transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
          style="transition-delay: 400ms"
        >
          {{ heroData.mainTitle }}
        </h1>
        <p
          class="text-[#7a7860] text-base sm:text-lg max-w-2xl mx-auto mb-8 transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
          style="transition-delay: 500ms"
        >
          {{ heroData.subtitle }}
        </p>
        <div
          class="flex items-center justify-center gap-4 flex-wrap transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
          style="transition-delay: 600ms"
        >
          <NuxtLink
            :to="heroData.ctaLink"
            class="inline-flex items-center gap-2 bg-[#d1f44b] text-[#365001] px-6 py-3 rounded-full font-medium text-base hover:brightness-105 transition-all"
          >
            {{ heroData.ctaText }} <ArrowRight class="w-4 h-4" />
          </NuxtLink>
          <NuxtLink
            :to="heroData.secondaryCtaLink"
            class="inline-flex items-center gap-2 border border-[#b0ad8e] text-[#1a1a17] px-6 py-3 rounded-full font-medium text-base hover:bg-[#eae9de] transition-all"
          >
            {{ heroData.secondaryCtaText }} <ArrowRight class="w-4 h-4" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Content wrapper — slides over the sticky hero -->
    <div class="relative z-10 bg-[#f4f3ea]">

    <!-- Photo Gallery Grid -->
    <section class="px-4 sm:px-6 mb-20">
      <div class="max-w-[1272px] mx-auto">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div
            v-for="(img, idx) in galleryImages"
            :key="idx"
            class="relative rounded-[16px] overflow-hidden aspect-[3/4] group"
          >
            <img
              :src="img.src"
              :alt="img.alt"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            >
            <span class="absolute top-4 left-4 bg-[#d1f44b] text-[#365001] px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider">{{ img.label }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Who We Are -->
    <section
      class="section-animate py-20 lg:py-28"
      :class="sectionClass(0)"
      data-section="0"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="text-center mb-8">
          <span class="section-label">WHO WE ARE</span>
        </div>
        <h2 class="text-3xl sm:text-4xl lg:text-[56px] font-medium leading-[1.1] tracking-[-2px] text-[#1a1a17] text-center max-w-5xl mx-auto">
          {{ whoWeAreText }}
        </h2>
      </div>
    </section>

    <!-- Why Players Choose Us -->
    <section
      class="section-animate py-20"
      :class="sectionClass(1)"
      data-section="1"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="text-center mb-6">
          <span class="section-label">Why Guests Keep Coming Back</span>
        </div>
        <h2 class="text-3xl sm:text-4xl lg:text-[48px] font-medium leading-[1.1] tracking-[-2px] text-[#1a1a17] text-center max-w-4xl mx-auto mb-16">
          Eating here isn't just about the food — it's about being somewhere that genuinely cares about what ends up on your plate.
        </h2>
        <div class="rounded-[24px] overflow-hidden aspect-[2.5/1] bg-gray-200 mb-12 relative">
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1400&q=80"
            alt="Kitchen"
            class="w-full h-full object-cover"
          >
          <div class="absolute bottom-6 left-6 bg-[#1a1a17]/70 backdrop-blur-sm rounded-xl px-4 py-2">
            <p class="text-white text-sm font-medium">
              Joseph Han
            </p>
            <p class="text-white/70 text-xs uppercase tracking-wider">
              HEAD CHEF
            </p>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-0 border-t border-[#d5d3bd]">
          <div
            v-for="(item, idx) in whyChooseItems"
            :key="item.title"
            class="section-animate flex items-start gap-6 py-8 px-4 border-b border-[#d5d3bd]"
            :class="[sectionClass(10 + idx), idx % 2 === 0 ? 'md:border-r md:border-[#d5d3bd]' : '']"
            :data-section="10 + idx"
            :style="{ transitionDelay: `${idx * 100}ms` }"
          >
            <div class="w-10 h-10 rounded-full bg-[#d1f44b] flex items-center justify-center flex-shrink-0">
              <component
                :is="whyIcons[item.icon]"
                class="w-5 h-5 text-[#365001]"
              />
            </div>
            <div class="flex-1">
              <h3 class="text-xl font-medium text-[#1a1a17] mb-2 tracking-[-0.5px]">
                {{ item.title }}
              </h3>
              <p class="text-[#7a7860] text-sm leading-relaxed">
                {{ item.description }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Activities - Blue Sticky Section -->
    <section
      ref="activitiesRef"
      class="relative py-2"
      style="overflow: clip"
    >
      <!-- Animated blue background -->
      <div
        class="absolute top-0 bottom-0 bg-secondary transition-all duration-700 ease-out"
        :class="activitiesExpanded ? 'left-0 right-0 rounded-none' : 'left-4 right-4 sm:left-6 sm:right-6 rounded-[24px]'"
      />

      <!-- Decorative diagonal lines -->
      <div class="absolute inset-0 pointer-events-none z-[5] overflow-hidden">
        <div
          class="absolute w-[2px] h-[300%] bg-white/20 -top-[50%] left-[5%]"
          style="transform: rotate(20deg); transform-origin: center center"
        />
        <div
          class="absolute w-[2px] h-[300%] bg-white/20 -top-[50%] left-[5%]"
          style="transform: rotate(20deg); transform-origin: center center"
        />
        <div
          class="absolute w-[2px] h-[300%] bg-white/20 -top-[50%] left-[35%]"
          style="transform: rotate(20deg); transform-origin: center center"
        />
        <div
          class="absolute w-[2px] h-[300%] bg-white/20 -top-[50%] left-[70%]"
          style="transform: rotate(20deg); transform-origin: center center"
        />
      </div>

      <!-- Mobile / Tablet: standard layout -->
      <div class="lg:hidden relative z-10 p-8 sm:p-12">
        <div class="text-center mb-8">
          <span class="inline-flex items-center px-4 py-2 border border-white/30 rounded-full text-xs font-medium uppercase tracking-wider text-white/80">FROM OUR KITCHEN</span>
        </div>
        <h2 class="text-3xl sm:text-4xl font-medium leading-[1.1] tracking-[-2px] text-white text-center max-w-3xl mx-auto mb-12">
          From morning grain bowls to <em style="font-family: Georgia, serif;">slow wood-fired mains</em> — made fresh, every day.
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            v-for="activity in activities"
            :key="activity.title"
            class="bg-white rounded-[20px] overflow-hidden group"
          >
            <div class="aspect-[4/3] overflow-hidden">
              <img
                :src="activity.image"
                :alt="activity.title"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              >
            </div>
            <div class="p-6">
              <h3 class="text-[#1a1a17] text-xl font-medium tracking-[-0.5px] mb-3">
                {{ activity.title }}
              </h3>
              <NuxtLink
                :to="activity.link"
                class="inline-flex items-center gap-2 text-[#365001] text-sm font-medium hover:gap-3 transition-all"
              >
                Discover Service <ArrowRight class="w-4 h-4" />
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>

      <!-- Desktop: Sticky scroll layout -->
      <div class="hidden lg:block relative">
        <!-- Sticky centered title (stays pinned while cards scroll) -->
        <div class="sticky top-16 z-10 text-center pointer-events-none pt-24 pb-16">
          <span class="inline-flex items-center px-4 py-2 border border-white/30 rounded-full text-xs font-medium uppercase tracking-wider text-white/80 mb-8">FROM OUR KITCHEN</span>
          <h2 class="text-4xl lg:text-[56px] font-medium leading-[1.1] tracking-[-2px] text-white max-w-md mx-auto">
            From morning grain bowls to <em style="font-family: Georgia, serif;">slow wood-fired mains</em> — made fresh, every day.
          </h2>
        </div>

        <!-- Scrolling cards at left/right edges -->
        <div class="relative max-w-[1200px] mx-auto px-8 pb-32">
          <div class="flex flex-col gap-16">
            <!-- Row 1 -->
            <div class="flex justify-between items-start">
              <div class="w-[300px] pt-48">
                <NuxtLink
                  :to="activities[0].link"
                  class="block bg-white rounded-[16px] overflow-hidden group hover:shadow-card-hover transition-all duration-300"
                >
                  <div class="aspect-[4/3] overflow-hidden">
                    <img
                      :src="activities[0].image"
                      :alt="activities[0].title"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    >
                  </div>
                  <div class="p-5">
                    <h3 class="text-[#1a1a17] text-lg font-medium tracking-[-0.5px] mb-2">{{ activities[0].title }}</h3>
                    <span class="inline-flex items-center gap-2 text-[#365001] text-sm font-medium group-hover:gap-3 transition-all">
                      Explore Dishes <ArrowRight class="w-4 h-4" />
                    </span>
                  </div>
                </NuxtLink>
              </div>
              <div class="w-[340px]">
                <NuxtLink
                  :to="activities[1].link"
                  class="block bg-white rounded-[16px] overflow-hidden group hover:shadow-card-hover transition-all duration-300"
                >
                  <div class="aspect-[4/3] overflow-hidden">
                    <img
                      :src="activities[1].image"
                      :alt="activities[1].title"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    >
                  </div>
                  <div class="p-5">
                    <h3 class="text-[#1a1a17] text-lg font-medium tracking-[-0.5px] mb-2">{{ activities[1].title }}</h3>
                    <span class="inline-flex items-center gap-2 text-[#365001] text-sm font-medium group-hover:gap-3 transition-all">
                      Explore Dishes <ArrowRight class="w-4 h-4" />
                    </span>
                  </div>
                </NuxtLink>
              </div>
            </div>
            <!-- Row 2 -->
            <div class="flex justify-between items-start">
              <div class="w-[340px] pt-48">
                <NuxtLink
                  :to="activities[2].link"
                  class="block bg-white rounded-[16px] overflow-hidden group hover:shadow-card-hover transition-all duration-300"
                >
                  <div class="aspect-[4/3] overflow-hidden">
                    <img
                      :src="activities[2].image"
                      :alt="activities[2].title"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    >
                  </div>
                  <div class="p-5">
                    <h3 class="text-[#1a1a17] text-lg font-medium tracking-[-0.5px] mb-2">{{ activities[2].title }}</h3>
                    <span class="inline-flex items-center gap-2 text-[#365001] text-sm font-medium group-hover:gap-3 transition-all">
                      Explore Dishes <ArrowRight class="w-4 h-4" />
                    </span>
                  </div>
                </NuxtLink>
              </div>
              <div class="w-[280px]">
                <NuxtLink
                  :to="activities[3].link"
                  class="block bg-white rounded-[16px] overflow-hidden group hover:shadow-card-hover transition-all duration-300"
                >
                  <div class="aspect-[4/3] overflow-hidden">
                    <img
                      :src="activities[3].image"
                      :alt="activities[3].title"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    >
                  </div>
                  <div class="p-5">
                    <h3 class="text-[#1a1a17] text-lg font-medium tracking-[-0.5px] mb-2">{{ activities[3].title }}</h3>
                    <span class="inline-flex items-center gap-2 text-[#365001] text-sm font-medium group-hover:gap-3 transition-all">
                      Explore Dishes <ArrowRight class="w-4 h-4" />
                    </span>
                  </div>
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- How to Join -->
    <section
      class="section-animate py-20 lg:py-28"
      :class="sectionClass(2)"
      data-section="2"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div>
            <span class="section-label mb-6 inline-block">HOW TO ORDER</span>
            <h2 class="text-3xl sm:text-4xl lg:text-[48px] font-medium leading-[1.1] tracking-[-2px] text-[#1a1a17] mb-10">
              We'll walk you through everything — from browsing the menu to picking up your order hot and ready.
            </h2>
            <div class="space-y-0">
              <div
                v-for="(step, idx) in howToJoinSteps"
                :key="step.title"
                class="border-b border-[#d5d3bd] cursor-pointer"
                @click="activeStep = idx"
              >
                <div class="flex items-center gap-4 py-5">
                  <div
                    class="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors"
                    :class="activeStep === idx ? 'bg-[#d1f44b]' : 'bg-[#eae9de]'"
                  >
                    <component
                      :is="stepIcons[step.icon]"
                      class="w-5 h-5"
                      :class="activeStep === idx ? 'text-[#365001]' : 'text-[#7a7860]'"
                    />
                  </div>
                  <h3 class="text-lg font-medium text-[#1a1a17] tracking-[-0.5px]">
                    {{ step.title }}
                  </h3>
                </div>
                <div
                  class="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
                  :class="activeStep === idx ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
                >
                  <p class="text-[#7a7860] text-sm leading-relaxed overflow-hidden pl-14 pb-5">
                    {{ step.description }}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div class="rounded-[24px] overflow-hidden aspect-[3/4] sticky top-24">
            <img
              src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80"
              alt="Kitchen in action"
              class="w-full h-full object-cover"
            >
          </div>
        </div>
        <div class="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 py-6 border-t border-[#d5d3bd]">
          <p class="text-[#7a7860] text-sm">
            Have a question before you order? We are happy to help with anything.
          </p>
          <NuxtLink
            to="/about"
            class="inline-flex items-center gap-2 border border-[#b0ad8e] text-[#1a1a17] px-5 py-2.5 rounded-full text-sm font-medium hover:bg-[#eae9de] transition-all"
          >
            Ask us Anything <ArrowRight class="w-4 h-4" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Gear Store -->
    <section
      class="section-animate py-20"
      :class="sectionClass(3)"
      data-section="3"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="text-center mb-6">
          <span class="section-label">ORDER ONLINE</span>
        </div>
        <h2 class="text-3xl sm:text-4xl lg:text-[48px] font-medium leading-[1.1] tracking-[-2px] text-[#1a1a17] text-center max-w-4xl mx-auto mb-12">
          From small plates to wood-fired mains — every dish is made fresh with seasonal ingredients sourced from our local suppliers.
        </h2>
        <div class="text-center">
          <NuxtLink
            to="/order"
            class="inline-flex items-center gap-2 bg-[#d1f44b] text-[#365001] px-6 py-3 rounded-full font-medium text-base hover:brightness-105 transition-all"
          >
            View Full Menu <ArrowRight class="w-4 h-4" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section
      class="section-animate py-20"
      :class="sectionClass(4)"
      data-section="4"
    >
      <div class="max-w-[1272px] mx-auto px-4 sm:px-6">
        <div class="mb-6">
          <span class="section-label">What Our Guests Say</span>
        </div>
        <h2 class="text-3xl sm:text-4xl lg:text-[48px] font-medium leading-[1.1] tracking-[-2px] text-[#1a1a17] max-w-4xl mb-10">
          From first-timers to regulars who eat here three times a week — these are the people who've made Ember & Grain their table.
        </h2>
        <div class="flex justify-end gap-2 mb-8">
          <button
            class="w-10 h-10 rounded-full border border-[#b0ad8e] flex items-center justify-center hover:bg-[#eae9de] transition-colors"
            @click="prevTestimonial"
          >
            <ChevronLeft class="w-5 h-5 text-[#1a1a17]" />
          </button>
          <button
            class="w-10 h-10 rounded-full border border-[#b0ad8e] flex items-center justify-center hover:bg-[#eae9de] transition-colors"
            @click="nextTestimonial"
          >
            <ChevronRight class="w-5 h-5 text-[#1a1a17]" />
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="i in 3"
            :key="i"
            class="bg-[#eae9de] rounded-[24px] p-8 flex flex-col"
          >
            <div class="text-[#d1f44b] text-5xl font-bold leading-none mb-4">
              "
            </div>
            <p class="text-[#1a1a17] text-base leading-relaxed mb-6 flex-1">
              {{ testimonials[(currentTestimonial + i - 1) % testimonials.length]?.quote }}
            </p>
            <div>
              <p class="text-[#1a1a17] font-medium text-sm">
                {{ testimonials[(currentTestimonial + i - 1) % testimonials.length]?.name }}
              </p>
              <p class="text-[#7a7860] text-xs">
                {{ testimonials[(currentTestimonial + i - 1) % testimonials.length]?.role }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="px-4 sm:px-6 py-10">
      <div class="max-w-[1272px] mx-auto relative rounded-[24px] overflow-hidden min-h-[400px] flex items-center justify-center">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1400&q=80"
          alt=""
          class="absolute inset-0 w-full h-full object-cover"
        >
        <div class="absolute inset-0 bg-[#1a1a17]/60" />
        <div class="relative z-10 text-center px-6 py-16">
          <h2
            class="text-4xl sm:text-5xl lg:text-[64px] leading-[0.9] mb-3 text-white"
            style="font-family: Georgia, serif; font-style: italic; font-weight: 600; letter-spacing: normal;"
          >
            {{ ctaBanner.scriptTitle }}
          </h2>
          <h2 class="text-3xl sm:text-4xl lg:text-[48px] font-medium leading-[1.1] tracking-[-2px] text-white mb-8">
            {{ ctaBanner.mainTitle }}
          </h2>
          <NuxtLink
            :to="ctaBanner.ctaLink"
            class="inline-flex items-center gap-2 bg-[#d1f44b] text-[#365001] px-6 py-3 rounded-full font-medium text-base hover:brightness-105 transition-all"
          >
            {{ ctaBanner.ctaText }} <ArrowRight class="w-4 h-4" />
          </NuxtLink>
        </div>
      </div>
    </section>

    </div> <!-- end content wrapper -->
  </div>
</template>
