<script setup lang="ts">
import { ShoppingCart, Plus, Minus, Loader, Check, AlertCircle, Clock, MessageSquare, X } from 'lucide-vue-next'
import { ref, computed } from 'vue'
import { useMenuStore } from '~/stores/menuStore'
import { isItemCurrentlyAvailable, getScheduleLabel } from '~/composables/useAvailability'
import type { MenuItem, MenuCategoryWithItems, MenuItemWithFilters } from '~~/types'

useHead({
  title: 'Our Menu — Your Store Name',
  meta: [
    {
      name: 'description',
      content:
        'Browse our menu and order for pickup.'
    },
    { property: 'og:site_name', content: 'Your Store Name' },
    { property: 'og:title', content: 'Our Menu — Your Store Name' },
    { property: 'og:description', content: 'Browse our menu and place your order for pickup.' },
    { property: 'og:url', content: 'https://www.yourstore.com/order' },
    { property: 'og:type', content: 'product.group' },
    { property: 'og:image', content: 'https://www.yourstore.com/hero.jpeg' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'Our Menu — Your Store Name' },
    { name: 'twitter:description', content: 'Browse our menu and place your order for pickup.' },
    { name: 'twitter:image', content: 'https://www.yourstore.com/hero.jpeg' }
  ],
  link: [{ rel: 'canonical', href: 'https://www.yourstore.com/order' }]
})

const menuStore = useMenuStore()
const cart = useCartStore()

// Fetch categorized menu
await useAsyncData('menu', () => menuStore.fetchMenu())

// Fetch restaurant status
const { data: restaurantStatus } = await useAsyncData('restaurant-status', () =>
  $fetch<{ isOpen: boolean, message: string, lastOrderTime?: string, timezone?: string }>('/api/restaurant-status')
)

// Set restaurant timezone for client-side availability checks
if (restaurantStatus.value?.timezone) {
  menuStore.timezone = restaurantStatus.value.timezone
}

const isStoreOpen = computed(() => restaurantStatus.value?.isOpen ?? false)
const statusMessage = computed(() => restaurantStatus.value?.message ?? '')

// Get categorized menu
const categorizedMenu = computed(() => menuStore.getMenu)

// Available filters from the store
const availableFilters = computed(() => menuStore.getFilters)

// Active filters (selected by user)
const activeFilters = ref<number[]>([])

const toggleFilter = (filterId: number) => {
  const idx = activeFilters.value.indexOf(filterId)
  if (idx >= 0) {
    activeFilters.value.splice(idx, 1)
  } else {
    activeFilters.value.push(filterId)
  }
}

const clearFilters = () => {
  activeFilters.value = []
}

// Filtered menu: when filters are active, only show items that have ALL selected filters
const filteredMenu = computed(() => {
  if (activeFilters.value.length === 0) return categorizedMenu.value

  return categorizedMenu.value
    .map(category => ({
      ...category,
      items: category.items.filter((item: MenuItemWithFilters) => {
        const itemFilterIds = (item.filters || []).map(f => f.id)
        return activeFilters.value.every(fId => itemFilterIds.includes(fId))
      }),
    }))
    .filter(category => category.items.length > 0)
})

// Active category for tab navigation
const activeCategory = ref<number | null>(null)

const scrollToCategory = (categoryId: number) => {
  activeCategory.value = categoryId
  const el = document.getElementById(`category-${categoryId}`)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

const quantities = ref<{ [key: number]: number }>({})
const addingToCart = ref<{ [key: number]: boolean }>({})
const addedToCart = ref<{ [key: number]: boolean }>({})
const addToCartError = ref<{ [key: number]: string }>({})
const specialInstructions = ref<{ [key: number]: string }>({})
const showInstructions = ref<{ [key: number]: boolean }>({})

const addToCart = async (menuItem: MenuItem, quantity: number) => {
  if (addingToCart.value[menuItem.id]) return

  addingToCart.value[menuItem.id] = true
  addedToCart.value[menuItem.id] = false
  addToCartError.value[menuItem.id] = ''

  try {
    const instructions = specialInstructions.value[menuItem.id]?.trim() || undefined
    await cart.addItem(menuItem, quantity, instructions)

    // Show success feedback
    addedToCart.value[menuItem.id] = true
    setTimeout(() => {
      addedToCart.value[menuItem.id] = false
      quantities.value[menuItem.id] = 1
      specialInstructions.value[menuItem.id] = ''
      showInstructions.value[menuItem.id] = false
    }, 2000)
  }
  catch (error) {
    console.error('Error adding to cart:', error)
    if (error instanceof Error) {
      addToCartError.value[menuItem.id] = error.message
    }
    else {
      addToCartError.value[menuItem.id] = 'An error occurred while adding to cart'
    }

    // Clear error after 5 seconds
    setTimeout(() => {
      addToCartError.value[menuItem.id] = ''
    }, 5000)
  }
  finally {
    addingToCart.value[menuItem.id] = false
  }
}

const incrementQuantity = (menuItemId: number) => {
  const currentQuantity = quantities.value[menuItemId] || 0
  const maxAllowed = 10 - cart.getQuantityInCart(menuItemId)

  if (currentQuantity < maxAllowed) {
    quantities.value[menuItemId] = (quantities.value[menuItemId] || 1) + 1
  }
}

const decrementQuantity = (menuItemId: number) => {
  if (quantities.value[menuItemId] && quantities.value[menuItemId] > 1) {
    quantities.value[menuItemId]--
  }
}

const getQuantity = (menuItemId: number) => {
  return quantities.value[menuItemId] || 1
}

const toggleInstructions = (menuItemId: number) => {
  showInstructions.value[menuItemId] = !showInstructions.value[menuItemId]
}

const isAvailable = (item: MenuItem) => isItemCurrentlyAvailable(item, menuStore.timezone)
const scheduleHint = (item: MenuItem) => getScheduleLabel(item)
</script>

<template>
  <div class="pt-40 pb-20">
    <div class="max-w-7xl mx-auto px-4">
      <div class="text-center mb-12">
        <h1 class="text-5xl font-bold mb-6">
          Our Menu
        </h1>
        <p class="text-xl text-gray-600 max-w-2xl mx-auto">
          Browse our menu and place your order for pickup.
        </p>
      </div>

      <!-- Restaurant Status Banner -->
      <div
        v-if="isStoreOpen"
        class="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg mb-8"
      >
        <div class="flex items-center">
          <Clock class="w-5 h-5 text-green-600 mr-3 flex-shrink-0" />
          <p class="text-green-800 font-medium">
            {{ statusMessage }}
          </p>
          <span
            v-if="restaurantStatus?.lastOrderTime"
            class="ml-2 text-green-600 text-sm"
          >
            (Last order by {{ restaurantStatus.lastOrderTime }})
          </span>
        </div>
      </div>

      <div
        v-else
        class="bg-red-50 border-l-4 border-red-600 p-6 rounded-lg mb-8"
      >
        <div class="flex">
          <Clock class="w-6 h-6 text-red-600 mt-0.5 flex-shrink-0" />
          <div class="ml-3">
            <h3 class="text-lg font-medium text-red-800">
              Not Accepting Orders
            </h3>
            <p class="mt-1 text-red-700">
              {{ statusMessage }}
            </p>
          </div>
        </div>
      </div>

      <!-- Category Navigation + Filter Pills (sticky) -->
      <div
        v-if="categorizedMenu.length > 1 || availableFilters.length > 0"
        class="sticky top-20 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200 mb-8 -mx-4 px-4"
      >
        <div class="flex overflow-x-auto gap-1 py-3 scrollbar-hide items-center">
          <button
            v-for="category in categorizedMenu"
            :key="category.id"
            :class="[
              'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
              activeCategory === category.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
            @click="scrollToCategory(category.id)"
          >
            {{ category.name }}
          </button>

          <!-- Divider between categories and filters -->
          <div
            v-if="categorizedMenu.length > 1 && availableFilters.length > 0"
            class="w-px h-6 bg-gray-300 mx-1 flex-shrink-0"
          ></div>

          <button
            v-for="filter in availableFilters"
            :key="`filter-${filter.id}`"
            :class="[
              'px-3 py-1.5 rounded-full text-sm font-medium border whitespace-nowrap transition-colors',
              activeFilters.includes(filter.id)
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:text-blue-600'
            ]"
            @click="toggleFilter(filter.id)"
          >
            {{ filter.name }}
          </button>
          <button
            v-if="activeFilters.length > 0"
            class="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium text-red-600 hover:bg-red-50 whitespace-nowrap transition-colors"
            @click="clearFilters"
          >
            <X class="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      </div>

      <!-- Menu Categories -->
      <div class="space-y-12">
        <section
          v-for="category in filteredMenu"
          :id="`category-${category.id}`"
          :key="category.id"
          class="scroll-mt-56"
        >
          <div class="mb-6">
            <h2 class="text-3xl font-bold">
              {{ category.name }}
            </h2>
            <p
              v-if="category.description"
              class="text-gray-600 mt-1"
            >
              {{ category.description }}
            </p>
          </div>

          <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div
              v-for="item in category.items"
              :key="item.id"
              class="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100"
            >
              <div class="relative">
                <img
                  :src="item.image"
                  :alt="item.name"
                  class="w-full h-52 object-cover"
                >
                <div
                  v-if="!isAvailable(item)"
                  class="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-medium"
                >
                  {{ !item.available ? 'Unavailable' : 'Currently unavailable' }}
                </div>
              </div>
              <div class="p-5">
                <div class="flex justify-between items-start mb-2">
                  <h3 class="text-lg font-bold">
                    {{ item.name }}
                  </h3>
                  <span class="text-lg font-bold text-blue-600">${{ item.price.toFixed(2) }}</span>
                </div>
                <p
                  v-if="item.description"
                  class="text-gray-500 text-sm mb-3"
                >
                  {{ item.description }}
                </p>

                <!-- Schedule Hint -->
                <p
                  v-if="scheduleHint(item)"
                  class="text-xs text-amber-600 flex items-center gap-1 mb-2"
                >
                  <Clock class="w-3 h-3" />
                  {{ scheduleHint(item) }}
                </p>

                <!-- Filter Tags -->
                <div
                  v-if="item.filters && item.filters.length > 0"
                  class="flex flex-wrap gap-1.5 mb-3"
                >
                  <span
                    v-for="filter in item.filters"
                    :key="filter.id"
                    class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
                  >
                    {{ filter.name }}
                  </span>
                </div>

                <!-- Special Instructions Toggle -->
                <button
                  v-if="isAvailable(item) && isStoreOpen"
                  class="text-sm text-gray-500 hover:text-blue-600 flex items-center gap-1 mb-3"
                  @click="toggleInstructions(item.id)"
                >
                  <MessageSquare class="w-3.5 h-3.5" />
                  {{ showInstructions[item.id] ? 'Hide' : 'Add' }} special instructions
                </button>

                <!-- Special Instructions Input -->
                <div
                  v-if="showInstructions[item.id]"
                  class="mb-3"
                >
                  <textarea
                    v-model="specialInstructions[item.id]"
                    placeholder="e.g., no onions, extra spicy..."
                    rows="2"
                    class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  />
                </div>

                <!-- Quantity + Add to Cart -->
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <button
                      :disabled="getQuantity(item.id) <= 1 || !isAvailable(item) || !isStoreOpen"
                      class="w-8 h-8 rounded-full flex items-center justify-center border transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:border-blue-600 hover:text-blue-600"
                      @click="decrementQuantity(item.id)"
                    >
                      <Minus class="w-4 h-4" />
                    </button>
                    <span class="w-8 text-center font-medium">{{ getQuantity(item.id) }}</span>
                    <button
                      :disabled="!isAvailable(item) || !isStoreOpen || getQuantity(item.id) >= 10"
                      class="w-8 h-8 rounded-full flex items-center justify-center border transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:border-blue-600 hover:text-blue-600"
                      @click="incrementQuantity(item.id)"
                    >
                      <Plus class="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    :disabled="!isAvailable(item) || !isStoreOpen || addingToCart[item.id]"
                    :class="[
                      'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300',
                      !isAvailable(item) || !isStoreOpen || addingToCart[item.id]
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
                    ]"
                    @click="addToCart(item, getQuantity(item.id))"
                  >
                    <template v-if="addingToCart[item.id]">
                      <Loader class="w-4 h-4 animate-spin" />
                    </template>
                    <template v-else-if="addedToCart[item.id]">
                      <Check class="w-4 h-4" />
                      Added
                    </template>
                    <template v-else>
                      <ShoppingCart class="w-4 h-4" />
                      Add
                    </template>
                  </button>
                </div>
                <div
                  v-if="addToCartError[item.id]"
                  class="mt-2 text-red-600 text-sm flex items-center"
                >
                  <AlertCircle class="w-4 h-4 mr-1 flex-shrink-0" />
                  {{ addToCartError[item.id] }}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Empty state -->
      <div
        v-if="filteredMenu.length === 0 && activeFilters.length > 0"
        class="text-center py-16"
      >
        <p class="text-gray-500 text-lg mb-4">
          No menu items match the selected filters.
        </p>
        <button
          class="text-blue-600 hover:text-blue-700 font-medium"
          @click="clearFilters"
        >
          Clear filters
        </button>
      </div>

      <div
        v-if="categorizedMenu.length === 0"
        class="text-center py-16"
      >
        <p class="text-gray-500 text-lg">
          No menu items available at this time.
        </p>
      </div>
    </div>
  </div>
</template>
