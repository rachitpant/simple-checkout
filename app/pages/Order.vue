<script setup lang="ts">
import { ShoppingCart, Plus, Minus, Loader, Check, AlertCircle, Clock, MessageSquare, X, SlidersHorizontal } from 'lucide-vue-next'
import { ref, computed } from 'vue'
import { useMenuStore } from '~/stores/menuStore'
import { isItemCurrentlyAvailable, isItemAvailableAtTime, getScheduleLabel } from '~/composables/useAvailability'
import { parseOptions, getOptionsSurcharge } from '~/utils/optionUtils'
import { ItemUnavailableError } from '~~/types'
import type { MenuItem, MenuItemWithFilters, MenuItemOptionGroup, SelectedCartOption } from '~~/types'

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

interface PreorderShiftInfo {
  shiftIndex: number
  openTime: string
  closeTime: string
  label: string
}

interface RestaurantStatus {
  isOpen: boolean
  message: string
  lastOrderTime?: string
  timezone?: string
  preorder?: PreorderShiftInfo
}

// Fetch restaurant status
const { data: restaurantStatus } = await useAsyncData('restaurant-status', () =>
  $fetch<RestaurantStatus>('/api/restaurant-status')
)

// Set restaurant timezone for client-side availability checks
if (restaurantStatus.value?.timezone) {
  menuStore.timezone = restaurantStatus.value.timezone
}

const devOverrideStoreOpen = false
const isStoreOpen = computed(() => devOverrideStoreOpen || (restaurantStatus.value?.isOpen ?? false))
const statusMessage = computed(() => restaurantStatus.value?.message ?? '')
const preorderAvailable = computed(() => !!restaurantStatus.value?.preorder && !isStoreOpen.value)

// When user clicks "Preorder for shift 2"
function enablePreorder() {
  const shift = restaurantStatus.value?.preorder
  if (!shift) return
  cart.setPreorder(shift)
}

function disablePreorder() {
  cart.clearPreorder()
}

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
  }
  else {
    activeFilters.value.push(filterId)
  }
}

const clearFilters = () => {
  activeFilters.value = []
}

// Filtered menu: apply user filters + preorder shift availability filter
const filteredMenu = computed(() => {
  const preorderShift = cart.isPreorder ? cart.preorderShift : null

  return categorizedMenu.value
    .map(category => ({
      ...category,
      items: category.items.filter((item: MenuItemWithFilters) => {
        // User-selected filters
        if (activeFilters.value.length > 0) {
          const itemFilterIds = (item.filters || []).map(f => f.id)
          if (!activeFilters.value.every(fId => itemFilterIds.includes(fId))) return false
        }

        // Preorder mode: filter by availability at shift 2 open time
        if (preorderShift) {
          const now = new Date()
          const dayOfWeek = now.getDay()
          return isItemAvailableAtTime(item, dayOfWeek, preorderShift.openTime)
        }

        return true
      })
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
    if (error instanceof ItemUnavailableError) {
      addToCartError.value[menuItem.id] = error.message
    }
    else if (error instanceof Error) {
      // Show "Added" feedback alongside the cap message
      addedToCart.value[menuItem.id] = true
      addToCartError.value[menuItem.id] = error.message
      setTimeout(() => {
        addedToCart.value[menuItem.id] = false
        addToCartError.value[menuItem.id] = ''
        quantities.value[menuItem.id] = 1
        specialInstructions.value[menuItem.id] = ''
        showInstructions.value[menuItem.id] = false
      }, 3000)
    }
    else {
      addToCartError.value[menuItem.id] = 'An error occurred while adding to cart'
    }

    // Clear error after 5 seconds (for non-cap errors)
    if (!(error instanceof Error) || error instanceof ItemUnavailableError) {
      setTimeout(() => {
        addToCartError.value[menuItem.id] = ''
      }, 5000)
    }
  }
  finally {
    addingToCart.value[menuItem.id] = false
  }
}

const getRoomForItem = (menuItemId: number) => {
  return 10 - cart.getQuantityInCart(menuItemId)
}

const showItemLimitError = (menuItemId: number) => {
  addToCartError.value[menuItemId] = 'You cannot add more of this item.'
  setTimeout(() => {
    addToCartError.value[menuItemId] = ''
  }, 3000)
}

const incrementQuantity = (menuItemId: number) => {
  const currentQuantity = quantities.value[menuItemId] || 1
  const room = getRoomForItem(menuItemId)

  if (currentQuantity < room) {
    quantities.value[menuItemId] = currentQuantity + 1
  }
}

const decrementQuantity = (menuItemId: number) => {
  if (quantities.value[menuItemId] && quantities.value[menuItemId] > 1) {
    quantities.value[menuItemId]--
  }
}

const getQuantity = (menuItemId: number) => {
  const room = getRoomForItem(menuItemId)
  const qty = quantities.value[menuItemId] || 1
  return Math.min(qty, Math.max(1, room))
}

const toggleInstructions = (menuItemId: number) => {
  showInstructions.value[menuItemId] = !showInstructions.value[menuItemId]
}

const isAvailable = (item: MenuItem) => {
  if (cart.isPreorder && cart.preorderShift) {
    const now = new Date()
    return isItemAvailableAtTime(item, now.getDay(), cart.preorderShift.openTime)
  }
  return isItemCurrentlyAvailable(item, menuStore.timezone)
}
const scheduleHint = (item: MenuItem) => getScheduleLabel(item)

// Customize modal state
const showCustomizeModal = ref(false)
const customizeItem = ref<MenuItem | null>(null)
const customizeOptions = ref<MenuItemOptionGroup[]>([])
const customizeSelections = ref<Record<string, Record<string, boolean>>>({}) // groupName -> choiceName -> selected
const customizeQuantity = ref(1)
const customizeInstructions = ref('')
const customizeAdding = ref(false)
const customizeAdded = ref(false)
const customizeError = ref('')

const hasOptions = (item: MenuItem) => {
  return parseOptions(item.options).length > 0
}

const openCustomizeModal = (item: MenuItem) => {
  customizeItem.value = item
  customizeOptions.value = parseOptions(item.options)
  customizeQuantity.value = 1
  customizeInstructions.value = ''
  customizeError.value = ''
  customizeAdding.value = false
  customizeAdded.value = false

  // Initialize selections with defaults
  const selections: Record<string, Record<string, boolean>> = {}
  for (const group of customizeOptions.value) {
    const groupSel: Record<string, boolean> = {}
    for (const choice of group.choices) {
      groupSel[choice.name] = !!choice.default
    }
    selections[group.name] = groupSel
  }
  customizeSelections.value = selections
  showCustomizeModal.value = true
}

const closeCustomizeModal = () => {
  showCustomizeModal.value = false
  customizeItem.value = null
}

const isRadioGroup = (group: MenuItemOptionGroup) => {
  return group.selectionRule?.type === 'exactly' && group.selectionRule?.count === 1
}

const toggleChoice = (group: MenuItemOptionGroup, choiceName: string) => {
  const groupSelections = customizeSelections.value[group.name]
  if (!groupSelections) return
  if (isRadioGroup(group)) {
    for (const key of Object.keys(groupSelections)) {
      groupSelections[key] = false
    }
    groupSelections[choiceName] = true
  }
  else {
    groupSelections[choiceName] = !groupSelections[choiceName]
  }
}

const getSelectedOptions = (): SelectedCartOption[] => {
  const result: SelectedCartOption[] = []
  for (const group of customizeOptions.value) {
    const selectedChoices = group.choices
      .filter(c => customizeSelections.value[group.name]?.[c.name])
      .map(c => ({ name: c.name, price: c.price || 0 }))

    if (selectedChoices.length > 0) {
      result.push({ groupName: group.name, choices: selectedChoices })
    }
  }
  return result
}

const getGroupValidationError = (group: MenuItemOptionGroup): string => {
  if (!group.selectionRule) return ''
  const selected = Object.values(customizeSelections.value[group.name] || {}).filter(Boolean).length
  const { type, count } = group.selectionRule

  if (type === 'exactly' && selected !== count) {
    return `Select exactly ${count}`
  }
  if (type === 'atleast' && selected < count) {
    return `Select at least ${count}`
  }
  if (type === 'atmost' && selected > count) {
    return `Select at most ${count}`
  }
  return ''
}

const isCustomizeValid = computed(() => {
  return customizeOptions.value.every(g => !getGroupValidationError(g))
})

const customizeSurcharge = computed(() => {
  return getOptionsSurcharge(getSelectedOptions())
})

const customizeTotal = computed(() => {
  if (!customizeItem.value) return 0
  return (customizeItem.value.price + customizeSurcharge.value) * customizeQuantity.value
})

const getRuleHint = (group: MenuItemOptionGroup): string => {
  if (!group.selectionRule) return ''
  const { type, count } = group.selectionRule
  if (type === 'exactly') return count === 1 ? 'Required, pick 1' : `Pick exactly ${count}`
  if (type === 'atleast') return `Choose at least ${count}`
  if (type === 'atmost') return `Choose up to ${count}`
  return ''
}

const addCustomizedToCart = async () => {
  if (!customizeItem.value || customizeAdding.value) return
  customizeAdding.value = true
  customizeError.value = ''

  try {
    const selectedOptions = getSelectedOptions()
    const instructions = customizeInstructions.value.trim() || undefined
    await cart.addItem(
      customizeItem.value,
      customizeQuantity.value,
      instructions,
      selectedOptions.length > 0 ? selectedOptions : undefined
    )
    customizeAdded.value = true
    setTimeout(() => {
      closeCustomizeModal()
    }, 1000)
  }
  catch (error) {
    if (error instanceof Error) {
      customizeError.value = error.message
    }
    else {
      customizeError.value = 'An error occurred while adding to cart'
    }
  }
  finally {
    customizeAdding.value = false
  }
}

const customizeMaxQty = computed(() => {
  if (!customizeItem.value) return 10
  return getRoomForItem(customizeItem.value.id)
})

const incrementCustomizeQty = () => {
  if (customizeQuantity.value < customizeMaxQty.value) customizeQuantity.value++
}

const decrementCustomizeQty = () => {
  if (customizeQuantity.value > 1) customizeQuantity.value--
}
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
        class="mb-8 space-y-3"
      >
        <!-- Closed banner -->
        <div
          :class="cart.isPreorder ? 'bg-primary/5 border-primary' : 'bg-red-50 border-red-600'"
          class="border-l-4 p-6 rounded-lg"
        >
          <div class="flex items-start justify-between">
            <div class="flex">
              <Clock
                :class="cart.isPreorder ? 'text-primary' : 'text-red-600'"
                class="w-6 h-6 mt-0.5 flex-shrink-0"
              />
              <div class="ml-3">
                <h3
                  :class="cart.isPreorder ? 'text-primary-dark' : 'text-red-800'"
                  class="text-lg font-medium"
                >
                  {{ cart.isPreorder ? `Preordering for ${cart.preorderShift?.label}` : 'Not Accepting Orders' }}
                </h3>
                <p
                  :class="cart.isPreorder ? 'text-primary-dark' : 'text-red-700'"
                  class="mt-1"
                >
                  {{ cart.isPreorder ? 'Browse the menu and add items for the upcoming shift.' : statusMessage }}
                </p>
              </div>
            </div>
            <button
              v-if="cart.isPreorder"
              class="ml-4 text-primary hover:text-primary-dark text-sm underline whitespace-nowrap"
              @click="disablePreorder"
            >
              Cancel preorder
            </button>
          </div>
        </div>

        <!-- Preorder CTA (only when store closed and preorder available and not already in preorder mode) -->
        <div
          v-if="preorderAvailable && !cart.isPreorder"
          class="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center justify-between"
        >
          <div>
            <p class="text-amber-900 font-medium text-sm">
              Preorder for {{ restaurantStatus?.preorder?.label }}
            </p>
            <p class="text-amber-700 text-xs mt-0.5">
              Order now for the next service window.
            </p>
          </div>
          <button
            class="ml-4 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg whitespace-nowrap"
            @click="enablePreorder"
          >
            Preorder
          </button>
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
                ? 'bg-primary text-white'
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
          />

          <button
            v-for="filter in availableFilters"
            :key="`filter-${filter.id}`"
            :class="[
              'px-3 py-1.5 rounded-full text-sm font-medium border whitespace-nowrap transition-colors',
              activeFilters.includes(filter.id)
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-700 border-gray-300 hover:border-primary/60 hover:text-primary'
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
                  <span class="text-lg font-bold text-primary">${{ item.price.toFixed(2) }}</span>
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
                  v-if="isAvailable(item) && (isStoreOpen || cart.isPreorder)"
                  class="text-sm text-gray-500 hover:text-primary flex items-center gap-1 mb-3"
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
                    class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary resize-none"
                  />
                </div>

                <!-- Quantity + Add to Cart -->
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <button
                      :disabled="getQuantity(item.id) <= 1 || !isAvailable(item) || (!isStoreOpen && !cart.isPreorder)"
                      class="w-8 h-8 rounded-full flex items-center justify-center border transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:border-primary hover:text-primary"
                      @click="decrementQuantity(item.id)"
                    >
                      <Minus class="w-4 h-4" />
                    </button>
                    <span class="w-8 text-center font-medium">{{ getQuantity(item.id) }}</span>
                    <button
                      :disabled="!isAvailable(item) || (!isStoreOpen && !cart.isPreorder)"
                      :class="[
                        'w-8 h-8 rounded-full flex items-center justify-center border transition-colors duration-200',
                        !isAvailable(item) || (!isStoreOpen && !cart.isPreorder)
                          ? 'opacity-50 cursor-not-allowed'
                          : getQuantity(item.id) >= getRoomForItem(item.id)
                            ? 'opacity-50 cursor-not-allowed'
                            : 'hover:border-primary hover:text-primary'
                      ]"
                      @click="getQuantity(item.id) >= getRoomForItem(item.id) ? showItemLimitError(item.id) : incrementQuantity(item.id)"
                    >
                      <Plus class="w-4 h-4" />
                    </button>
                  </div>
                  <div class="flex items-center gap-2">
                    <button
                      v-if="hasOptions(item)"
                      :disabled="!isAvailable(item) || (!isStoreOpen && !cart.isPreorder)"
                      :class="[
                        'flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium transition-all duration-300 border',
                        !isAvailable(item) || (!isStoreOpen && !cart.isPreorder)
                          ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                          : getRoomForItem(item.id) <= 0
                            ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                            : 'border-primary text-primary hover:bg-primary/5 active:scale-95'
                      ]"
                      @click="getRoomForItem(item.id) <= 0 ? showItemLimitError(item.id) : openCustomizeModal(item)"
                    >
                      <SlidersHorizontal class="w-3.5 h-3.5" />
                      Customize
                    </button>
                    <button
                      :disabled="!isAvailable(item) || (!isStoreOpen && !cart.isPreorder) || addingToCart[item.id]"
                      :class="[
                        'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300',
                        !isAvailable(item) || (!isStoreOpen && !cart.isPreorder) || addingToCart[item.id]
                          ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                          : getRoomForItem(item.id) <= 0
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-primary text-white hover:bg-primary-dark active:scale-95'
                      ]"
                      @click="getRoomForItem(item.id) <= 0 ? showItemLimitError(item.id) : addToCart(item, getQuantity(item.id))"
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
          class="text-primary hover:text-primary-dark font-medium"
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

    <!-- Customize Modal -->
    <div
      v-if="showCustomizeModal && customizeItem"
      class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
    >
      <div class="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-xl">
        <div class="p-6">
          <!-- Header -->
          <div class="flex justify-between items-start mb-4">
            <div>
              <h3 class="text-xl font-bold">
                {{ customizeItem.name }}
              </h3>
              <p class="text-primary font-medium">
                ${{ customizeItem.price.toFixed(2) }}
              </p>
            </div>
            <button
              class="text-gray-400 hover:text-gray-600"
              @click="closeCustomizeModal"
            >
              <X class="w-6 h-6" />
            </button>
          </div>

          <!-- Quantity Selector -->
          <div class="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
            <span class="text-sm font-medium text-gray-700">Quantity:</span>
            <button
              :disabled="customizeQuantity <= 1"
              class="w-8 h-8 rounded-full flex items-center justify-center border transition-colors disabled:opacity-50 hover:border-primary hover:text-primary"
              @click="decrementCustomizeQty"
            >
              <Minus class="w-4 h-4" />
            </button>
            <span class="w-8 text-center font-medium">{{ customizeQuantity }}</span>
            <button
              :disabled="customizeQuantity >= customizeMaxQty"
              class="w-8 h-8 rounded-full flex items-center justify-center border transition-colors disabled:opacity-50 hover:border-primary hover:text-primary"
              @click="incrementCustomizeQty"
            >
              <Plus class="w-4 h-4" />
            </button>
          </div>

          <!-- Option Groups -->
          <div class="space-y-6">
            <div
              v-for="group in customizeOptions"
              :key="group.name"
            >
              <div class="flex items-center justify-between mb-2">
                <h4 class="font-semibold text-gray-900">
                  {{ group.name }}
                </h4>
                <span
                  v-if="getRuleHint(group)"
                  class="text-xs text-gray-500"
                >
                  {{ getRuleHint(group) }}
                </span>
              </div>

              <div class="space-y-2">
                <label
                  v-for="choice in group.choices"
                  :key="choice.name"
                  class="flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors"
                  :class="customizeSelections[group.name]?.[choice.name]
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'"
                  @click.prevent="toggleChoice(group, choice.name)"
                >
                  <div class="flex items-center gap-3">
                    <input
                      v-if="isRadioGroup(group)"
                      type="radio"
                      :checked="customizeSelections[group.name]?.[choice.name]"
                      :name="`group-${group.name}`"
                      class="h-4 w-4 text-primary"
                      @click.stop
                      @change="toggleChoice(group, choice.name)"
                    >
                    <input
                      v-else
                      type="checkbox"
                      :checked="customizeSelections[group.name]?.[choice.name]"
                      class="h-4 w-4 rounded text-primary"
                      @click.stop
                      @change="toggleChoice(group, choice.name)"
                    >
                    <span class="text-sm text-gray-900">{{ choice.name }}</span>
                  </div>
                  <span
                    v-if="choice.price && choice.price > 0"
                    class="text-sm text-gray-500"
                  >
                    +${{ choice.price.toFixed(2) }}
                  </span>
                </label>
              </div>

              <p
                v-if="getGroupValidationError(group)"
                class="text-red-500 text-xs mt-1"
              >
                {{ getGroupValidationError(group) }}
              </p>
            </div>
          </div>

          <!-- Additional Instructions -->
          <div class="mt-6">
            <label class="text-sm font-medium text-gray-700 mb-1 block">
              Additional Instructions
            </label>
            <textarea
              v-model="customizeInstructions"
              placeholder="e.g., no onions, extra spicy..."
              rows="2"
              class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary resize-none"
            />
          </div>

          <!-- Error -->
          <div
            v-if="customizeError"
            class="mt-3 text-red-600 text-sm flex items-center"
          >
            <AlertCircle class="w-4 h-4 mr-1 flex-shrink-0" />
            {{ customizeError }}
          </div>

          <!-- Footer with total and add button -->
          <div class="mt-6 flex items-center justify-between">
            <div class="text-lg font-bold">
              ${{ customizeTotal.toFixed(2) }}
            </div>
            <button
              :disabled="!isCustomizeValid || customizeAdding"
              :class="[
                'flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all duration-300',
                !isCustomizeValid || customizeAdding
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-primary text-white hover:bg-primary-dark active:scale-95'
              ]"
              @click="addCustomizedToCart"
            >
              <template v-if="customizeAdding">
                <Loader class="w-4 h-4 animate-spin" />
                Adding...
              </template>
              <template v-else-if="customizeAdded">
                <Check class="w-4 h-4" />
                Added!
              </template>
              <template v-else>
                <ShoppingCart class="w-4 h-4" />
                Add to Cart
              </template>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
