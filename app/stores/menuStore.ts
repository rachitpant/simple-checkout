import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { MenuItem, MenuCategoryWithItems, MenuFilter } from '~~/types'
import { isItemCurrentlyAvailable } from '~/composables/useAvailability'

export const useMenuStore = defineStore('menu', () => {
  const items = ref<MenuItem[]>([])
  const menu = ref<MenuCategoryWithItems[]>([])
  const filters = ref<MenuFilter[]>([])
  const timezone = ref<string | undefined>()

  // Fetch all items (flat list, for admin and cart operations)
  const fetchInventory = async () => {
    try {
      items.value = await $fetch<MenuItem[]>('/api/inventory')
      return items.value
    }
    catch (error) {
      console.error('Error fetching menu items:', error)
    }
  }

  // Fetch categorized menu (for public-facing pages)
  const fetchMenu = async () => {
    try {
      const { data } = await $fetch<{ data: MenuCategoryWithItems[] }>('/api/menu')
      menu.value = data

      // Also populate flat items list from menu data
      items.value = data.flatMap(category => category.items)

      // Deduplicate filters from all items
      const filterMap = new Map<number, MenuFilter>()
      for (const category of data) {
        for (const item of category.items) {
          if (item.filters) {
            for (const filter of item.filters) {
              filterMap.set(filter.id, filter)
            }
          }
        }
      }
      filters.value = Array.from(filterMap.values()).sort((a, b) => a.sortOrder - b.sortOrder)

      return menu.value
    }
    catch (error) {
      console.error('Error fetching menu:', error)
    }
  }

  // Get all items (including hidden ones, for admin)
  const getAllItems = computed(() => items.value)

  // Get visible items (for Order.vue)
  const getVisibleItems = computed(() => items.value.filter(item => !item.hidden))

  const getVisibleAndAvailableItems = computed(() => items.value.filter(item => !item.hidden && isItemCurrentlyAvailable(item, timezone.value)))

  // Get categorized menu
  const getMenu = computed(() => menu.value)

  // Get available filters
  const getFilters = computed(() => filters.value)

  // Get item by ID
  const getItemById = (id: number) => {
    return items.value.find(item => item.id === id)
  }

  // Update item (admin)
  const updateItem = async (itemId: number, updates: Partial<MenuItem>) => {
    return $fetch(`/api/inventory/${itemId}`, {
      method: 'PATCH',
      body: updates
    }).then(() => { fetchInventory() })
  }

  // Add item (admin)
  const addItem = (newItem: MenuItem) => {
    return $fetch<MenuItem>('/api/inventory', {
      method: 'POST',
      body: newItem
    }).then((addedItem) => {
      items.value.push(addedItem)
      return addedItem
    })
  }

  return {
    // Keep `inventory` as alias for backward compat with templates
    inventory: items,
    items,
    menu,
    filters,
    timezone,
    fetchInventory,
    fetchMenu,
    getAllItems,
    getVisibleItems,
    getVisibleAndAvailableItems,
    getMenu,
    getFilters,
    getItemById,
    updateItem,
    addItem
  }
})
