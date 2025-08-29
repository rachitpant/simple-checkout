<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useOrderStore } from '~/stores/orderStore'

const orderStore = useOrderStore()

// Filters
const statusFilter = ref<'all' | 'pending' | 'completed' | 'cancelled'>('all')
const dateRangeFilter = ref('all-time')
const searchQuery = ref('')

// Computed filtered orders
const filteredOrders = computed(() => {
  let orders = orderStore.getAllOrders

  // Filter by status
  if (statusFilter.value !== 'all') {
    orders = orders.filter(order => order.status === statusFilter.value)
  }

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    orders = orders.filter(order =>
      order.id.toString().includes(query) ||
      order.name?.toLowerCase().includes(query) ||
      order.email?.toLowerCase().includes(query)
    )
  }

  return orders
})

// Status badge class
const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800'
    case 'completed':
      return 'bg-green-100 text-green-800'
    case 'cancelled':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

// Watch for date range filter changes
watch(dateRangeFilter, (newValue) => {
  orderStore.fetchOrders(newValue)
})

// Load data on mount
onMounted(async () => {
  await orderStore.fetchWeeks()
  await orderStore.fetchOrders(dateRangeFilter.value)
})

definePageMeta({
  layout: 'dashboard'
})
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Orders</h1>
      <div class="mt-3 sm:mt-0">
        <NuxtLink to="/admin" class="btn-secondary">
          Back to Dashboard
        </NuxtLink>
      </div>
    </div>

    <!-- Loading state -->
    <div v-if="orderStore.loading" class="flex justify-center items-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <!-- Error state -->
    <div v-else-if="orderStore.error" class="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
      <div class="flex">
        <div class="ml-3">
          <h3 class="text-sm font-medium text-red-800">Error loading orders</h3>
          <div class="mt-2 text-sm text-red-700">
            {{ orderStore.error }}
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white shadow rounded-lg p-6 mb-6">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label for="statusFilter" class="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            id="statusFilter"
            v-model="statusFilter"
            class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <label for="dateRange" class="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
          <select
            id="dateRange"
            v-model="dateRangeFilter"
            class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
          >
            <option value="all-time">All Time</option>
            <option v-for="week in orderStore.weeks" :key="week.id" :value="week.id">
              Week ending on {{ orderStore.getFormattedDate(week.endDate) }}
            </option>
            <option value="current">Current Week</option>
          </select>
        </div>

        <div>
          <label for="searchOrder" class="block text-sm font-medium text-gray-700 mb-1">Search</label>
          <input
            id="searchOrder"
            type="text"
            v-model="searchQuery"
            placeholder="Search by ID, name, or email"
            class="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
          >
        </div>
      </div>
    </div>

    <!-- Orders Table -->
    <div class="bg-white shadow rounded-lg overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="order in filteredOrders" :key="order.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap">
                <NuxtLink :to="`/admin/orders/${order.id}`" class="text-sm font-medium text-primary hover:text-primary-dark">
                  #{{ order.id }}
                </NuxtLink>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{ order.name }}</div>
                <div class="text-sm text-gray-500">{{ order.email }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ orderStore.getFormattedDate(order.createdAt) }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ order.items.length }} items</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${{ order.orderTotal.toFixed(2) }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="['px-2 inline-flex text-xs leading-5 font-semibold rounded-full', getStatusBadgeClass(order.status)]">
                  {{ order.status.charAt(0).toUpperCase() + order.status.slice(1) }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div class="flex space-x-2">
                  <NuxtLink :to="`/admin/orders/${order.id}`" class="text-primary hover:text-primary-dark">
                    View
                  </NuxtLink>
                </div>
              </td>
            </tr>
            <tr v-if="filteredOrders.length === 0">
              <td colspan="7" class="px-6 py-4 text-center text-sm text-gray-500">
                No orders found
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>