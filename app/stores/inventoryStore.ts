import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { Product } from '~~/types';

export const useInventoryStore = defineStore('inventory', () => {
  const inventory = ref<Product[]>([])

  // Fetch all inventory items from the database
  const fetchInventory = async () => {
    try {
      inventory.value = await $fetch<Product[]>('/api/inventory')
      return inventory.value;
    } catch (error) {
      console.error('Error fetching inventory:', error)
    }
  }

  // Get all inventory items (including hidden ones)
  const getAllItems = computed(() => inventory.value)

  // Get visible inventory items (for Order.vue)
  const getVisibleItems = computed(() => inventory.value.filter(item => !item.hidden))

  const getVisibleAndAvailableItems = computed(() => inventory.value.filter(item => !item.hidden && item.available ))
  // Get item by ID
  const getItemById = (id: number) => {
    return inventory.value.find(item => item.id === id)
  }

  // Update item
  const updateItem = async (itemId: number, updates: Partial<Product>) => {

      return $fetch(`/api/inventory/${itemId}`, {
        method: 'PATCH',
        body: updates
      }).then(updatedItem => {fetchInventory() })
  }
  const addItem =  (newItem: Product) => {
      return $fetch<Product>('/api/inventory', {
        method: 'POST',
        body: newItem
      }).then(addedItem => {
        inventory.value.push(addedItem);
        return addedItem;
      })

  }

  // Update stock for all items
  const updateAllStock = async (stockUpdates: { id: number, available_quantity: number }[]) => {
    return await $fetch<Product[]>('/api/inventory/update-stock', {
        method: 'post',
        body: stockUpdates
      })
    .then(updatedInventory => {inventory.value = updatedInventory;  return updatedInventory;  })
  }

  // Check if within new week window
  const isNewWeekWindowOpen = computed(() => {
    const now = new Date()
    const day = now.getDay() // 0 = Sunday, 6 = Saturday
    const hours = now.getHours()

    if (day === 6 && hours >= 14) return true // Saturday after 2 PM
    if (day === 0) return true // All day Sunday
    if (day === 1 && hours < 17) return true // Monday before 5 PM
    return false
  })

  // Check if add inventory window open
  const isAddInventoryWindowOpen = computed(() => {
    const now = new Date()
    const day = now.getDay()
    const hours = now.getHours()

    if (day === 1 && hours >= 17) return true // Monday after 5 PM
    if (day >= 2 && day <= 3) return true // Tuesday and Wednesday
    if (day === 4 && hours < 12) return true // Thursday before noon
    return false
  })

  return {
    inventory,
    fetchInventory,
    getAllItems,
    getVisibleItems,
    getVisibleAndAvailableItems,
    getItemById,
    updateItem,
    addItem,
    updateAllStock,
    isNewWeekWindowOpen,
    isAddInventoryWindowOpen
  }
})