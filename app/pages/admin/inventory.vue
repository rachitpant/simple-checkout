<script setup lang="ts">
import { ref, computed } from 'vue'
import { useInventoryStore } from '~/stores/inventoryStore'
import type { OrderWithItems, Product } from '~~/types';
import { AlertCircle } from 'lucide-vue-next';

const inventoryStore = useInventoryStore()
const orderStore = useOrderStore()

// Fetch inventory using useAsyncData
await useAsyncData(
  'inventory',
  () =>  inventoryStore.fetchInventory(),
  { server: true, lazy: false }
)
await useAsyncData(
  'weeks',
  () => orderStore.fetchWeeks(),
  { server: true, lazy: false }
)

// Get all items
const items = computed(() => inventoryStore.getAllItems)
const nextSaturdayEndDate = computed(() => {
  const now = new Date()
  const daysUntilSaturday = (6 - now.getDay()) % 7 || 7 // 0 = Sunday, 6 = Saturday
  const nextSaturday = new Date(now)
  nextSaturday.setDate(now.getDate() + daysUntilSaturday)
  nextSaturday.setHours(9, 0, 0, 0) // Set to 9:00 AM
  return nextSaturday
})

const canOpenNewWeek = computed(() => {
  if (!orderStore.activeWeek) return true
  const now = new Date()
  const weekEndDate = new Date(orderStore.activeWeek.endDate)
  return now > weekEndDate
})
// if there is no active week , last week is closed.
const lastWeekClosed = computed(() => {
  return !orderStore.activeWeek;
});
const filteredOrders = computed(() => {
  if (!orderSearchQuery.value.trim()) {
    return currentWeekOrders.value
  }

  const query = orderSearchQuery.value.toLowerCase()
  return currentWeekOrders.value.filter(order =>
    order.name.toLowerCase().includes(query) ||
    order.email.toLowerCase().includes(query) ||
    order.id.toString().includes(query)
  )
})

const errorMessage = ref('')

// Modal states
const showEditModal = ref(false)
const showNewWeekModal = ref(false)
const showAddInventoryModal = ref(false)
const showCloseWeekModal = ref(false)
// For query to search orders not picked up when closing week
const orderSearchQuery = ref('')
const selectedItem = ref<Product | null>(null)

// Close week modal
const currentWeekOrders = ref<OrderWithItems[]>([])
const allUsersPickedUp = ref(true)
const unpickedOrderIds = ref<number[]>([])
const refundUnfulfilledOrders = ref(false)
const closingWeek = ref(false)



// Edit item modal
const editedItem = ref<Partial<Product>>({})

const isNewProduct = ref(false)

const openEditModal = (item: Product | null) => {
  if (item) {
    selectedItem.value = item
    editedItem.value = { ...item }
    isNewProduct.value = false
  } else {
    selectedItem.value = null
    editedItem.value = {
      name: '',
      shortName: '',
      size: '',
      price: 0,
      image: undefined,
      available: true,
      hidden: false,
      available_quantity: 0,
      description: ''
    }
    isNewProduct.value = true
  }
  showEditModal.value = true
}

const saveEditedItem = async () => {
  try {
    errorMessage.value = ''

    // Check for all required fields and valid price
    if (!editedItem.value.name ||
      !editedItem.value.size ||
      !editedItem.value.image ||
      typeof editedItem.value.price !== 'number' ||
      editedItem.value.price <= 0 ||
      !Number.isFinite(editedItem.value.price)) {
      errorMessage.value = 'Please fill in all fields, ensure the product has an image, and enter a valid price greater than 0.';
      return;
    }

    if (isNewProduct.value) {
      await inventoryStore.addItem(editedItem.value as Product);
    } else if (selectedItem.value && editedItem.value) {
      await inventoryStore.updateItem(selectedItem.value.id, editedItem.value);
    }
    showEditModal.value = false;
    newImageUploaded.value = false;
  } catch (error: any) {
    errorMessage.value = error.data?.message || error.message || 'An error occurred while saving the item';
  } finally {
    showEditModal.value = false;
    newImageUploaded.value = false;
  }
}

const openCloseWeekModal = async () => {
  try {
    errorMessage.value = ''
    closingWeek.value = false
    // Reset search query
    orderSearchQuery.value = ''

    // Fetch current week orders
    const { data } = await $fetch<{ data: OrderWithItems[] }>('/api/admin/orders', {
      query: { week: 'current' }
    })

    currentWeekOrders.value = data.filter(order => order.status === 'pending')
    allUsersPickedUp.value = true
    unpickedOrderIds.value = []
    refundUnfulfilledOrders.value = false
    showCloseWeekModal.value = true
  } catch (error: any) {
    errorMessage.value = error.message || 'Failed to fetch current week orders'
  }
}

const handleAllUsersPickedUpChange = () => {
  if (allUsersPickedUp.value) {
    unpickedOrderIds.value = []
    refundUnfulfilledOrders.value = false
  }
}

const closeWeek = async () => {
  try {
    errorMessage.value = ''
    closingWeek.value = true

    await $fetch('/api/admin/weeks/close', {
      method: 'POST',
      body: {
        unpickedOrderIds: allUsersPickedUp.value ? [] : unpickedOrderIds.value,
        refundUnfulfilledOrders: refundUnfulfilledOrders.value
      }
    })

    console.log('Closing week with:', {
      allUsersPickedUp: allUsersPickedUp.value,
      unpickedOrderIds: unpickedOrderIds.value,
      refundUnfulfilledOrders: refundUnfulfilledOrders.value
    })

    showCloseWeekModal.value = false
    // Refresh data after closing week
    await orderStore.fetchWeeks()
  } catch (error: any) {
    errorMessage.value = error.message || 'Failed to close week'
  } finally {
    closingWeek.value = false
  }
}

const closeEditModal = async () => {
  errorMessage.value = ''
  if (newImageUploaded.value && !confirm('Are you sure you want to discard changes?')) {
    return
  }

  if (newImageUploaded.value) {
    try {
      await $fetch('/api/images/delete', {
        method: 'DELETE',
        body: { url: editedItem.value.image }
      })
    } catch (error) {
      console.error('Error deleting image:', error)
    }
  }

  showEditModal.value = false
  newImageUploaded.value = false
}


// Handle file selection
const upload = useUpload('/api/images/upload', { method: 'PUT' })
const newImageUploaded = ref(false)

const handleImageChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files && input.files.length > 0) {
    try {
      const uploadedFiles = await upload(input)
      if (uploadedFiles && uploadedFiles.length > 0) {
        const uploadedFile = uploadedFiles[0]
        editedItem.value.image = '/images/' + uploadedFile?.pathname
        newImageUploaded.value = true
      }
    } catch (error) {
      console.error('Error uploading file:', error)
    }
  }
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

const saveNewWeek = async () => {
  try {
    errorMessage.value = ''

    const startDate = new Date()
    const endDate = nextSaturdayEndDate.value

    // Create or activate the week and update inventory
    await $fetch('/api/admin/weeks/open', {
      method: 'POST',
      body: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        products: newWeekStock.value.filter(item => item.available_quantity > 0)
      }
    })

    showNewWeekModal.value = false

    // Refresh data after opening new week
    await Promise.all([
      inventoryStore.fetchInventory(),
      orderStore.fetchWeeks()
    ])
  } catch (error: any) {
    errorMessage.value = error.message || 'Failed to open new week'
  }
}

// Add inventory modal
const additionalStock = ref<{ id: number, available_quantity: number }[]>([])

const openAddInventoryModal = () => {
  errorMessage.value = ''
  additionalStock.value = items.value.map(item => ({
    id: item.id,
    available_quantity: 0
  }))
  showAddInventoryModal.value = true
}

const saveAdditionalStock = () => {
  try {
    errorMessage.value = ''
    const updates = additionalStock.value.map(update => ({
      id: update.id,
      available_quantity: update.available_quantity + (items.value.find(item => item.id === update.id)?.available_quantity || 0)
    }))
    inventoryStore.updateAllStock(updates)
  }
  catch (error: any) {
    errorMessage.value = error.data?.message || error.message || 'An error occurred while adding additional stock';
  }
  finally {
    showAddInventoryModal.value = false
  }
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
          v-if="canOpenNewWeek && !lastWeekClosed"
          @click="openCloseWeekModal"
          class="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
        >
          Close Previous Week
        </button>
        <button
          v-if="canOpenNewWeek"
          :disabled="!lastWeekClosed"
          title="Please close the previous week."
          @click="openNewWeekModal"
          class="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          Open New Week
        </button>
        <button
          v-if="!canOpenNewWeek"
          @click="openAddInventoryModal"
          class="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors"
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
            <span v-else class="bg-success-light text-success-dark text-xs font-medium px-2.5 py-0.5 rounded">In Stock</span>
          </div>
          <div
            v-if="item.hidden"
            class="h-48 w-full flex items-center justify-center bg-gray-50 rounded-md overflow-hidden"
          >
            Hidden. Won't be visible on website.
         </div>
          <div v-else class="h-48 w-full flex items-center justify-center bg-gray-50 rounded-md overflow-hidden">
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
            <span v-if="item.available && item.available_quantity > 0" class="text-success">
              {{ item.available_quantity }} available
            </span>
          </div>
        </div>
      </div>
    </div>
    <div class="mt-5 space-x-4 flex justify-end">
      <!-- ... existing buttons ... -->
      <button
        @click="openEditModal(null)"
        class="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors"
      >
        Add Another Product
      </button>
    </div>

    <!-- Close Week Modal -->
    <div v-if="showCloseWeekModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity" aria-hidden="true">
          <div class="absolute inset-0 bg-gray-500/75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true"></span>&#8203;

        <div class="relative z-10 inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6">
          <div class="space-y-4">
            <h3 class="text-lg font-medium leading-6 text-gray-900 mb-4">
              Close Previous Week
              <span v-if="orderStore.activeWeek" class="text-sm font-normal text-gray-600">
                - ended on {{ new Date(orderStore.activeWeek.endDate).toLocaleDateString() }} at {{ new Date(orderStore.activeWeek.endDate).toLocaleTimeString() }}
              </span>
            </h3>

            <div v-if="errorMessage" class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg flex items-start">
              <AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
              <p>{{ errorMessage }}</p>
            </div>

            <div class="bg-secondary/10 border-l-4 border-secondary p-4 mb-4">
              <p class="text-sm text-secondary-dark">
                Please review the orders from this week and mark any that were not picked up by customers.
              </p>
            </div>

            <!-- All users picked up checkbox -->
            <div class="flex items-center mb-4">
              <input
                type="checkbox"
                v-model="allUsersPickedUp"
                @change="handleAllUsersPickedUpChange"
                class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              >
              <label class="ml-2 text-sm font-medium text-gray-700">All users picked up their milk</label>
            </div>

            <!-- Orders list (only shown when not all users picked up) -->
            <div v-if="!allUsersPickedUp" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Search orders:
                </label>
                <input
                  type="text"
                  v-model="orderSearchQuery"
                  placeholder="Search by order ID, name, or email..."
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                >
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Select orders that were NOT picked up:
                </label>
                <div class="max-h-60 overflow-y-auto border border-gray-300 rounded-md p-3 space-y-2">
                  <div v-if="currentWeekOrders.length === 0" class="text-gray-500 text-sm">
                    No orders found for current week
                  </div>
                  <div v-else v-for="order in filteredOrders" :key="order.id" class="flex items-center">
                    <input
                      type="checkbox"
                      :value="order.id"
                      v-model="unpickedOrderIds"
                      class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                    >
                    <label class="ml-2 text-sm text-gray-700 flex-1">
                      <span class="font-medium">Order #{{ order.id }}</span> -
                      {{ order.name }} ({{ order.email }}) -
                      ${{ order.orderTotal.toFixed(2) }} -
                      {{ order.items.length }} item(s)
                    </label>
                  </div>
                </div>
              </div>

              <!-- Refund checkbox (only shown when there are unpicked orders selected) -->
              <div v-if="unpickedOrderIds.length > 0" class="flex items-center">
                <input
                  type="checkbox"
                  v-model="refundUnfulfilledOrders"
                  class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                >
                <label class="ml-2 text-sm font-medium text-gray-700">Refund unfulfilled orders</label>
              </div>

              <div v-if="unpickedOrderIds.length > 0" class="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                <p class="text-sm text-yellow-700">
                  {{ unpickedOrderIds.length }} order(s) selected as not picked up.
                  {{ refundUnfulfilledOrders ? 'These orders will be refunded.' : 'No refunds will be processed.' }}
                </p>
              </div>
            </div>
          </div>

          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              @click="closeWeek"
              :disabled="closingWeek"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:col-start-2 sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ closingWeek ? 'Closing Week...' : 'Close Week' }}
            </button>
            <button
              @click="showCloseWeekModal = false"
              :disabled="closingWeek"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:col-start-1 sm:text-sm disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
    <!-- Edit Item Modal -->
    <div v-if="showEditModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity" aria-hidden="true">
          <div class="absolute inset-0 bg-gray-500/75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true"></span>&#8203;

        <div class="relative z-10 inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div class="space-y-4">
            <h3 class="text-lg font-medium leading-6 text-gray-900">
              {{ isNewProduct ? 'Add Product' : 'Edit Item' }}
            </h3>

            <div v-if="errorMessage" class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg flex items-start">
              <AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
              <p>{{ errorMessage }}</p>
            </div>

            <div>
              <label class="label">Name</label>
              <input type="text" v-model="editedItem.name" class="input">
            </div>

            <div>
              <label class="label">Short Name</label>
              <input type="text" v-model="editedItem.shortName" class="input">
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
              <label class="label">Product Image</label>
              <div class="mt-2 flex items-center justify-center" v-if="editedItem.image">
                <div class="relative w-40 h-40 bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    :src="editedItem.image"
                    :alt="editedItem.name"
                    class="w-full h-full object-contain p-2"
                  >
                </div>
              </div>
              <div class="mt-2 flex justify-center">
                <input
                  type="file"
                  accept="image/*"
                  @change="handleImageChange"
                  class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-secondary-light file:text-white hover:file:bg-primary-light/90"
                >
              </div>
            </div>

            <div class="flex items-center">
              <input
                type="checkbox"
                v-model="editedItem.available"
                class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              >
              <label class="ml-2 text-sm text-gray-700">Available for Sale</label>
            </div>
            <div class="flex items-center">
              <input
                type="checkbox"
                v-model="editedItem.hidden"
                class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              >
              <label class="ml-2 text-sm text-gray-700">Hidden from customers</label>
            </div>
            <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
              <p class="text-sm text-yellow-700">
                Items marked as "Hidden from customers" will not be visible on the website. Keep seasonal products hidden when not selling.
              </p>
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
              @click="closeEditModal"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- New Week Modal -->
    <div v-if="showNewWeekModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity" aria-hidden="true">
          <div class="absolute inset-0 bg-gray-500/75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true"></span>&#8203;

        <div class="relative z-10 inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div>
            <h3 class="text-lg font-medium leading-6 text-gray-900 mb-4">
              Open New Week - ending {{ nextSaturdayEndDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) }}
            </h3>

<!--            <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">-->
<!--              <p class="text-sm text-yellow-700">-->
<!--                Note: Available milk will be first reserved for subscription customers.-->
<!--                Remaining milk will be available for online sales.-->
<!--              </p>-->
<!--            </div>-->
            <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
              <p class="text-sm text-yellow-700">
                If you add non-zero quantity to any product , it will be automatically marked "available" for the new week.
              </p>
            </div>


            <div class="space-y-4">
              <div v-for="item in items.filter(item => !item.hidden)" :key="item.id" class="flex items-center space-x-4">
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
        <div class="fixed inset-0 transition-opacity" aria-hidden="true">
          <div class="absolute inset-0 bg-gray-500/75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true"></span>&#8203;

        <div class="relative z-10 inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div>
            <h3 class="text-lg font-medium leading-6 text-gray-900 mb-4">Add to Inventory</h3>

            <div  class="mb-6 bg-secondary/10 p-4 rounded-lg flex items-start">
              <AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
              <p>Use this to add more items to current week inventory. The current stock will be automatically updated by the number of quantity you add.</p>
            </div>
            <div v-if="errorMessage" class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg flex items-start">
              <AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
              <p>{{ errorMessage }}</p>
            </div>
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