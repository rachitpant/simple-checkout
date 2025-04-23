<script setup lang="ts">
import { ref, computed } from 'vue'
import { useInventoryStore } from '~/stores/inventoryStore'
import type { Product } from '~~/types'

const inventoryStore = useInventoryStore()

// Fetch inventory using useAsyncData
const { data: inventoryData } = await useAsyncData(
  'inventory',
  () => inventoryStore.fetchInventory(),
  { server: true, lazy: false }
)

// Get all items
const items = computed(() => inventoryStore.getAllItems)

// Modal states
const showEditModal = ref(false)
const showNewWeekModal = ref(false)
const showAddInventoryModal = ref(false)
const selectedItem = ref<Product | null>(null)

// Edit item modal
const editedItem = ref<Partial<Product>>({})

const openEditModal = (item: Product) => {
  selectedItem.value = item
  editedItem.value = { ...item }
  showEditModal.value = true
}

const saveEditedItem = () => {
  if (selectedItem.value && editedItem.value) {
    inventoryStore.updateItem(selectedItem.value.id, editedItem.value)
  }
  showEditModal.value = false
}

// New week modal
const newWeekStock = ref<{ id: number, available_quantity: number }[]>([])

const openNewWeekModal = () => {
  newWeekStock.value = items.value.map(item => ({
    id: item.id,
    available_quantity: 0
  }))
  showNewWeekModal.value = true
}

const saveNewWeek = () => {
  inventoryStore.updateAllStock(newWeekStock.value)
  showNewWeekModal.value = false
}

// Add inventory modal
const additionalStock = ref<{ id: number, available_quantity: number }[]>([])

const openAddInventoryModal = () => {
  additionalStock.value = items.value.map(item => ({
    id: item.id,
    available_quantity: 0
  }))
  showAddInventoryModal.value = true
}

const saveAdditionalStock = () => {
  const updates = additionalStock.value.map(update => ({
    id: update.id,
    available_quantity: update.available_quantity + (items.value.find(item => item.id === update.id)?.available_quantity || 0)
  }))
  inventoryStore.updateAllStock(updates)
  showAddInventoryModal.value = false
}

definePageMeta({
  layout: 'dashboard'
})
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Inventory</h1>
      <div class="mt-3 sm:mt-0 space-x-4">
        <button
          @click="openNewWeekModal"
          class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Open New Week
        </button>
        <button
          @click="openAddInventoryModal"
          class="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
        >
          Add to Inventory
        </button>
        <NuxtLink to="/admin" class="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors">
          Back to Dashboard
        </NuxtLink>
      </div>
    </div>

    <!-- Inventory Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="item in items" :key="item.id"
           class="bg-white p-6 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg cursor-pointer"
           :class="{'opacity-70': !item.available}"
           @click="openEditModal(item)"
      >
        <div class="relative mb-4">
          <div class="absolute top-0 right-0 p-2 z-10">
            <span v-if="!item.available" class="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded">Not Available</span>
            <span v-else-if="item.available_quantity === 0" class="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded">Out of Stock</span>
            <span v-else class="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded">In Stock</span>
          </div>

          <div class="h-48 w-full flex items-center justify-center bg-gray-50 rounded-md overflow-hidden">
            <img
              :src="item.image"
              :alt="item.name"
              class="max-h-full max-w-full object-contain p-4 transition-transform duration-300 hover:scale-105"
            >
          </div>
        </div>

        <div>
          <h3 class="text-lg font-medium text-gray-900">{{ item.name }}</h3>
          <p class="text-sm text-gray-500 mb-1">{{ item.size }}</p>
          <p class="text-sm text-gray-600 mb-3">{{ item.description }}</p>
          <div class="flex justify-between items-center">
            <span class="text-lg font-bold text-gray-900">${{ item.price.toFixed(2) }}</span>
            <span v-if="item.available && item.available_quantity > 0" class="text-green-600">
              {{ item.available_quantity }} available
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Item Modal -->
    <div v-if="showEditModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity">
          <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen"></span>&#8203;

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div class="space-y-4">
            <h3 class="text-lg font-medium leading-6 text-gray-900">Edit Item</h3>

            <div>
              <label class="label">Name</label>
              <input type="text" v-model="editedItem.name" class="input">
            </div>

            <div>
              <label class="label">Size</label>
              <input type="text" v-model="editedItem.size" class="input">
            </div>

            <div>
              <label class="label">Price</label>
              <input type="number" v-model="editedItem.price" step="0.01" class="input">
            </div>

            <div>
              <label class="label">Image URL</label>
              <input type="text" v-model="editedItem.image" class="input">
            </div>

            <div class="flex items-center">
              <input
                type="checkbox"
                v-model="editedItem.available"
                class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              >
              <label class="ml-2 text-sm text-gray-700">Available for Sale</label>
            </div>
          </div>

          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              @click="saveEditedItem"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:col-start-2 sm:text-sm"
            >
              Save Changes
            </button>
            <button
              @click="showEditModal = false"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- New Week Modal -->
    <div v-if="showNewWeekModal">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity">
          <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen"></span>&#8203;

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div>
            <h3 class="text-lg font-medium leading-6 text-gray-900 mb-4">Open New Week</h3>

            <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
              <p class="text-sm text-yellow-700">
                Note: Available milk will be first reserved for subscription customers.
                Remaining milk will be available for online sales.
              </p>
            </div>

            <div class="space-y-4">
              <div v-for="item in items" :key="item.id" class="flex items-center space-x-4">
                <img :src="item.image" :alt="item.name" class="h-10 w-10 object-contain">
                <div class="flex-1">
                  <p class="text-sm font-medium text-gray-900">{{ item.name }} ({{ item.size }})</p>
                </div>
                <input
                  type="number"
                  v-model="newWeekStock.find(s => s.id === item.id)!.available_quantity"
                  class="w-24 input"
                  min="0"
                >
              </div>
            </div>
          </div>

          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              @click="saveNewWeek"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:col-start-2 sm:text-sm"
            >
              Open New Week
            </button>
            <button
              @click="showNewWeekModal = false"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Inventory Modal -->
    <div v-if="showAddInventoryModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity">
          <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen"></span>&#8203;

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div>
            <h3 class="text-lg font-medium leading-6 text-gray-900 mb-4">Add to Inventory</h3>

            <div class="space-y-4">
              <div v-for="item in items" :key="item.id" class="flex items-center space-x-4">
                <img :src="item.image" :alt="item.name" class="h-10 w-10 object-contain">
                <div class="flex-1">
                  <p class="text-sm font-medium text-gray-900">{{ item.name }} ({{ item.size }})</p>
                  <p class="text-xs text-gray-500">Current stock: {{ item.available_quantity }}</p>
                </div>
                <input
                  type="number"
                  v-model="additionalStock.find(s => s.id === item.id)!.available_quantity"
                  class="w-24 input"
                  min="0"
                  placeholder="Add"
                >
              </div>
            </div>
          </div>

          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              @click="saveAdditionalStock"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:col-start-2 sm:text-sm"
            >
              Add Stock
            </button>
            <button
              @click="showAddInventoryModal = false"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>