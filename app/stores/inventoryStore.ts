import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface InventoryItem {
  id: string
  name: string
  description: string
  size: string
  price: number
  image: string
  available: boolean
  stock: number
  category: string
}

export const useInventoryStore = defineStore('inventory', () => {
  const inventory = ref<InventoryItem[]>([
    {
      id: '1',
      name: 'White Whole Milk',
      description: 'Premium Jersey milk with naturally higher butterfat content',
      size: '12oz',
      price: 1.75,
      image: 'https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1601650013810-ZDDF4QCE80MEZH7I9F8X/12oz-white.png',
      available: true,
      stock: 0,
      category: 'White Milk'
    },
    {
      id: '2',
      name: 'White Whole Milk',
      description: 'Premium Jersey milk with naturally higher butterfat content',
      size: '1/2 Gallon',
      price: 4.25,
      image: 'https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1601650005110-LT91OHE5603HSGU26WLZ/half-gallon-white.png',
      available: true,
      stock: 0,
      category: 'White Milk'
    },
    {
      id: '3',
      name: 'Chocolate Whole Milk',
      description: 'Premium Jersey milk with real organic cocoa',
      size: '12oz',
      price: 2.00,
      image: 'https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1599349090181-RTAVLTY8PMBVN95X8GKG/12oz-chocolate.png',
      available: true,
      stock: 0,
      category: 'Chocolate Milk'
    },
    {
      id: '4',
      name: 'Chocolate Whole Milk',
      description: 'Premium Jersey milk with real organic cocoa',
      size: '1/2 Gallon',
      price: 5.00,
      image: 'https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1604181715595-RI6XYI8CHGWTUQ2VV6GF/half-gallon-chocolate.png',
      available: true,
      stock: 0,
      category: 'Chocolate Milk'
    },
    {
      id: '5',
      name: 'Box of 12 - White Whole Milk',
      description: 'Convenience pack of 12 bottles of premium white whole milk',
      size: '12oz',
      price: 19.00,
      image: 'https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598113803907-UX3QUMBD6JGO6ZP4O2OB/12oz-whitemilk-box.png',
      available: false,
      stock: 0,
      category: 'Multi-Packs'
    },
    {
      id: '6',
      name: 'Box of 12 - Chocolate Whole Milk',
      description: 'Convenience pack of 12 bottles of premium chocolate whole milk',
      size: '12oz',
      price: 21.00,
      image: 'https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1599349090181-RTAVLTY8PMBVN95X8GKG/12oz-chocolate.png',
      available: true,
      stock: 0,
      category: 'Multi-Packs'
    }
  ])

  // Get all inventory items
  const getAllItems = computed(() => inventory.value)

  // Get item by ID
  const getItemById = (id: string) => {
    return inventory.value.find(item => item.id === id)
  }

  // Update item
  const updateItem = (itemId: string, updates: Partial<InventoryItem>) => {
    const index = inventory.value.findIndex(item => item.id === itemId)
    if (index !== -1) {
      inventory.value[index] = { ...inventory.value[index], ...updates }
    }
  }

  // Update stock for all items
  const updateAllStock = (stockUpdates: { id: string, stock: number }[]) => {
    stockUpdates.forEach(update => {
      const item = inventory.value.find(item => item.id === update.id)
      if (item) {
        item.stock = update.stock
      }
    })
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
    getAllItems,
    getItemById,
    updateItem,
    updateAllStock,
    isNewWeekWindowOpen,
    isAddInventoryWindowOpen
  }
})