<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useOrderStore } from '~/stores/orderStore'
import { useCustomerStore } from '~/stores/customerStore'

const route = useRoute()
const orderId = parseInt(route.params.id as string)

const orderStore = useOrderStore()
const inventoryStore = useInventoryStore()
const customerStore = useCustomerStore()
customerStore.fetchCustomers()

// Get order
const order = computed(() => orderStore.getOrderById(orderId))

// Get customer
const customer = computed(() => {
  if (!order.value || !order.value.userId) return null
  return customerStore.getCustomerById(order.value.userId)
})

// Modal states
const isConfirmModalOpen = ref(false)
const actionType = ref<'fulfill' | 'cancel' | 'refund' | null>(null)

// Open confirm modal
const openConfirmModal = (action: 'fulfill' | 'cancel' | 'refund') => {
  actionType.value = action
  isConfirmModalOpen.value = true
}

// Close confirm modal
const closeConfirmModal = () => {
  isConfirmModalOpen.value = false
  actionType.value = null
}

// Process action
const processAction = () => {
  if (!order.value || !actionType.value) return

  let newStatus: 'pending' | 'fulfilled' | 'cancelled' | 'refunded'

  switch (actionType.value) {
    case 'fulfill':
      newStatus = 'fulfilled'
      break
    case 'cancel':
      newStatus = 'cancelled'
      break
    case 'refund':
      newStatus = 'refunded'
      break
    default:
      return
  }

  orderStore.updateOrderStatus(order.value.id, newStatus)
  closeConfirmModal()
}

// Get action text
const getActionText = computed(() => {
  if (!actionType.value) return ''

  switch (actionType.value) {
    case 'fulfill':
      return 'fulfill this order'
    case 'cancel':
      return 'cancel this order'
    case 'refund':
      return 'issue a refund for this order'
    default:
      return ''
  }
})

// Check if action is available
const canFulfill = computed(() => order.value?.status === 'pending')
const canCancel = computed(() => order.value?.status === 'pending')
const canRefund = computed(() => order.value?.status === 'fulfilled')

// Get status badge class
const getStatusBadgeClass = computed(() => {
  if (!order.value) return ''

  switch (order.value.status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800'
    case 'fulfilled':
      return 'bg-green-100 text-green-800'
    case 'cancelled':
      return 'bg-red-100 text-red-800'
    case 'refunded':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
})

// Load data on mount
onMounted(async () => {
  // If order is not in store, fetch all orders
  if (!order.value) {
    await orderStore.fetchOrders()
  }
})

definePageMeta({
  layout: 'dashboard'
})
</script>

<template>
  <div v-if="order">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <div>
        <div class="flex items-center mb-1">
          <h1 class="text-2xl font-bold text-gray-900 mr-3">Order #{{ order.id }}</h1>
          <span :class="['px-2 inline-flex text-xs leading-5 font-semibold rounded-full', getStatusBadgeClass]">
            {{ order.status.charAt(0).toUpperCase() + order.status.slice(1) }}
          </span>
        </div>
        <p class="text-gray-500">{{ orderStore.getFormattedDate(order.createdAt) }}</p>
      </div>

      <div class="mt-4 sm:mt-0 flex flex-wrap gap-2">
        <button
          v-if="canFulfill"
          @click="openConfirmModal('fulfill')"
          class="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
        >
          Fulfill Order
        </button>
        <button
          v-if="canCancel"
          @click="openConfirmModal('cancel')"
          class="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
        >
          Cancel Order
        </button>
        <button
          v-if="canRefund"
          @click="openConfirmModal('refund')"
          class="bg-yellow-600 text-white px-4 py-2 rounded-md hover:bg-yellow-700 transition-colors"
        >
          Issue Refund
        </button>
        <NuxtLink to="/admin/orders" class="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors">
          Back to Orders
        </NuxtLink>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      <!-- Order Summary -->
      <div class="bg-white shadow rounded-lg p-6 md:col-span-2">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
            </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="item in order.items" :key="item.id" class="hover:bg-gray-50">
              <td class="px-4 py-4">
                <div class="flex items-center">
                  <div class="h-10 w-10 flex-shrink-0 mr-3">
                    <img :src="item.image" :alt="inventoryStore.getItemById(item.id)?.name" class="h-10 w-10 object-contain">
                  </div>
                  <div>
                    <div class="text-sm font-medium text-gray-900">{{ inventoryStore.getItemById(item.id)?.name }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${{ item.price.toFixed(2) }}</div>
              </td>
              <td class="px-4 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ item.quantity }}</div>
              </td>
              <td class="px-4 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${{ (item.price * item.quantity).toFixed(2) }}</div>
              </td>
            </tr>
            </tbody>
            <tfoot>

            <template v-if="order.couponDiscountAmount && order.couponDiscountAmount > 0">
            <tr>
              <td colspan="3" class="px-4 py-3 text-right font-medium text-gray-900">Total without discount:</td>
              <td class="px-4 py-3 font-medium text-gray-900">${{ order.originalAmount }}</td>
            </tr>
            <tr>
              <td colspan="3" class="px-4 py-3 text-right font-medium text-gray-900">Discount applied:</td>
              <td class="px-4 py-3 font-medium text-gray-900">${{ order.couponDiscountAmount }}<br>
                ${{ order.couponCode }}
              </td>
            </tr>
            </template>
            <tr>
              <td colspan="3" class="px-4 py-3 text-right font-medium text-gray-900">Total:</td>
              <td class="px-4 py-3 font-medium text-gray-900">${{ order.orderTotal }}</td>
            </tr>
            </tfoot>
          </table>
        </div>

      </div>

      <!-- Customer Information -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Customer Information</h2>
        <div >
          <p class="text-sm text-gray-600 mb-2">
            <span class="font-medium text-gray-900">Name:</span> {{ customer?.name || order.name }}
          </p>
          <p class="text-sm text-gray-600 mb-2">
            <span class="font-medium text-gray-900">Email:</span> {{ customer?.email || order.email }}
          </p>
          <p class="text-sm text-gray-600 mb-2">
            <span class="font-medium text-gray-900">Phone:</span> {{ customer?.phone || order.phoneNumber || 'N/A' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <div v-if="isConfirmModalOpen" class="fixed z-10 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>
        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                <h3 class="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                  Confirm Action
                </h3>
                <div class="mt-2">
                  <p class="text-sm text-gray-500">
                    Are you sure you want to {{ getActionText }}?
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button @click="processAction" type="button" class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm">
              Confirm
            </button>
            <button @click="closeConfirmModal" type="button" class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div v-else class="text-center py-12">
    <p class="text-xl text-gray-600">Order not found.</p>
    <NuxtLink to="/admin/orders" class="mt-4 inline-block bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
      Back to Orders
    </NuxtLink>
  </div>
</template>