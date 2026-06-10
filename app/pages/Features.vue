<script setup lang="ts">
import { ArrowRight, Flame, Beef, Clock, Truck } from 'lucide-vue-next'
import { ref } from 'vue'
import { features, featureCards } from '~/data/neonstack'

useHead({
  title: 'The Menu — Neon Stack',
  meta: [
    { name: 'description', content: 'Smash burgers, sides, and drinks at Neon Stack. SE Portland, Oregon. Open late every night.' }
  ]
})

const activeFeature = ref(0)
const featureIcons = [Flame, Beef, Clock, Truck]

const { heroLoaded, sectionClass } = useScrollReveal()
</script>

<template>
  <div class="pt-[72px] pb-20">
    <!-- Hero -->
    <div
      class="max-w-[1272px] mx-auto px-6 mb-20 transition-all duration-700 ease-out"
      :class="heroLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
    >
      <div class="text-center max-w-3xl mx-auto">
        <p class="text-xs font-bold text-[#ff5c00] uppercase tracking-widest mb-4">
          The food
        </p>
        <h1 class="text-5xl md:text-6xl font-bold text-[#0a0a0a] tracking-tight mb-6">
          How we make it matter
        </h1>
        <p class="text-lg text-[#444] leading-relaxed">
          Every decision in this kitchen — temperature, timing, sourcing — is made to get one thing right: the burger in your hands.
        </p>
      </div>
    </div>

    <!-- Process accordion + image -->
    <div
      class="section-animate max-w-[1272px] mx-auto px-6 mb-20"
      :class="sectionClass(0)"
      data-section="0"
    >
      <div class="grid md:grid-cols-2 gap-12 items-center">
        <div class="space-y-0">
          <div
            v-for="(feature, index) in features"
            :key="feature.id"
            class="cursor-pointer rounded-[24px] p-6 transition-all duration-300"
            :class="activeFeature === index ? 'bg-[#0a0a0a] text-white' : 'bg-[#f5f5f5] hover:bg-[#eeeeee]'"
            @click="activeFeature = index"
          >
            <div class="flex items-center gap-4 mb-2">
              <component
                :is="featureIcons[index]"
                class="w-6 h-6 flex-shrink-0"
                :class="activeFeature === index ? 'text-[#ff5c00]' : 'text-[#0a0a0a]'"
              />
              <h3 class="text-xl font-bold tracking-[-0.48px]">
                {{ feature.title }}
              </h3>
            </div>
            <div
              class="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
              :class="activeFeature === index ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
            >
              <p
                class="pl-10 text-sm leading-relaxed overflow-hidden"
                :class="activeFeature === index ? 'text-[#a0a0a0]' : 'text-[#444]'"
              >
                {{ feature.description }}
              </p>
            </div>
          </div>
        </div>

        <div class="bg-[#0a0a0a] rounded-[32px] aspect-square overflow-hidden relative">
          <img
            src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80"
            alt="Neon Stack smash burger"
            class="w-full h-full object-cover opacity-70"
          >
          <div class="absolute bottom-6 left-6 bg-[#ff5c00] text-white text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full">
            {{ features[activeFeature]?.title }}
          </div>
        </div>
      </div>
    </div>

    <!-- Why Neon Stack cards -->
    <div class="bg-[#f5f5f5] py-20 mb-20">
      <div class="max-w-[1272px] mx-auto px-6">
        <div class="text-center mb-12">
          <p class="text-xs font-bold text-[#ff5c00] uppercase tracking-widest mb-4">
            The standards
          </p>
          <h2 class="text-4xl font-bold text-[#0a0a0a] tracking-tight">
            Non-negotiables
          </h2>
        </div>
        <div class="grid md:grid-cols-3 gap-8">
          <div
            v-for="(card, idx) in featureCards"
            :key="card.title"
            class="section-animate bg-white rounded-[32px] border border-[#e8e8e8] p-8 hover:shadow-lg transition-shadow"
            :class="sectionClass(10 + idx)"
            :data-section="10 + idx"
            :style="{ transitionDelay: `${idx * 150}ms` }"
          >
            <div class="w-12 h-12 bg-[#ff5c00] rounded-2xl flex items-center justify-center mb-6">
              <component :is="[Flame, Truck, Clock][idx]" class="w-6 h-6 text-white" />
            </div>
            <h3 class="text-xl font-bold text-[#0a0a0a] mb-3 tracking-[-0.48px]">
              {{ card.title }}
            </h3>
            <p class="text-[#444] text-sm leading-relaxed">
              {{ card.description }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- CTA -->
    <div
      class="section-animate max-w-[1272px] mx-auto px-6"
      :class="sectionClass(2)"
      data-section="2"
    >
      <div class="bg-[#ff5c00] rounded-[32px] p-12 md:p-16 text-center">
        <h2 class="text-3xl md:text-4xl font-bold text-white mb-4 tracking-[-0.48px]">
          Ready to order?
        </h2>
        <p class="text-white/80 mb-8 max-w-xl mx-auto">
          Order online for pickup — skip the line, get it hot.
        </p>
        <NuxtLink
          to="/order"
          class="inline-flex items-center gap-2 bg-white text-[#ff5c00] px-8 py-3 rounded-[300px] font-bold text-sm hover:bg-gray-50 transition-colors"
        >
          Order now
          <ArrowRight class="w-4 h-4" />
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
