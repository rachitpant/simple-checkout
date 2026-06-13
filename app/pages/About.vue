<script setup lang="ts">
import { ref } from 'vue'
import { ChevronLeft, ChevronRight, X, Flame, Leaf, Users, Award } from 'lucide-vue-next'
import type { Image } from '~~/types'

const { heroContentLoaded, sectionClass } = useScrollReveal()

useHead({
  title: 'Our Story — Ember',
  meta: [
    { name: 'description', content: 'Ember is a neighbourhood wood-fire kitchen. Learn about how we cook, who we source from, and why we opened.' },
  ],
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
</script>

<template>
  <div class="pb-20">
    <!-- Hero -->
    <div class="bg-accent pt-8 pb-16">
      <div class="max-w-7xl mx-auto px-4">
        <div
          class="text-center mb-16 transition-all duration-700 ease-out"
          :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'"
        >
          <p class="section-label mb-4">Our Story</p>
          <h1 class="display-heading text-5xl md:text-7xl text-zeal-dark mb-6">BUILT AROUND<br>THE FIRE</h1>
          <p class="text-lg text-zeal-text max-w-3xl mx-auto leading-relaxed">
            Ember started with one belief: the best food is cooked simply, over real fire, with ingredients you can trace back to the people who grew them.
          </p>
        </div>

        <!-- Story -->
        <div class="grid md:grid-cols-2 gap-8 md:gap-12 items-center mb-16">
          <div
            class="section-animate"
            :class="sectionClass(0)"
            data-section="0"
          >
            <p class="text-zeal-text text-base md:text-lg leading-relaxed mb-6">
              We opened Ember because we were tired of kitchens that treated cooking as an assembly line. We wanted a place where the fire was the hero — where smoke and char were features, not problems.
            </p>
            <p class="text-zeal-text text-base md:text-lg leading-relaxed mb-6">
              Everything we serve is cooked to order over a live wood fire. Our sourcing is simple: 18 farms within 50 miles, deliveries every morning, and a menu written around what's fresh — not what's convenient.
            </p>
            <button
              v-if="images.length > 0"
              class="text-primary font-medium hover:underline transition-colors flex items-center"
              @click="showGallery = true"
            >
              View Our Gallery
              <ChevronRight class="w-5 h-5 ml-1" />
            </button>
          </div>
          <div
            class="rounded-2xl overflow-hidden section-animate"
            :class="sectionClass(1, 'translate-x-8')"
            data-section="1"
          >
            <img
              src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80"
              alt="Inside Ember kitchen"
              class="w-full h-72 object-cover"
            >
          </div>
        </div>
      </div>
    </div>

    <!-- Values -->
    <div class="bg-white py-16 md:py-20">
      <div class="max-w-7xl mx-auto px-4">
        <div
          class="text-center mb-12 section-animate"
          :class="sectionClass(2)"
          data-section="2"
        >
          <p class="section-label mb-3">What Drives Us</p>
          <h2 class="section-heading text-4xl md:text-5xl text-zeal-dark">OUR VALUES</h2>
        </div>
        <div class="grid md:grid-cols-4 gap-6">
          <div
            v-for="(val, i) in [
              { icon: Flame, title: 'Fire', body: 'Live fire is our only cooking method. It forces patience, skill, and attention to every single dish.' },
              { icon: Leaf, title: 'Freshness', body: 'Our menu is written daily around what arrived from the farms. If it\'s on the menu, it came in this morning.' },
              { icon: Users, title: 'Community', body: 'We\'re a neighbourhood kitchen. Our farmers, guests, and crew are all part of what makes Ember what it is.' },
              { icon: Award, title: 'Craft', body: 'We don\'t cut corners. No shortcuts in sourcing, no compromises in cooking. Every plate is worth putting your name on.' }
            ]"
            :key="val.title"
            class="text-center section-animate"
            :class="sectionClass(10 + i)"
            :data-section="10 + i"
            :style="{ transitionDelay: `${i * 100}ms` }"
          >
            <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <component
                :is="val.icon"
                class="w-8 h-8 text-primary"
              />
            </div>
            <h3 class="feature-heading mb-2">{{ val.title }}</h3>
            <p class="text-zeal-text text-sm leading-relaxed">{{ val.body }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Timeline -->
    <div class="bg-accent py-16 md:py-20">
      <div class="max-w-7xl mx-auto px-4">
        <div
          class="text-center mb-12 section-animate"
          :class="sectionClass(3)"
          data-section="3"
        >
          <p class="section-label mb-3">How We Got Here</p>
          <h2 class="section-heading text-4xl md:text-5xl text-zeal-dark">OUR JOURNEY</h2>
        </div>
        <div class="max-w-3xl mx-auto space-y-0">
          <div class="flex section-animate" :class="sectionClass(20)" data-section="20">
            <div class="w-28 flex-shrink-0 text-right pr-6 pt-1">
              <span class="text-primary font-bold text-sm uppercase tracking-wider">2020</span>
            </div>
            <div class="flex-grow border-l-2 border-primary/30 pl-6 pb-10 relative">
              <div class="absolute -left-[7px] top-2 w-3 h-3 rounded-full bg-primary" />
              <h3 class="feature-heading mb-2">The Idea</h3>
              <p class="text-zeal-text text-sm leading-relaxed">Two chefs, one wood-fired oven, and a shared frustration with how restaurants were sourcing their ingredients.</p>
            </div>
          </div>
          <div class="flex section-animate" :class="sectionClass(21)" data-section="21" style="transition-delay: 150ms">
            <div class="w-28 flex-shrink-0 text-right pr-6 pt-1">
              <span class="text-primary font-bold text-sm uppercase tracking-wider">2022</span>
            </div>
            <div class="flex-grow border-l-2 border-primary/30 pl-6 pb-10 relative">
              <div class="absolute -left-[7px] top-2 w-3 h-3 rounded-full bg-primary" />
              <h3 class="feature-heading mb-2">We Opened</h3>
              <p class="text-zeal-text text-sm leading-relaxed">Ember opened its doors with 6 tables, a 900°C stone oven, and partnerships with 4 local farms. Fully booked from week two.</p>
            </div>
          </div>
          <div class="flex section-animate" :class="sectionClass(22)" data-section="22" style="transition-delay: 300ms">
            <div class="w-28 flex-shrink-0 text-right pr-6 pt-1">
              <span class="text-primary font-bold text-sm uppercase tracking-wider">Today</span>
            </div>
            <div class="flex-grow border-l-2 border-primary/30 pl-6 relative">
              <div class="absolute -left-[7px] top-2 w-3 h-3 rounded-full bg-primary" />
              <h3 class="feature-heading mb-2">Still Growing</h3>
              <p class="text-zeal-text text-sm leading-relaxed">18 farm partners, a daily changing menu, and a kitchen crew that's proud of every plate that goes out.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- CTA -->
    <div class="bg-zeal-dark py-16 md:py-20">
      <div
        class="max-w-4xl mx-auto px-4 text-center section-animate"
        :class="sectionClass(4)"
        data-section="4"
      >
        <h2 class="display-heading text-4xl md:text-5xl text-white mb-4">COME EAT WITH US</h2>
        <p class="text-gray-300 text-base md:text-lg mb-8 max-w-2xl mx-auto">
          Order online for pickup, or just walk in. We'd love to cook for you.
        </p>
        <NuxtLink to="/order" class="btn-primary inline-block text-base px-8 py-3.5">
          View the Menu
        </NuxtLink>
      </div>
    </div>

    <!-- Photo Gallery Modal -->
    <div v-if="showGallery && currentImage" class="fixed inset-0 bg-black/75 z-50 flex items-center justify-center">
      <div class="relative max-w-4xl w-full mx-4">
        <button class="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors" @click="closeGallery">
          <X class="w-8 h-8" />
        </button>
        <div class="relative bg-black rounded-2xl overflow-hidden">
          <img :src="currentImage.url" :alt="currentImage.caption" class="w-full h-[600px] object-cover">
          <button class="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full transition-colors" @click="previousImage">
            <ChevronLeft class="w-8 h-8" />
          </button>
          <button class="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full transition-colors" @click="nextImage">
            <ChevronRight class="w-8 h-8" />
          </button>
          <div class="absolute bottom-0 left-0 right-0 bg-black/75 text-white p-4">
            <p class="text-center">{{ currentImage.caption }}</p>
          </div>
          <div class="absolute top-4 right-4 bg-black/75 text-white px-3 py-1 rounded-full text-sm">
            {{ currentImageIndex + 1 }} / {{ images.length }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
