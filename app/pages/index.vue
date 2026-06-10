<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { heroStory, feedItems, menuCategories } from '~/data/saltandpine'
import type { MenuItem } from '~~/types'

useHead({
  title: 'Salt & Pine',
  meta: [
    { name: 'description', content: 'Seasonal wood-fired cooking in SE Portland, OR. Open Wednesday–Sunday for dinner.' }
  ]
})

// Fetch live menu items for the dish gallery
const { data: menuItemsData } = await useFetch<MenuItem[]>('/api/inventory')

const dishItems = computed(() => {
  const withImages = (menuItemsData.value || []).filter(item => item.image && !item.hidden)
  if (withImages.length >= 3) {
    return withImages.slice(0, 7).map(item => ({
      name: item.shortName || item.name,
      slug: String(item.id),
      imageUrl: item.image as string
    }))
  }
  return [
    { slug: 'f1', name: 'Wood-fired Lamb Chop', imageUrl: 'https://images.unsplash.com/photo-1555243896-c709bfa0b564?w=600&auto=format&fit=crop&q=80' },
    { slug: 'f2', name: 'Dungeness Crab Bisque', imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&auto=format&fit=crop&q=80' },
    { slug: 'f3', name: 'Smoked Beet & Goat Cheese', imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=80' },
    { slug: 'f4', name: 'Cast Iron Duck Breast', imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&auto=format&fit=crop&q=80' },
    { slug: 'f5', name: 'Pine Nut Hazelnut Tart', imageUrl: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&auto=format&fit=crop&q=80' }
  ]
})

const rotations = ['-9deg', '7deg', '-5deg', '10deg', '-7deg', '5deg', '-8deg']
const yOffsets = ['18px', '-22px', '10px', '-16px', '22px', '-12px', '14px']

const isVideoPlaying = ref(false)
const heroLoaded = ref(false)
const isVideoSticky = ref(false)
const videoSentinelRef = ref<HTMLElement | null>(null)

const playVideo = () => { isVideoPlaying.value = true }

onMounted(() => {
  requestAnimationFrame(() => { heroLoaded.value = true })

  if (videoSentinelRef.value) {
    const observer = new IntersectionObserver(
      ([entry]) => { isVideoSticky.value = !entry.isIntersecting },
      { threshold: 0, rootMargin: '-65px 0px 0px 0px' }
    )
    observer.observe(videoSentinelRef.value)
  }
})

const visibleItems = ref<Set<number>>(new Set())

onMounted(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry) return
        const idx = parseInt((entry.target as HTMLElement).dataset.index || '0')
        if (entry.isIntersecting) visibleItems.value.add(idx)
      })
    },
    { threshold: 0.08 }
  )
  document.querySelectorAll('.feed-item').forEach(item => observer.observe(item))
})
</script>

<template>
  <!-- Hero Section -->
  <section class="mb-8 hero-section">
    <div class="flex flex-col lg:flex-row lg:items-start">
      <div
        class="w-full lg:w-[55%] lg:shrink-0 bg-sb-pale-green flex relative overflow-hidden lg:mt-12 lg:pb-28 transition-all duration-700 ease-out"
        :class="heroLoaded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-12'"
      >
        <div class="flex flex-col justify-center px-6 lg:px-12 py-16 lg:py-24 relative z-10">
          <p class="font-mono-ui text-[12px] text-black mb-2">{{ heroStory.eyebrow }}</p>
          <h1 class="font-headline text-[32px] lg:text-[43px] leading-[1em] mb-6 text-black whitespace-pre-line">
            {{ heroStory.headline }}
          </h1>
          <p class="font-headline text-[15px] lg:text-[16px] leading-[1.8em] tracking-[0.01em] text-black mb-6 max-w-md">
            {{ heroStory.body }}
          </p>
          <div>
            <NuxtLink :to="heroStory.ctaLink" class="sb-btn-filled bg-sb-pale-green border-black text-black hover:bg-black hover:text-white">
              {{ heroStory.ctaText }}
            </NuxtLink>
          </div>
        </div>

        <!-- ── Decorative graphics ── -->
        <!-- Orange thick diagonal bar -->
        <div class="absolute hidden lg:block" style="top: 40%; right: 10%; width: 115px; height: 6px; background: #ff6123; transform: rotate(-22deg); border-radius: 3px;" />

        <!-- Yellow 8-pointed asterisk -->
        <svg class="absolute hidden lg:block" style="top: 14%; right: 7%;" width="34" height="34" viewBox="0 0 34 34" fill="none">
          <line x1="17" y1="2" x2="17" y2="32" stroke="#f9ba00" stroke-width="4" stroke-linecap="round" />
          <line x1="2" y1="17" x2="32" y2="17" stroke="#f9ba00" stroke-width="4" stroke-linecap="round" />
          <line x1="5" y1="5" x2="29" y2="29" stroke="#f9ba00" stroke-width="4" stroke-linecap="round" />
          <line x1="29" y1="5" x2="5" y2="29" stroke="#f9ba00" stroke-width="4" stroke-linecap="round" />
        </svg>

        <!-- Smaller yellow asterisk -->
        <svg class="absolute hidden lg:block" style="top: 56%; right: 32%;" width="20" height="20" viewBox="0 0 20 20" fill="none">
          <line x1="10" y1="1" x2="10" y2="19" stroke="#f4e372" stroke-width="2.5" stroke-linecap="round" />
          <line x1="1" y1="10" x2="19" y2="10" stroke="#f4e372" stroke-width="2.5" stroke-linecap="round" />
          <line x1="3" y1="3" x2="17" y2="17" stroke="#f4e372" stroke-width="2.5" stroke-linecap="round" />
          <line x1="17" y1="3" x2="3" y2="17" stroke="#f4e372" stroke-width="2.5" stroke-linecap="round" />
        </svg>

        <!-- Sky-blue wavy arc -->
        <svg class="absolute hidden lg:block" style="top: 66%; right: 16%;" width="75" height="32" viewBox="0 0 75 32" fill="none">
          <path d="M4 22 Q20 4 37 16 Q54 28 71 10" stroke="#70c8fe" stroke-width="3.5" stroke-linecap="round" fill="none" />
        </svg>

        <!-- Red triplet dashes -->
        <div class="absolute hidden lg:block" style="top: 77%; left: 9%;">
          <div style="width: 30px; height: 4px; background: #f23a0b; margin-bottom: 5px; border-radius: 2px;" />
          <div style="width: 19px; height: 4px; background: #f23a0b; margin-bottom: 5px; border-radius: 2px;" />
          <div style="width: 24px; height: 4px; background: #f23a0b; border-radius: 2px;" />
        </div>

        <!-- Rotated red square -->
        <div class="absolute hidden lg:block" style="top: 24%; right: 22%; width: 13px; height: 13px; background: #f23a0b; transform: rotate(32deg);" />

        <!-- Blue short accent line -->
        <div class="absolute hidden lg:block" style="top: 87%; right: 13%; width: 58px; height: 3px; background: #0064d3; border-radius: 2px; transform: rotate(-6deg);" />

        <!-- Orange small dot -->
        <div class="absolute hidden lg:block" style="top: 32%; right: 27%; width: 9px; height: 9px; background: #ff6123; border-radius: 50%;" />

        <!-- Step 3 illustration — bottom right anchor -->
        <img
          src="/step3-norm.png"
          alt=""
          aria-hidden="true"
          class="absolute bottom-5 right-5 hidden lg:block pointer-events-none select-none"
          style="width: 195px; transform: rotate(7deg);"
        >
      </div>

      <div ref="videoSentinelRef" class="hidden lg:block absolute top-0 right-0 h-px w-px" />

      <div
        class="w-full lg:w-[50%] lg:shrink-0 lg:sticky lg:top-[65px] lg:-ml-[5%] lg:z-10 transition-all duration-700 ease-out delay-200"
        :class="[heroLoaded ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12', isVideoSticky ? 'lg:shadow-2xl' : 'lg:shadow-none']"
      >
        <div class="relative pb-[56.25%] h-0">
          <iframe
            v-if="isVideoPlaying"
            :src="`https://www.youtube.com/embed/${heroStory.videoId}?autoplay=1&rel=0`"
            class="absolute top-0 left-0 w-full h-full"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          />
          <div v-if="!isVideoPlaying" class="absolute top-0 left-0 w-full h-full cursor-pointer group" @click="playVideo">
            <img :src="heroStory.thumbnailUrl" :alt="heroStory.headline" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
            <div class="absolute inset-0 flex items-center justify-center">
              <div class="text-center">
                <div class="w-16 h-16 bg-sb-red rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <div class="sb-play-icon text-white ml-1" style="border-width: 10px 0 10px 18px;" />
                </div>
                <p class="text-white font-mono-ui text-[11px]">Watch Video</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Feed Grid -->
  <section class="px-6 lg:px-12 mb-16">
    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-auto">

      <!-- Item 1: Video -->
      <div class="feed-item md:col-span-4 opacity-0 transition-all duration-700" :class="visibleItems.has(0) ? 'opacity-100 translate-y-0' : 'translate-y-8'" data-index="0">
        <div class="group cursor-pointer">
          <div class="relative aspect-video mb-3 overflow-hidden feed-img" style="--img-rotate: -2.5deg">
            <img :src="feedItems[0]?.imageUrl" :alt="feedItems[0]?.title" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
            <div class="absolute inset-0 flex items-center justify-center bg-black/30">
              <div class="w-12 h-12 bg-sb-red rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <div class="sb-play-icon text-white ml-0.5" style="border-width: 8px 0 8px 14px;" />
              </div>
            </div>
          </div>
          <p class="font-headline text-[14px] leading-tight">{{ feedItems[0]?.title }}</p>
          <p class="font-mono-ui text-[11px] text-black mt-1 sb-arrow">Watch Now</p>
        </div>
      </div>

      <!-- Item 2: Foragers article -->
      <div class="feed-item md:col-span-4 md:col-start-5 opacity-0 transition-all duration-700 delay-100" :class="visibleItems.has(1) ? 'opacity-100 translate-y-0' : 'translate-y-8'" data-index="1">
        <div class="group cursor-pointer">
          <h3 class="relative z-10 font-headline text-[26px] leading-[1em] text-sb-blue headline-highlight headline-highlight-sky-blue mb-3">{{ feedItems[1]?.title }}</h3>
          <div class="relative aspect-[4/3] mb-3 sb-img-hover text-sb-blue overflow-hidden feed-img" style="--img-rotate: 2.5deg">
            <img :src="feedItems[1]?.imageUrl" :alt="feedItems[1]?.title" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
          </div>
          <p class="font-mono-ui text-[11px] text-black sb-arrow">Read Story</p>
        </div>
      </div>

      <!-- Item 3: Order Online (tall, right col, 2 rows) -->
      <div class="feed-item md:col-span-4 md:col-start-9 md:row-span-2 opacity-0 transition-all duration-700 delay-200" :class="visibleItems.has(2) ? 'opacity-100 translate-y-0' : 'translate-y-8'" data-index="2">
        <NuxtLink to="/order" class="group cursor-pointer block">
          <div class="flex items-center space-x-2 font-mono-ui text-[11px] text-sb-light-gray mb-2">
            <span>DINNER</span><span>WED–SUN</span>
          </div>
          <div class="relative aspect-[3/4] mb-4 overflow-hidden feed-img" style="--img-rotate: -1.5deg">
            <img :src="feedItems[2]?.imageUrl" :alt="feedItems[2]?.title" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
            <div class="absolute inset-0 flex items-end p-6 bg-gradient-to-t from-black/60 to-transparent">
              <h2 class="font-headline text-[32px] leading-[1em] text-white headline-highlight headline-highlight-red">{{ feedItems[2]?.title }}</h2>
            </div>
          </div>
          <p class="font-headline text-[15px] leading-[1.8em] text-black mb-3 max-w-sm">{{ feedItems[2]?.description }}</p>
          <span class="font-mono-ui text-[11px] text-black sb-arrow">Order Now</span>
        </NuxtLink>
      </div>

      <!-- Item 4: Instagram -->
      <div class="feed-item md:col-span-3 md:col-start-5 opacity-0 transition-all duration-700 delay-300" :class="visibleItems.has(3) ? 'opacity-100 translate-y-0' : 'translate-y-8'" data-index="3">
        <a href="#" class="group cursor-pointer block">
          <div class="relative aspect-square overflow-hidden sb-img-hover text-sb-orange feed-img" style="--img-rotate: 3deg">
            <img :src="feedItems[3]?.imageUrl" :alt="feedItems[3]?.title" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
          </div>
          <p class="font-mono-ui text-[11px] text-sb-light-gray mt-2">{{ feedItems[3]?.title }}</p>
        </a>
      </div>

      <!-- Item 5: Tilted dish gallery (full width) -->
      <div class="feed-item md:col-span-12 opacity-0 transition-all duration-700 delay-400" :class="visibleItems.has(4) ? 'opacity-100 translate-y-0' : 'translate-y-8'" data-index="4">
        <p class="font-mono-ui text-[12px] text-sb-light-gray mb-8">ON THE MENU NOW</p>
        <div class="dish-gallery flex items-center justify-start gap-4">
          <div
            v-for="(dish, idx) in dishItems"
            :key="dish.slug"
            class="dish-card group cursor-pointer flex-shrink-0 relative"
            style="width: 280px; height: 280px;"
            :style="{ '--rotate': rotations[idx % rotations.length], '--offset-y': yOffsets[idx % yOffsets.length] }"
          >
            <img :src="dish.imageUrl" :alt="dish.name" class="w-full h-full object-cover pointer-events-none">
            <div class="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-300" />
            <div class="absolute bottom-2 left-2 right-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
              <h3 class="font-headline text-[15px] leading-tight text-white drop-shadow-lg">{{ dish.name }}</h3>
            </div>
          </div>
        </div>
      </div>

    </div>
  </section>

  <!-- ══════════════════════════════════
       What We Cook — editorial category grid
       ══════════════════════════════════ -->
  <section class="px-6 lg:px-12 mb-4">
    <p class="font-mono-ui text-[12px] text-sb-light-gray mb-8">WHAT WE COOK</p>

    <!-- Row 1: 3 items at very different sizes/shapes -->
    <div class="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4">

      <!-- From the Fire — medium portrait (4 cols) -->
      <div class="feed-item md:col-span-4 opacity-0 transition-all duration-700" :class="visibleItems.has(5) ? 'opacity-100 translate-y-0' : 'translate-y-8'" data-index="5">
        <NuxtLink to="/order" class="group cursor-pointer block">
          <div class="overflow-hidden aspect-[4/3] mb-3 feed-img" style="--img-rotate: -2deg">
            <img :src="menuCategories[0].image" :alt="menuCategories[0].name" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
          </div>
          <p class="font-mono-ui text-[11px] text-sb-light-gray">{{ menuCategories[0].eyebrow }}</p>
          <h3 class="font-headline text-[24px] leading-[1em] headline-highlight headline-highlight-red mb-1 mt-1">{{ menuCategories[0].name }}</h3>
          <p class="font-headline text-[13px] leading-[1.6em] text-gray-600 mb-2 max-w-xs">{{ menuCategories[0].description }}</p>
          <span class="font-mono-ui text-[11px] text-black sb-arrow group-hover:text-sb-red transition-colors">Order Now</span>
        </NuxtLink>
      </div>

      <!-- The Garden — narrow tall portrait (3 cols) — with slight tilt for quirk -->
      <div class="feed-item md:col-span-3 opacity-0 transition-all duration-700 delay-100" :class="visibleItems.has(6) ? 'opacity-100 translate-y-0' : 'translate-y-8'" data-index="6">
        <NuxtLink to="/order" class="group cursor-pointer block">
          <div class="overflow-hidden aspect-[3/4] feed-img" style="--img-rotate: -2.5deg">
            <img :src="menuCategories[1].image" :alt="menuCategories[1].name" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
          </div>
          <h3 class="font-headline text-[20px] leading-[1em] headline-highlight headline-highlight-pale-green mt-2 mb-1">{{ menuCategories[1].name }}</h3>
          <p class="font-mono-ui text-[11px] text-sb-light-gray">@saltandpine</p>
        </NuxtLink>
      </div>

      <!-- Something Sweet — wide (5 cols) with huge overlaid headline -->
      <div class="feed-item md:col-span-5 opacity-0 transition-all duration-700 delay-200" :class="visibleItems.has(7) ? 'opacity-100 translate-y-0' : 'translate-y-8'" data-index="7">
        <NuxtLink to="/order" class="group cursor-pointer block">
          <div class="overflow-hidden aspect-[4/3] relative mb-3 feed-img" style="--img-rotate: 2deg">
            <img :src="menuCategories[2].image" :alt="menuCategories[2].name" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
            <div class="absolute inset-0 flex items-end p-5 bg-gradient-to-t from-black/50 to-transparent">
              <h2 class="font-headline text-[42px] lg:text-[52px] leading-[1em] text-white headline-highlight headline-highlight-gold">DESSERTS</h2>
            </div>
          </div>
          <p class="font-headline text-[13px] leading-[1.6em] text-black max-w-sm">{{ menuCategories[2].description }}</p>
          <span class="font-mono-ui text-[11px] text-black sb-arrow mt-1 group-hover:text-sb-red transition-colors">See More</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Row 2: very different proportions -->
    <div class="grid grid-cols-1 md:grid-cols-12 gap-4">

      <!-- Natural Wine — very wide landscape (7 cols) -->
      <div class="feed-item md:col-span-7 opacity-0 transition-all duration-700" :class="visibleItems.has(8) ? 'opacity-100 translate-y-0' : 'translate-y-8'" data-index="8">
        <NuxtLink to="/order" class="group cursor-pointer block">
          <div class="overflow-hidden aspect-video relative mb-3 feed-img" style="--img-rotate: -1.5deg">
            <img :src="menuCategories[3].image" :alt="menuCategories[3].name" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
            <div class="absolute top-4 left-5">
              <h3 class="font-headline text-[32px] leading-[1em] text-white headline-highlight headline-highlight-gold">{{ menuCategories[3].name }}</h3>
            </div>
          </div>
          <span class="font-mono-ui text-[11px] text-black sb-arrow group-hover:text-sb-red transition-colors">View Cellar</span>
        </NuxtLink>
      </div>

      <!-- Starters — medium square (3 cols) with gradient text overlay -->
      <div class="feed-item md:col-span-3 opacity-0 transition-all duration-700 delay-100" :class="visibleItems.has(9) ? 'opacity-100 translate-y-0' : 'translate-y-8'" data-index="9">
        <NuxtLink to="/order" class="group cursor-pointer block">
          <div class="overflow-hidden aspect-square relative mb-2 feed-img" style="--img-rotate: 2.5deg">
            <img :src="menuCategories[4].image" :alt="menuCategories[4].name" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
            <div class="absolute inset-0 flex items-end p-4 bg-gradient-to-t from-black/60 to-transparent">
              <h3 class="font-headline text-[22px] leading-[1em] text-white headline-highlight headline-highlight-sky-blue">{{ menuCategories[4].name }}</h3>
            </div>
          </div>
          <p class="font-headline text-[13px] leading-[1.6em] text-black mb-1">{{ menuCategories[4].description }}</p>
          <span class="font-mono-ui text-[11px] text-black sb-arrow group-hover:text-sb-red transition-colors">Order Now</span>
        </NuxtLink>
      </div>

      <!-- The Bar — dark panel (2 cols) -->
      <div class="feed-item md:col-span-2 bg-black flex flex-col justify-end p-5 min-h-[200px] opacity-0 transition-all duration-700 delay-200" :class="visibleItems.has(10) ? 'opacity-100 translate-y-0' : 'translate-y-8'" data-index="10">
        <p class="font-mono-ui text-[10px] text-sb-pale-green mb-2">{{ menuCategories[5].eyebrow }}</p>
        <h3 class="font-headline text-[22px] leading-[1.1em] text-white headline-highlight headline-highlight-sky-blue mb-3">{{ menuCategories[5].name }}</h3>
        <NuxtLink to="/order" class="font-mono-ui text-[11px] text-sb-pale-green sb-arrow">Order</NuxtLink>
      </div>

    </div>
  </section>

  <!-- ═══════════════════════════════════════════
       Featured Dish of the Week — dark editorial
       ═══════════════════════════════════════════ -->
  <section class="feed-item bg-black text-white px-6 lg:px-12 py-16 mb-16 opacity-0 transition-all duration-700" :class="visibleItems.has(11) ? 'opacity-100' : ''" data-index="11">
    <div class="flex flex-col lg:flex-row items-center gap-12">
      <div class="flex-1">
        <p class="font-mono-ui text-[12px] text-sb-pale-green mb-4">THIS WEEK</p>
        <h2 class="font-headline text-[40px] lg:text-[52px] leading-[1em] text-white mb-6">
          Wood-fired<br>Lamb Chop
        </h2>
        <p class="font-headline text-[16px] leading-[1.8em] text-gray-300 mb-6 max-w-md">
          Willamette Valley lamb, brined overnight, finished over alder wood. Served with charred spring onion, smoked yogurt, and a fiddlehead salsa verde.
        </p>
        <NuxtLink to="/order" class="sb-btn-filled border-white text-white bg-transparent hover:bg-white hover:text-black">
          Order Tonight
        </NuxtLink>
      </div>
      <div class="flex-1 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1555243896-c709bfa0b564?w=800&auto=format&fit=crop&q=80"
          alt="Wood-fired lamb chop"
          class="w-full aspect-video object-cover lamb-chop-img"
          :class="{ 'lamb-chop-straightened': visibleItems.has(11) }"
        >
      </div>
    </div>
  </section>

  <!-- ══════════════
       Order CTA
       ══════════════ -->
  <section class="feed-item px-6 lg:px-12 text-center mb-16 opacity-0 transition-all duration-700" :class="visibleItems.has(12) ? 'opacity-100' : ''" data-index="12">
    <p class="font-mono-ui text-[12px] text-sb-light-gray mb-4">DINNER SERVICE</p>
    <h2 class="font-headline text-[32px] lg:text-[40px] leading-[1em] text-black mb-4">
      Wednesday Through Sunday
    </h2>
    <p class="font-headline text-[15px] leading-[1.8em] text-black max-w-md mx-auto mb-8">
      5:30pm seatings. Bar walk-ins from 5pm. Tasting menu available for the full table with 48-hour notice. Prefer to eat at home? Order online for pickup — same kitchen, same menu.
    </p>
    <NuxtLink to="/order" class="sb-btn">Order Now</NuxtLink>
  </section>
</template>

<style scoped>
.hero-section { overflow-x: clip; }

/* Image tilt + hover straighten (feed grid + What We Cook) */
.feed-img {
  transform: rotate(var(--img-rotate, 0deg));
  transition: transform 0.4s ease;
}
.feed-img:hover {
  transform: rotate(0deg) scale(1.03);
}

/* Tilted dish cards */
.dish-card {
  transform: rotate(var(--rotate)) translateY(var(--offset-y));
  transition: transform 0.35s ease;
  position: relative;
  z-index: 1;
}
.dish-card:hover {
  transform: rotate(var(--rotate)) translateY(var(--offset-y)) scale(1.09);
  z-index: 10;
}

/* Lamb chop image: starts tilted, straightens on scroll-into-view */
.lamb-chop-img {
  transform: rotate(-10deg) scale(1.18);
  transition: transform 1.1s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
.lamb-chop-straightened {
  transform: rotate(0deg) scale(1);
}
.lamb-chop-straightened:hover {
  transform: rotate(0deg) scale(1.04);
}

.dish-gallery {
  padding-top: 32px;
  padding-bottom: 40px;
  overflow-x: auto;
  scrollbar-width: none;
}
.dish-gallery::-webkit-scrollbar { display: none; }
</style>
