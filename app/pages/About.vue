<script setup lang="ts">
import { Star, ArrowRight, Leaf, Heart, Zap } from 'lucide-vue-next';
import {
  aboutStory,
  naturalFeatures,
  marqueeItems,
  teamMembers,
  testimonials,
} from '~/data/jucier';

useHead({
  title: 'About Us - Jucier',
  meta: [
    { name: 'description', content: 'Learn about Jucier - our story of bringing real fruit, real flavor, and real refreshment into everyday life.' },
  ],
});

const featureIcons = { leaf: Leaf, heart: Heart, zap: Zap };

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()
</script>

<template>
  <div>
    <!-- Hero Section — Our Story -->
    <section class="pt-24 pb-16 bg-cream transition-all duration-700 ease-out" :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <!-- Image placeholder -->
          <div class="flex justify-center">
            <div class="w-full max-w-md h-80 bg-pink rounded-3xl flex items-center justify-center">
              <span class="font-heading text-2xl text-primary-700/50">Product Image</span>
            </div>
          </div>

          <!-- Text -->
          <div>
            <h1 class="text-4xl md:text-6xl font-heading text-black mb-4 transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 200ms">{{ aboutStory.title }}</h1>
            <p class="font-heading-medium text-lg text-black mb-4 transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 300ms">{{ aboutStory.subtitle }}</p>
            <p class="text-gray-600 leading-relaxed mb-8 transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 400ms">{{ aboutStory.description }}</p>
            <NuxtLink to="/order" class="btn-outline inline-flex items-center gap-2 transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 500ms">
              Explore products
              <ArrowRight class="w-5 h-5" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- 100% Natural Goodness -->
    <section class="section-padding bg-pink section-animate" :class="sectionClass(0)" data-section="0">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-3xl md:text-5xl font-heading text-black text-center mb-12 max-w-3xl mx-auto leading-tight">
          100% Natural goodness and officially vegan certified
        </h2>
        <div class="grid md:grid-cols-3 gap-8">
          <div
            v-for="(feature, index) in naturalFeatures"
            :key="feature.title"
            class="bg-white rounded-2xl p-8 text-center shadow-card section-animate"
            :class="sectionClass(10 + index)"
            :data-section="10 + index"
            :style="{ transitionDelay: `${index * 150}ms` }"
          >
            <div class="w-20 h-20 bg-lime rounded-full flex items-center justify-center mx-auto mb-6">
              <component :is="featureIcons[feature.icon as keyof typeof featureIcons]" class="w-10 h-10 text-black" />
            </div>
            <h3 class="font-heading text-xl text-black mb-3">{{ feature.title }}</h3>
            <p class="text-gray-600 text-sm">{{ feature.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Marquee Section -->
    <section class="bg-primary-700 py-4 overflow-hidden section-animate" :class="sectionClass(1)" data-section="1">
      <div class="marquee-track whitespace-nowrap">
        <template v-for="i in 4" :key="i">
          <span
            v-for="item in marqueeItems"
            :key="item + i"
            class="inline-flex items-center gap-4 mx-6 text-white font-heading-medium text-lg"
          >
            {{ item }}
            <span class="w-2 h-2 bg-lemon rounded-full"></span>
          </span>
        </template>
      </div>
    </section>

    <!-- Our Ambassadors -->
    <section class="section-padding bg-cream section-animate" :class="sectionClass(2)" data-section="2">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-3xl md:text-5xl font-heading text-black text-center mb-12">
          Our ambassadors
        </h2>
        <div class="grid md:grid-cols-3 gap-8">
          <div
            v-for="(member, index) in teamMembers"
            :key="member.id"
            class="text-center group section-animate"
            :class="sectionClass(20 + index)"
            :data-section="20 + index"
            :style="{ transitionDelay: `${index * 150}ms` }"
          >
            <div
              class="w-64 h-72 mx-auto rounded-2xl overflow-hidden mb-4 transition-transform duration-300 group-hover:-translate-y-1"
              :class="[
                member.id === 1 ? 'bg-lemon rotate-[-3deg]' : '',
                member.id === 2 ? 'bg-pink' : '',
                member.id === 3 ? 'bg-sky rotate-[3deg]' : '',
              ]"
            >
              <div class="flex items-center justify-center h-full">
                <span class="font-heading text-xl text-black/40">Photo</span>
              </div>
            </div>
            <p class="text-sm text-gray-500 font-heading-medium">{{ member.role }}</p>
            <p class="font-heading text-xl text-black">{{ member.name }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section class="section-padding bg-cream overflow-hidden section-animate" :class="sectionClass(3)" data-section="3">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex gap-6 overflow-x-auto pb-4 -mx-4 px-4 snap-x snap-mandatory">
          <div
            v-for="testimonial in testimonials.slice(0, 4)"
            :key="testimonial.id"
            class="min-w-[300px] md:min-w-[350px] snap-start"
          >
            <div
              class="rounded-2xl p-6 h-full"
              :class="[
                testimonial.id % 3 === 0 ? 'bg-lemon' : '',
                testimonial.id % 3 === 1 ? 'bg-sky' : '',
                testimonial.id % 3 === 2 ? 'bg-pink' : '',
              ]"
            >
              <div class="mb-3">
                <h3 class="font-heading text-lg text-black capitalize">{{ testimonial.name }}</h3>
                <div class="flex gap-1 mt-1">
                  <Star
                    v-for="i in 5"
                    :key="i"
                    class="w-4 h-4 text-black fill-black"
                  />
                </div>
              </div>
              <blockquote class="text-gray-700 text-sm leading-relaxed italic">
                "{{ testimonial.quote }}"
              </blockquote>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
