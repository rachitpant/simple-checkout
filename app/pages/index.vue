<script setup lang="ts">
import { ArrowRight, Star, ChevronDown } from 'lucide-vue-next'
import {
  brandDescription,
  signatureDishes,
  breakfastMenu,
  lunchMenu,
  dinnerTopMenu,
  dinnerBottomMenu,
  signatureDrinks,
  testimonials,
  blogPosts,
  heroMarqueeImages,
  openingHours,
} from '~/data/dishora'

useHead({
  title: 'Dishora - Restaurant & Catering',
  meta: [
    { name: 'description', content: 'At Dishora, great food is more than a meal. Crafted with fresh ingredients and served with genuine hospitality.' },
  ],
})

// Signature Dishes accordion
const activeDish = ref(0)

// Signature Drinks accordion
const activeDrink = ref(0)

// Counter animation
const counterValue = ref(0)
const counterTarget = 1950
const counterRef = ref<HTMLElement | null>(null)
const hasAnimated = ref(false)

// Reservation form
const reservationForm = ref({
  name: '',
  email: '',
  phone: '',
  guests: '',
  date: '',
  time: '',
  message: '',
})

const handleReservation = () => {
  // Form submission placeholder
  console.log('Reservation submitted:', reservationForm.value)
}

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

// Burger drop-in animation (matches Webflow DROP_EFFECT with 400ms delay)
const burgerDropped = ref(false)
watch(heroContentLoaded, (loaded) => {
  if (loaded) {
    setTimeout(() => {
      burgerDropped.value = true
    }, 400)
  }
})

// Counter animation on scroll
onMounted(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !hasAnimated.value) {
          hasAnimated.value = true
          animateCounter()
        }
      })
    },
    { threshold: 0.3 }
  )

  if (counterRef.value) {
    observer.observe(counterRef.value)
  }
})

const animateCounter = () => {
  const duration = 2000
  const start = performance.now()

  const step = (timestamp: number) => {
    const progress = Math.min((timestamp - start) / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3) // ease-out cubic
    counterValue.value = Math.floor(eased * counterTarget)
    if (progress < 1) {
      requestAnimationFrame(step)
    } else {
      counterValue.value = counterTarget
    }
  }

  requestAnimationFrame(step)
}

// Testimonial horizontal scroll
const testimonialContainer = ref<HTMLElement | null>(null)

const scrollTestimonials = (direction: 'left' | 'right') => {
  if (!testimonialContainer.value) return
  const scrollAmount = 400
  testimonialContainer.value.scrollBy({
    left: direction === 'right' ? scrollAmount : -scrollAmount,
    behavior: 'smooth',
  })
}
</script>

<template>
  <div class="pt-[84px]">
    <!-- ==================== SECTION 1: HERO ==================== -->
    <section class="bg-[#006543] relative overflow-hidden transition-all duration-700 ease-out" :class="heroLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'">
      <!-- Hero Text Content -->
      <div class="max-w-[1400px] mx-auto px-6 pt-16 pb-8">
        <div class="text-center">
          <!-- Line 1: LET'S TEST OF + burger image -->
          <div class="flex items-center justify-center gap-4 flex-wrap">
            <h1 class="text-[#f8f8f8] text-[80px] md:text-[140px] lg:text-[180px] leading-[0.9] uppercase transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 200ms">
              LET'S TASTE OF
            </h1>
            <div class="hero-burger-wrap">
              <img
                src="/images/burger.avif"
                alt="Burger"
                class="w-[120px] md:w-[180px] lg:w-[220px] object-contain -mt-4"
                :class="burgerDropped ? 'burger-drop-in' : 'opacity-0 -translate-y-[500px]'"
              />
            </div>
          </div>
          <!-- Line 2: CATERING! in lime -->
          <h1 class="text-accent text-[80px] md:text-[140px] lg:text-[180px] leading-[0.9] uppercase -mt-2 transition-all duration-700 ease-out" :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'" style="transition-delay: 400ms">
            CATERING!
          </h1>
        </div>
      </div>

      <!-- Hero Marquee Images -->
      <div class="overflow-hidden mt-8 pb-6">
        <div class="flex animate-marquee">
          <div
            v-for="(img, i) in [...heroMarqueeImages, ...heroMarqueeImages, ...heroMarqueeImages]"
            :key="'hero-marquee-' + i"
            class="flex-shrink-0 w-[280px] md:w-[350px] h-[350px] md:h-[450px] mx-2 rounded-3xl overflow-hidden"
          >
            <img :src="img" :alt="'Dishora food ' + i" class="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== SECTION 2: SCROLLING TEXT MARQUEE ==================== -->
    <section class="bg-accent py-5 overflow-hidden">
      <div class="flex animate-marquee-reverse whitespace-nowrap">
        <template v-for="n in 6" :key="'marquee-text-' + n">
          <span class="text-primary text-2xl md:text-3xl uppercase mx-6 flex items-center gap-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" class="opacity-60">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
              <circle cx="12" cy="12" r="5" />
            </svg>
            ORDER YOUR FAVOURITE MENU
          </span>
          <span class="text-primary text-2xl md:text-3xl uppercase mx-6 flex items-center gap-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" class="opacity-60">
              <path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z"/>
            </svg>
            ORDER FAVOURITE DISHES
          </span>
        </template>
      </div>
    </section>

    <!-- ==================== SECTION 3: SIGNATURE DISHES ==================== -->
    <section class="section-animate bg-cream py-20" :class="sectionClass(0)" data-section="0">
      <div class="max-w-[1400px] mx-auto px-6">
        <!-- Section Title -->
        <h2 class="text-primary text-[50px] md:text-[80px] lg:text-[100px] leading-[1] text-center mb-16">
          SIGNATURE DISHES
        </h2>

        <div class="flex flex-col lg:flex-row gap-10">
          <!-- Accordion List -->
          <div class="flex-1">
            <div
              v-for="(dish, index) in signatureDishes"
              :key="'dish-' + index"
              class="border-b border-primary-200 cursor-pointer transition-all duration-300"
              :class="activeDish === index ? 'bg-secondary rounded-2xl mb-2' : ''"
              @click="activeDish = index"
            >
              <div
                class="flex items-center justify-between px-6 py-5"
                :class="activeDish === index ? 'text-white' : 'text-primary'"
              >
                <span class="text-xl md:text-2xl">{{ dish.name }}</span>
                <ArrowRight
                  class="w-6 h-6 transition-transform duration-300"
                  :class="activeDish === index ? 'rotate-[-45deg]' : ''"
                />
              </div>
            </div>
          </div>

          <!-- Active Dish Image -->
          <div class="flex-1 flex items-center justify-center">
            <div class="w-full max-w-[550px] h-[400px] md:h-[500px] rounded-3xl overflow-hidden">
              <img
                :src="signatureDishes[activeDish].image"
                :alt="signatureDishes[activeDish].name"
                class="w-full h-full object-cover transition-all duration-500"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== SECTION 4: ABOUT / COUNTER ==================== -->
    <section class="section-animate bg-[#f4fdd0] py-20" :class="sectionClass(1)" data-section="1" ref="counterRef">
      <div class="max-w-[1400px] mx-auto px-6">
        <div class="flex flex-col lg:flex-row gap-12 items-center">
          <!-- Left: Restaurant Image -->
          <div class="flex-1">
            <div class="rounded-3xl overflow-hidden h-[400px] md:h-[500px]">
              <img
                src="/images/about-restaurant.avif"
                alt="Restaurant interior"
                class="w-full h-full object-cover"
              />
            </div>
          </div>

          <!-- Right: Counter & Text -->
          <div class="flex-1">
            <h2 class="text-accent text-[50px] md:text-[80px] leading-[1] mb-2">FROM</h2>
            <div class="text-accent text-[100px] md:text-[160px] lg:text-[200px] leading-[0.9] font-normal">
              {{ counterValue }}
            </div>
            <p class="text-primary/70 text-lg md:text-xl mt-6 max-w-lg">
              {{ brandDescription }}
            </p>
          </div>
        </div>

        <!-- Bottom images row -->
        <div class="grid grid-cols-2 md:grid-cols-3 gap-4 mt-12">
          <div class="rounded-3xl overflow-hidden h-[200px] md:h-[280px]">
            <img
              src="/images/about-noodles.avif"
              alt="Noodles"
              class="w-full h-full object-cover"
            />
          </div>
          <div class="rounded-3xl overflow-hidden h-[200px] md:h-[280px]">
            <img
              src="/images/about-steak-grill.avif"
              alt="Steak grill"
              class="w-full h-full object-cover"
            />
          </div>
          <div class="rounded-3xl overflow-hidden h-[200px] md:h-[280px] col-span-2 md:col-span-1">
            <img
              src="/images/about-serving.avif"
              alt="Food serving"
              class="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== SECTION 5: MENU GRID ==================== -->
    <section class="section-animate bg-cream py-20" :class="sectionClass(2)" data-section="2">
      <div class="max-w-[1400px] mx-auto px-6">
        <!-- Time slots -->
        <div class="flex flex-wrap justify-center gap-3 md:gap-6 mb-16">
          <span
            v-for="time in openingHours"
            :key="time"
            class="text-primary text-lg md:text-2xl border border-primary-200 rounded-full px-5 py-2"
          >
            {{ time }}
          </span>
        </div>

        <!-- Breakfast Row -->
        <div class="mb-12">
          <h3 class="text-[#a4bb4d] text-[40px] md:text-[60px] lg:text-[80px] leading-[1] mb-8">BREAKFAST</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              v-for="item in breakfastMenu"
              :key="'breakfast-' + item.name"
              class="group"
            >
              <div class="rounded-3xl overflow-hidden h-[250px] mb-4">
                <img :src="item.image" :alt="item.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div class="flex justify-between items-center">
                <h4 class="text-primary text-xl">{{ item.name }}</h4>
                <span class="text-primary text-xl">{{ item.price }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Lunch Row -->
        <div class="mb-12">
          <h3 class="text-[#a4bb4d] text-[40px] md:text-[60px] lg:text-[80px] leading-[1] mb-8">LUNCH</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              v-for="item in lunchMenu"
              :key="'lunch-' + item.name"
              class="group"
            >
              <div class="rounded-3xl overflow-hidden h-[250px] mb-4">
                <img :src="item.image" :alt="item.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div class="flex justify-between items-center">
                <h4 class="text-primary text-xl">{{ item.name }}</h4>
                <span class="text-primary text-xl">{{ item.price }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Order CTA -->
        <div class="text-center my-16">
          <NuxtLink
            to="/order"
            class="inline-flex items-center gap-3 bg-primary text-accent px-10 py-4 rounded-full text-2xl hover:bg-primary-700 transition-all"
          >
            ORDER NOW
            <ArrowRight class="w-6 h-6" />
          </NuxtLink>
        </div>

        <!-- Dinner Top Row -->
        <div class="mb-12">
          <h3 class="text-[#a4bb4d] text-[40px] md:text-[60px] lg:text-[80px] leading-[1] mb-8">DINNER</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              v-for="item in dinnerTopMenu"
              :key="'dinner-top-' + item.name"
              class="group"
            >
              <div class="rounded-3xl overflow-hidden h-[250px] mb-4">
                <img :src="item.image" :alt="item.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div class="flex justify-between items-center">
                <h4 class="text-primary text-xl">{{ item.name }}</h4>
                <span class="text-primary text-xl">{{ item.price }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Dinner Bottom Row -->
        <div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              v-for="item in dinnerBottomMenu"
              :key="'dinner-bottom-' + item.name + item.price"
              class="group"
            >
              <div class="rounded-3xl overflow-hidden h-[250px] mb-4">
                <img :src="item.image" :alt="item.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div class="flex justify-between items-center">
                <h4 class="text-primary text-xl">{{ item.name }}</h4>
                <span class="text-primary text-xl">{{ item.price }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== SECTION 6: SIGNATURE DRINKS ==================== -->
    <section class="section-animate bg-primary py-20" :class="sectionClass(3)" data-section="3">
      <div class="max-w-[1400px] mx-auto px-6">
        <h2 class="text-accent text-[50px] md:text-[80px] lg:text-[100px] leading-[1] text-center mb-16">
          SIGNATURE DRINKS
        </h2>

        <div class="flex flex-col lg:flex-row gap-10">
          <!-- Active Drink Image -->
          <div class="flex-1 flex items-center justify-center order-2 lg:order-1">
            <div class="w-full max-w-[550px] h-[400px] md:h-[550px] rounded-3xl overflow-hidden">
              <img
                :src="signatureDrinks[activeDrink].image"
                :alt="signatureDrinks[activeDrink].name"
                class="w-full h-full object-cover transition-all duration-500"
              />
            </div>
          </div>

          <!-- Accordion List -->
          <div class="flex-1 order-1 lg:order-2">
            <div
              v-for="(drink, index) in signatureDrinks"
              :key="'drink-' + index"
              class="border-b border-primary-300/30 cursor-pointer transition-all duration-300"
              :class="activeDrink === index ? 'bg-secondary rounded-2xl mb-2' : ''"
              @click="activeDrink = index"
            >
              <div
                class="flex items-center justify-between px-6 py-4"
                :class="activeDrink === index ? 'text-white' : 'text-accent-100'"
              >
                <span class="text-lg md:text-xl">{{ drink.name }}</span>
                <div class="flex items-center gap-4">
                  <span class="text-lg">{{ drink.price }}</span>
                  <ArrowRight
                    class="w-5 h-5 transition-transform duration-300"
                    :class="activeDrink === index ? 'rotate-[-45deg]' : ''"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== SECTION 7: TESTIMONIALS ==================== -->
    <section class="section-animate bg-cream py-20" :class="sectionClass(4)" data-section="4">
      <div class="max-w-[1400px] mx-auto px-6">
        <div class="flex flex-col md:flex-row items-center justify-between mb-12">
          <h2 class="text-primary text-[40px] md:text-[60px] lg:text-[80px] leading-[1]">
            WHAT OUR GUESTS SAY
          </h2>
          <div class="flex gap-3 mt-4 md:mt-0">
            <button
              @click="scrollTestimonials('left')"
              class="w-12 h-12 rounded-full border border-primary-200 flex items-center justify-center text-primary hover:bg-primary hover:text-accent transition-all"
            >
              <ArrowRight class="w-5 h-5 rotate-180" />
            </button>
            <button
              @click="scrollTestimonials('right')"
              class="w-12 h-12 rounded-full border border-primary-200 flex items-center justify-center text-primary hover:bg-primary hover:text-accent transition-all"
            >
              <ArrowRight class="w-5 h-5" />
            </button>
          </div>
        </div>

        <!-- Scrollable testimonial cards -->
        <div
          ref="testimonialContainer"
          class="flex gap-6 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory"
          style="scrollbar-width: none; -ms-overflow-style: none;"
        >
          <div
            v-for="(review, index) in testimonials"
            :key="'testimonial-' + index"
            class="flex-shrink-0 w-[350px] md:w-[420px] bg-white rounded-3xl p-8 snap-start"
          >
            <!-- Stars -->
            <div class="flex gap-1 mb-4">
              <Star
                v-for="s in review.rating"
                :key="'star-' + index + '-' + s"
                class="w-5 h-5 text-yellow-400 fill-yellow-400"
              />
            </div>
            <!-- Title -->
            <h4 class="text-primary text-xl mb-3">{{ review.title }}</h4>
            <!-- Text -->
            <p class="text-primary-300 text-base mb-6 leading-relaxed">{{ review.text }}</p>
            <!-- Customer Info -->
            <div class="flex items-center gap-3">
              <img
                :src="review.image"
                :alt="review.name"
                class="w-12 h-12 rounded-full object-cover"
              />
              <span class="text-primary text-lg">{{ review.name }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== SECTION 8: BLOG ==================== -->
    <section class="section-animate bg-primary py-20" :class="sectionClass(5)" data-section="5">
      <div class="max-w-[1400px] mx-auto px-6">
        <h2 class="text-accent text-[50px] md:text-[80px] lg:text-[100px] leading-[1] text-center mb-16">
          OUR FOOD BLOG
        </h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div
            v-for="post in blogPosts"
            :key="post.slug"
            class="group"
          >
            <div class="rounded-3xl overflow-hidden h-[300px] md:h-[400px] mb-6">
              <img
                :src="post.image"
                :alt="post.title"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div class="flex items-center gap-4 mb-3">
              <span class="text-accent text-sm border border-accent/30 rounded-full px-4 py-1">{{ post.category }}</span>
              <span class="text-accent-100/60 text-sm">{{ post.date }}</span>
            </div>
            <h3 class="text-accent text-xl md:text-2xl leading-snug group-hover:text-accent-300 transition-colors">
              {{ post.title }}
            </h3>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== SECTION 9: CONTACT / RESERVATION FORM ==================== -->
    <section class="section-animate bg-cream py-20" :class="sectionClass(6)" data-section="6">
      <div class="max-w-[1400px] mx-auto px-6">
        <!-- Top food images row -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          <div class="rounded-3xl overflow-hidden h-[180px] md:h-[250px]">
            <img src="/images/contact-burger.avif" alt="Burger" class="w-full h-full object-cover" />
          </div>
          <div class="rounded-3xl overflow-hidden h-[180px] md:h-[250px]">
            <img src="/images/contact-noodles.avif" alt="Noodles" class="w-full h-full object-cover" />
          </div>
          <div class="rounded-3xl overflow-hidden h-[180px] md:h-[250px]">
            <img src="/images/contact-salmon.avif" alt="Salmon" class="w-full h-full object-cover" />
          </div>
          <div class="rounded-3xl overflow-hidden h-[180px] md:h-[250px]">
            <img src="/images/contact-seafood.avif" alt="Seafood" class="w-full h-full object-cover" />
          </div>
        </div>

        <!-- Reservation Form -->
        <div class="max-w-[900px] mx-auto">
          <h2 class="text-primary text-[40px] md:text-[50px] lg:text-[60px] leading-[1.2] text-center mb-12">
            Secure Your Table for a Memorable Meal
          </h2>

          <form @submit.prevent="handleReservation" class="space-y-6">
            <!-- Row 1: Name, Email -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                v-model="reservationForm.name"
                type="text"
                placeholder="Full Name"
                class="w-full px-6 py-4 border border-primary-200 rounded-full bg-transparent text-primary placeholder:text-primary-200 focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <input
                v-model="reservationForm.email"
                type="email"
                placeholder="Email Address"
                class="w-full px-6 py-4 border border-primary-200 rounded-full bg-transparent text-primary placeholder:text-primary-200 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <!-- Row 2: Phone, Guests -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                v-model="reservationForm.phone"
                type="tel"
                placeholder="Phone Number"
                class="w-full px-6 py-4 border border-primary-200 rounded-full bg-transparent text-primary placeholder:text-primary-200 focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <div class="relative">
                <select
                  v-model="reservationForm.guests"
                  class="w-full px-6 py-4 border border-primary-200 rounded-full bg-transparent text-primary appearance-none focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="" disabled>Party Size</option>
                  <option value="group1">1–2 Guests</option>
                  <option value="group2">3–4 Guests</option>
                  <option value="group3">5–6 Guests</option>
                </select>
                <ChevronDown class="w-5 h-5 text-primary-300 absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <!-- Row 3: Date, Time -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                v-model="reservationForm.date"
                type="text"
                placeholder="Enter Date"
                class="w-full px-6 py-4 border border-primary-200 rounded-full bg-transparent text-primary placeholder:text-primary-200 focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <input
                v-model="reservationForm.time"
                type="text"
                placeholder="Enter Time"
                class="w-full px-6 py-4 border border-primary-200 rounded-full bg-transparent text-primary placeholder:text-primary-200 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <!-- Row 3: Message -->
            <textarea
              v-model="reservationForm.message"
              placeholder="Write Message"
              rows="4"
              class="w-full px-6 py-4 border border-primary-200 rounded-3xl bg-transparent text-primary placeholder:text-primary-200 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            ></textarea>

            <!-- Submit Button -->
            <div class="text-center">
              <button
                type="submit"
                class="inline-flex items-center gap-3 bg-primary text-accent px-10 py-4 rounded-full text-xl hover:bg-primary-700 transition-all"
              >
                RESERVE MY TABLE
                <ArrowRight class="w-5 h-5" />
              </button>
            </div>
          </form>

          <!-- Plate image below form -->
          <div class="flex justify-center mt-12">
            <img
              src="/images/contact-plate.avif"
              alt="Plate"
              class="w-[300px] md:w-[400px] h-auto rounded-full"
            />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Hide scrollbar for testimonials */
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

/* Burger drop-in animation (Webflow DROP_EFFECT replica) */
.hero-burger-wrap {
  overflow: visible;
}

.burger-drop-in {
  animation: dropIn 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

@keyframes dropIn {
  0% {
    opacity: 0;
    transform: translateY(-500px);
  }
  40% {
    opacity: 1;
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
