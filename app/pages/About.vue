<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next'
import type { Image } from '~~/types'

useHead({
  title: 'Our Story — Salt & Pine',
  meta: [
    { name: 'description', content: 'The story behind Salt & Pine — wood-fired seasonal cooking in SE Portland, Oregon.' }
  ]
})

const showGallery = ref(false)
const currentImageIndex = ref(0)
const images = ref<Image[]>([])

onMounted(async () => {
  const { data } = await useFetch<Image[]>('/api/images/list-images', {
    key: 'gallery-images',
    server: true,
    query: { prefix: 'gallery' }
  })
  if (data.value) {
    images.value = data.value
  }
})

const currentImage = computed(() => images.value[currentImageIndex.value] || null)

const nextImage = () => {
  currentImageIndex.value = (currentImageIndex.value + 1) % images.value.length
}

const previousImage = () => {
  currentImageIndex.value = currentImageIndex.value === 0
    ? images.value.length - 1
    : currentImageIndex.value - 1
}

const closeGallery = () => {
  showGallery.value = false
}

const visibleSections = ref<Set<number>>(new Set())
onMounted(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        const idx = parseInt((entry.target as HTMLElement).dataset.section || '0')
        if (entry.isIntersecting) {
          visibleSections.value.add(idx)
        }
      })
    },
    { threshold: 0.15 }
  )

  document.querySelectorAll('.section-animate').forEach(el => observer.observe(el))
})
</script>

<template>
  <div class="pt-4 pb-20">
    <!-- Hero Section -->
    <section class="mb-16">
      <div class="flex flex-col lg:flex-row">
        <div class="w-full lg:w-1/2 bg-sb-pale-green flex">
          <div class="flex flex-col justify-center px-6 lg:px-12 py-16 lg:py-24">
            <p class="font-mono-ui text-[12px] text-sb-green mb-4">
              PORTLAND, OREGON
            </p>
            <h1 class="font-headline-alt text-[36px] lg:text-[48px] leading-[1em] text-black mb-6">
              The Bones of<br>This Place
            </h1>
            <p class="font-headline text-[16px] leading-[1.8em] text-black mb-6 max-w-md">
              Salt & Pine is a wood-fired restaurant in SE Portland. We cook what grows within 60 miles. The menu changes with the season. The concrete floor doesn't.
            </p>
            <div>
              <button
                v-if="images.length > 0"
                class="sb-btn-filled border-black text-black bg-transparent hover:bg-black hover:text-white"
                @click="showGallery = true"
              >
                View Gallery
              </button>
            </div>
          </div>
        </div>
        <div class="w-full lg:w-1/2 relative">
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80"
            alt="Salt & Pine interior"
            class="w-full aspect-[4/3] object-cover lg:h-full"
          >
        </div>
      </div>
    </section>

    <!-- Quote Section -->
    <section
      class="section-animate px-6 lg:px-12 mb-16 opacity-0 transition-all duration-700"
      :class="visibleSections.has(0) ? 'opacity-100 translate-y-0' : 'translate-y-8'"
      data-section="0"
    >
      <div class="max-w-3xl mx-auto">
        <div class="quote-border-green">
          <p class="font-headline text-[24px] lg:text-[32px] leading-[1.4em] text-black">
            "I grew up smelling alder smoke on the Oregon coast. Everything I cook is trying to get back to that smell — fire, salt, something green."
          </p>
          <p class="font-mono-ui text-[12px] text-sb-light-gray mt-4">
            — Marcus Webb, Executive Chef & Founder
          </p>
        </div>
      </div>
    </section>

    <!-- Editorial Image Grid -->
    <section class="px-6 lg:px-12 mb-16">
      <div class="flex flex-col lg:flex-row gap-8 items-start">
        <div
          class="section-animate w-full lg:w-1/3 opacity-0 transition-all duration-700"
          :class="visibleSections.has(1) ? 'opacity-100 translate-y-0' : 'translate-y-8'"
          data-section="1"
        >
          <img
            src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&auto=format&fit=crop&q=80"
            alt="Chef Marcus at the hearth"
            class="w-full aspect-[2/3] object-cover"
          >
        </div>

        <div
          class="section-animate w-full lg:w-2/3 lg:mt-16 opacity-0 transition-all duration-700 delay-200"
          :class="visibleSections.has(2) ? 'opacity-100 translate-y-0' : 'translate-y-8'"
          data-section="2"
        >
          <img
            src="https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=800&auto=format&fit=crop&q=80"
            alt="Seasonal ingredients from local farms"
            class="w-full aspect-video object-cover mb-4"
          >
          <p class="font-headline text-[15px] leading-[1.8em] text-black max-w-md">
            Every ingredient on the menu has a name behind it — a farm, a forager, a fisher. Salt & Pine is as much a supply chain as it is a restaurant, and we're proud of both parts.
          </p>
        </div>
      </div>
    </section>

    <!-- Timeline -->
    <section class="bg-sb-warm-gray px-6 lg:px-12 py-16 mb-16">
      <p class="font-mono-ui text-[12px] text-sb-light-gray mb-4 text-center">
        THE STORY
      </p>
      <h2 class="font-headline text-[32px] leading-[1em] text-black mb-12 text-center">
        How We Got Here
      </h2>

      <div class="max-w-3xl mx-auto space-y-12">
        <div
          v-for="(milestone, idx) in [
            { year: '2017', title: 'The Idea', desc: 'Marcus Webb returns to Oregon after a decade in San Francisco and London, rents a warehouse in SE Portland, and starts cooking wood-fired dinners for 20 people.' },
            { year: '2019', title: 'Salt & Pine Opens', desc: 'The restaurant opens with a 6-item menu and a 3-month waitlist. The concrete floor is original. The wood-burning hearth is custom-built.' },
            { year: '2021', title: 'Soo-Jin Joins', desc: 'Pastry chef Soo-Jin Park joins from Chicago, adding a dessert menu that earns its own press. Hazelnuts from Sherwood. Honey from the Willamette Valley.' },
            { year: '2024', title: 'Eight Farm Partners', desc: 'Eight farms now supply the kitchen directly. The menu changes every 2–3 weeks to follow what\'s actually ready — not what\'s on a fixed seasonal schedule.' },
          ]"
          :key="milestone.year"
          class="section-animate flex opacity-0 transition-all duration-700"
          :class="visibleSections.has(idx + 3) ? 'opacity-100 translate-x-0' : '-translate-x-8'"
          :data-section="idx + 3"
          :style="{ transitionDelay: `${idx * 150}ms` }"
        >
          <div class="w-24 flex-shrink-0">
            <span class="font-headline-alt text-[18px] text-sb-blue">{{ milestone.year }}</span>
          </div>
          <div class="flex-grow border-l-2 border-sb-pale-green pl-8 pb-8">
            <h3 class="font-headline text-[20px] leading-[1.2em] text-black mb-2">
              {{ milestone.title }}
            </h3>
            <p class="font-headline text-[14px] leading-[1.6em] text-gray-600">
              {{ milestone.desc }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="bg-black text-white px-6 lg:px-12 py-16 text-center">
      <p class="font-mono-ui text-[12px] text-sb-pale-green mb-4">
        RESERVATIONS
      </p>
      <h2 class="font-headline text-[32px] lg:text-[40px] leading-[1em] text-white mb-6">
        Come Eat With Us
      </h2>
      <p class="font-headline text-[16px] leading-[1.8em] text-gray-300 max-w-lg mx-auto mb-8">
        Dinner service Wednesday through Sunday. Walk-ins welcome at the bar. The menu changes with the season — so does the reason to come back.
      </p>
      <NuxtLink
        to="/order"
        class="sb-btn-filled border-white text-white bg-transparent hover:bg-white hover:text-black"
      >
        Order Now
      </NuxtLink>
    </section>

    <!-- Photo Gallery Modal -->
    <div
      v-if="showGallery && currentImage"
      class="fixed inset-0 bg-black/75 z-50 flex items-center justify-center"
    >
      <div class="relative max-w-4xl w-full mx-4">
        <button
          class="absolute -top-12 right-0 text-white hover:text-sb-red transition-colors"
          @click="closeGallery"
        >
          <X class="w-8 h-8" />
        </button>

        <div class="relative bg-black overflow-hidden">
          <img
            :src="currentImage.url"
            :alt="currentImage.caption"
            class="w-full h-[600px] object-cover"
          >

          <button
            class="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 transition-colors"
            @click="previousImage"
          >
            <ChevronLeft class="w-8 h-8" />
          </button>
          <button
            class="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 transition-colors"
            @click="nextImage"
          >
            <ChevronRight class="w-8 h-8" />
          </button>

          <div class="absolute bottom-0 left-0 right-0 bg-black/75 text-white p-4">
            <p class="text-center font-mono-ui text-[11px]">
              {{ currentImage.caption }}
            </p>
          </div>

          <div class="absolute top-4 right-4 bg-black/75 text-white px-3 py-1 text-sm font-mono-ui text-[11px]">
            {{ currentImageIndex + 1 }} / {{ images.length }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
