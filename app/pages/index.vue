<script setup lang="ts">
import { Flame, Leaf, Clock } from 'lucide-vue-next'

const { heroLoaded, heroContentLoaded, sectionClass } = useScrollReveal()

useHead({
  title: 'Ember — Wood-Fire Kitchen',
  meta: [
    { name: 'description', content: 'Ember is a neighbourhood wood-fire kitchen sourcing from local farms daily. Order online for pickup.' }
  ]
})
</script>

<template>
  <div>
    <!-- Hero Section -->
    <section class="bg-accent pt-8 pb-16 md:pb-24">
      <div class="max-w-7xl mx-auto px-4">
        <div class="grid md:grid-cols-2 gap-8 items-start">
          <!-- Left: Text -->
          <div
            class="section-animate transition-all duration-700 ease-out"
            :class="heroContentLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'"
          >
            <p class="section-label mb-4">
              Wood-Fire Kitchen
            </p>
            <h1 class="display-heading text-5xl md:text-7xl lg:text-[96px] leading-[0.9] text-zeal-dark mb-6">
              FIRE<br>
              <span class="text-primary">& FLAVOUR</span>
            </h1>
            <p class="text-zeal-text text-base md:text-lg max-w-md mb-8 leading-relaxed">
              Everything on our menu is cooked to order over a live wood fire. Local farms, honest ingredients, food worth sitting down for.
            </p>
            <div class="flex flex-col sm:flex-row gap-4">
              <NuxtLink
                to="/order"
                class="btn-primary text-center text-base px-8 py-3.5"
              >
                View the Menu
              </NuxtLink>
              <NuxtLink
                to="/about"
                class="btn-secondary text-center text-base px-8 py-3.5"
              >
                Our Story
              </NuxtLink>
            </div>
          </div>
          <!-- Right: Hero Image -->
          <div
            class="relative flex justify-end mr-4 mt-10 md:mt-10 transition-all duration-1000 ease-out"
            :class="heroLoaded ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12'"
          >
            <div class="border-2 border-primary rounded-3xl overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80"
                alt="Wood-fired dish at Ember"
                class="w-full max-w-md mx-auto object-cover h-[480px]"
              >
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Menu Categories -->
    <section class="bg-white py-16 md:py-20">
      <div class="max-w-7xl mx-auto px-4">
        <div
          class="text-center mb-12 section-animate"
          :class="sectionClass(0)"
          data-section="0"
        >
          <p class="section-label mb-3">
            What We Make
          </p>
          <h2 class="section-heading text-4xl md:text-5xl text-zeal-dark">
            BROWSE THE MENU
          </h2>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          <NuxtLink
            v-for="(cat, i) in [
              { label: 'Starters', img: 'photo-1546069901-ba9599a7e63c' },
              { label: 'Mains', img: 'photo-1565299624946-b28f40a0ae38' },
              { label: 'Bowls & Sides', img: 'photo-1512621776951-a57141f2eefd' },
              { label: 'Drinks', img: 'photo-1544145945-f90425340c7e' }
            ]"
            :key="cat.label"
            to="/order"
            class="group text-center section-animate"
            :class="sectionClass(10 + i)"
            :data-section="10 + i"
            :style="{ transitionDelay: `${i * 100}ms` }"
          >
            <div class="bg-accent rounded-2xl overflow-hidden mb-3 transition-shadow hover:shadow-lg aspect-square">
              <img
                :src="`https://images.unsplash.com/${cat.img}?w=400&q=80`"
                :alt="cat.label"
                class="w-full h-full object-cover transition-transform group-hover:scale-105"
              >
            </div>
            <h3 class="feature-heading text-base group-hover:text-primary transition-colors">
              {{ cat.label }}
            </h3>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Today's Board (dark section) -->
    <section class="relative overflow-hidden bg-zeal-dark py-16 md:py-20">
      <div class="max-w-7xl mx-auto px-4">
        <div class="grid md:grid-cols-2 gap-8 items-center">
          <div
            class="text-white section-animate"
            :class="sectionClass(1)"
            data-section="1"
          >
            <p class="text-primary font-medium text-sm uppercase tracking-wider mb-3">
              Today's Board
            </p>
            <h2 class="display-heading text-5xl md:text-6xl lg:text-7xl text-white mb-4">
              CHEF'S<br>SPECIALS
            </h2>
            <p class="text-gray-300 text-base md:text-lg mb-8 max-w-md leading-relaxed">
              Our daily specials are written each morning based on what arrived from the farm. Limited quantities — order early to avoid missing out.
            </p>
            <div class="space-y-3 mb-8">
              <div class="flex items-center gap-3 text-gray-200">
                <div class="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                <span>Charred leek & goat cheese flatbread</span>
              </div>
              <div class="flex items-center gap-3 text-gray-200">
                <div class="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                <span>Wood-roasted lamb shoulder, chimichurri</span>
              </div>
              <div class="flex items-center gap-3 text-gray-200">
                <div class="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                <span>Blistered corn & stone fruit salad</span>
              </div>
            </div>
            <NuxtLink
              to="/order"
              class="btn-primary inline-block text-base px-8 py-3.5"
            >
              Order Now
            </NuxtLink>
          </div>
          <div
            class="flex justify-center section-animate"
            :class="sectionClass(2, 'translate-x-8')"
            data-section="2"
          >
            <img
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80"
              alt="Today's special"
              class="w-full max-w-lg rounded-2xl object-cover h-80"
            >
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Dishes -->
    <section class="bg-white py-16 md:py-20">
      <div class="max-w-7xl mx-auto px-4">
        <div
          class="flex items-end justify-between mb-10 section-animate"
          :class="sectionClass(3)"
          data-section="3"
        >
          <div>
            <p class="section-label mb-3">
              From the Kitchen
            </p>
            <h2 class="section-heading text-4xl md:text-5xl text-zeal-dark">
              CUSTOMER FAVOURITES
            </h2>
          </div>
          <NuxtLink
            to="/order"
            class="hidden md:flex items-center gap-1 text-primary font-medium hover:underline"
          >
            Full Menu <span class="text-lg">→</span>
          </NuxtLink>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          <NuxtLink
            v-for="(dish, i) in [
              { name: 'Wood-Fired Flatbread', sub: 'Seasonal toppings · wood oven', img: 'photo-1555396273-367ea4eb4db5' },
              { name: 'Ember Roasted Chicken', sub: 'Whole bird · herbs · lemon', img: 'photo-1544025162-d76694265947' },
              { name: 'Harvest Grain Bowl', sub: 'Ancient grains · roasted veg', img: 'photo-1540189549336-e6e99c3679fe' },
              { name: 'Charred Salmon', sub: 'Miso glaze · pickled cucumber', img: 'photo-1467003909585-2f8a72700288' }
            ]"
            :key="dish.name"
            to="/order"
            class="group section-animate"
            :class="sectionClass(20 + i)"
            :data-section="20 + i"
            :style="{ transitionDelay: `${i * 100}ms` }"
          >
            <div class="relative bg-accent rounded-2xl overflow-hidden mb-3 aspect-square">
              <img
                :src="`https://images.unsplash.com/${dish.img}?w=400&q=80`"
                :alt="dish.name"
                class="w-full h-full object-cover transition-transform group-hover:scale-105"
              >
            </div>
            <h3 class="font-semibold text-sm text-zeal-dark mb-1 group-hover:text-primary transition-colors">
              {{ dish.name }}
            </h3>
            <p class="text-zeal-muted text-xs">
              {{ dish.sub }}
            </p>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Signature Dish Spotlight -->
    <section class="bg-accent py-16 md:py-20">
      <div class="max-w-7xl mx-auto px-4">
        <div class="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
          <div
            class="flex justify-center order-2 md:order-1 section-animate"
            :class="sectionClass(4, '-translate-x-8')"
            data-section="4"
          >
            <img
              src="https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=800&q=80"
              alt="Ember signature dish"
              class="w-full max-w-md rounded-2xl object-cover h-96"
            >
          </div>
          <div
            class="order-1 md:order-2 section-animate"
            :class="sectionClass(5)"
            data-section="5"
          >
            <p class="section-label mb-3">
              Our Signature
            </p>
            <h2 class="section-heading text-4xl md:text-5xl text-zeal-dark mb-4">
              THE EMBER BOARD
            </h2>
            <p class="text-zeal-text text-base md:text-lg mb-6 leading-relaxed">
              A sharing platter built around what came in from the farms that morning — charred breads, seasonal dips, wood-roasted vegetables, and a rotating selection of cured meats. No two boards are the same.
            </p>
            <ul class="space-y-3 mb-8">
              <li class="flex items-center gap-3 text-zeal-text">
                <Flame class="w-5 h-5 text-primary flex-shrink-0" />
                <span>Cooked entirely over live fire</span>
              </li>
              <li class="flex items-center gap-3 text-zeal-text">
                <Leaf class="w-5 h-5 text-primary flex-shrink-0" />
                <span>Sourced from farms within 50 miles</span>
              </li>
              <li class="flex items-center gap-3 text-zeal-text">
                <Clock class="w-5 h-5 text-primary flex-shrink-0" />
                <span>Made fresh to your order</span>
              </li>
            </ul>
            <NuxtLink
              to="/order"
              class="btn-primary inline-block text-base px-8 py-3.5"
            >
              Order the Board
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Why Ember -->
    <section class="bg-white py-16 md:py-20">
      <div class="max-w-7xl mx-auto px-4">
        <div
          class="text-center mb-12 section-animate"
          :class="sectionClass(6)"
          data-section="6"
        >
          <p class="section-label mb-3">
            Why Ember
          </p>
          <h2 class="section-heading text-4xl md:text-5xl text-zeal-dark">
            HOW WE DO IT
          </h2>
        </div>
        <div class="grid md:grid-cols-3 gap-6 md:gap-8">
          <div
            v-for="(pillar, i) in [
              { icon: Flame, title: 'Wood-Fire Only', body: 'No gas, no shortcuts. Our 900°C stone oven has been burning since opening day. The fire does things to food that nothing else can replicate.' },
              { icon: Leaf, title: 'Local Farms Daily', body: 'We source from 18 farms within 50 miles. Deliveries arrive every morning. Our menu is written around what\'s in season and what came in fresh.' },
              { icon: Clock, title: 'Made to Order', body: 'Nothing sits under a lamp waiting. Every order goes directly onto the fire. Order ahead and it\'ll be ready when you arrive.' }
            ]"
            :key="pillar.title"
            class="bg-accent rounded-2xl p-8 text-center section-animate"
            :class="sectionClass(30 + i)"
            :data-section="30 + i"
            :style="{ transitionDelay: `${i * 120}ms` }"
          >
            <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-5">
              <component
                :is="pillar.icon"
                class="w-8 h-8 text-primary"
              />
            </div>
            <h3 class="feature-heading mb-3">
              {{ pillar.title }}
            </h3>
            <p class="text-zeal-text text-sm leading-relaxed">
              {{ pillar.body }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="bg-primary py-16 md:py-20">
      <div
        class="max-w-4xl mx-auto px-4 text-center section-animate"
        :class="sectionClass(7)"
        data-section="7"
      >
        <h2 class="display-heading text-5xl md:text-6xl text-white mb-4">
          READY TO EAT WELL?
        </h2>
        <p class="text-white/90 text-base md:text-lg mb-8 max-w-2xl mx-auto">
          Order online for pickup. Ready in 20–30 minutes. No reservations, no fuss — just good food.
        </p>
        <NuxtLink
          to="/order"
          class="bg-white text-zeal-dark px-8 py-3.5 rounded-full font-medium text-base hover:bg-gray-100 transition-colors inline-block"
        >
          Order for Pickup
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
