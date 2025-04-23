<script setup lang="ts">
import { computed } from 'vue'
import { useCustomerStore } from '~/stores/customerStore'
import { useOrderStore } from '~/stores/orderStore'
import { useRouter } from 'vue-router'
import { format, parseISO } from 'date-fns'

const route = useRoute()
const router = useRouter()
const customerStore = useCustomerStore()
const orderStore = useOrderStore()

const customerId = route.params.id as string

// Get customer
const customer = computed(() => {
  const customerData = customerStore.getCustomerById(customerId)
  if (!customerData) {
    router.push('/admin/customers')
  }
  return customerData
})

// Get customer's orders
const customerOrders = computed(() => {
  if (!customer.value) return []
  return orderStore.getAllOrders.filter(order => order.customerId === customer.value?.id)
})

// Format date
const formatDate = (dateString: string) => {
  if (!dateString) return ''
  return format(parseISO(dateString), 'MMM d, yyyy')
}

// Go back
const goBack = () => {
  router.back()
}

// Get subscription status badge class
const getStatusBadgeClass = computed(() => {
  if (!customer.value?.subscription) return ''

  switch (customer.value.subscription.status) {
    case 'active':
      return 'badge badge-success'
    case 'paused':
      return 'badge badge-warning'
    case 'suspended-low-balance':
    case 'suspended-missed-pickups':
      return 'badge badge-danger'
    default:
      return 'badge'
  }
})

// Format subscription status
const formatStatus = (status: string) => {
  switch (status) {
    case 'suspended-low-balance':
      return 'Suspended - Low Balance'
    case 'suspended-missed-pickups':
      return 'Suspended - Missed Pickups'
    default:
      return status.charAt(0).toUpperCase() + status.slice(1)
  }
}
definePageMeta({
  layout: 'dashboard'
})
</script>

<template>
  <div v-if="customer">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 mb-1">{{ customer.name }}</h1>
        <p class="text-gray-500">Customer since {{ formatDate(customer.joinDate) }}</p>
      </div>

      <div class="mt-4 sm:mt-0">
        <button @click="goBack" class="btn-secondary">
          Back
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <!-- Customer Information -->
      <div class="card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Customer Information</h2>
        <div class="space-y-4">
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Name</p>
            <p class="text-sm font-medium text-gray-900">{{ customer.name }}</p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Email</p>
            <p class="text-sm font-medium text-gray-900">{{ customer.email }}</p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Phone</p>
            <p class="text-sm font-medium text-gray-900">{{ customer.phone }}</p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Address</p>
            <p class="text-sm font-medium text-gray-900">{{ customer.address }}</p>
          </div>
        </div>
      </div>

      <!-- Order Statistics -->
      <div class="card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Order Statistics</h2>
        <div class="space-y-4">
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Total Orders</p>
            <p class="text-xl font-bold text-gray-900">{{ customer.orderCount }}</p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Total Spent</p>
            <p class="text-xl font-bold text-gray-900">${{ customer.totalSpent.toFixed(2) }}</p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Last Order</p>
            <p class="text-sm font-medium text-gray-900">
              {{ customer.lastOrderDate ? formatDate(customer.lastOrderDate) : 'No orders yet' }}
            </p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Average Order Value</p>
            <p class="text-sm font-medium text-gray-900">
              ${{ customer.orderCount > 0 ? (customer.totalSpent / customer.orderCount).toFixed(2) : '0.00' }}
            </p>
          </div>
        </div>
      </div>

      <!-- Subscription Information or Notes -->
      <div class="card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          {{ customer.isSubscriber ? 'Subscription Information' : 'Notes' }}
        </h2>
        <div v-if="customer.isSubscriber && customer.subscription" class="space-y-4">
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Status</p>
            <span :class="getStatusBadgeClass">
              {{ formatStatus(customer.subscription.status) }}
            </span>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Weekly Bottles</p>
            <p class="text-sm font-medium text-gray-900">
              {{ customer.subscription.weeklyBottles }} x 1/2 Gallon White Milk
            </p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Balance</p>
            <p class="text-sm font-medium text-gray-900">
              ${{ customer.subscription.balance.toFixed(2) }}
            </p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Next Pickup</p>
            <p class="text-sm font-medium text-gray-900">
              {{ customer.subscription.nextPickupDate ? formatDate(customer.subscription.nextPickupDate) : 'Not scheduled' }}
            </p>
          </div>
        </div>
        <div v-else-if="!customer.isSubscriber" class="space-y-4">
          <p class="text-sm text-gray-500">No subscription information available.</p>
          <!-- Add a notes section or any other relevant information for non-subscribers -->
        </div>
      </div>
    </div>

    <!-- Recent Orders -->
    <div class="card">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h2>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="order in customerOrders" :key="order.id">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ order.id }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(order.date) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${{ order.total.toFixed(2) }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="`badge ${order.status === 'completed' ? 'badge-success' : 'badge-warning'}`">
                  {{ order.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <NuxtLink :to="`/admin/orders/${order.id}`" class="text-primary hover:text-primary-dark">View</NuxtLink>
              </td>
            </tr>
            <tr v-if="customerOrders.length === 0">
              <td colspan="5" class="px-6 py-4 text-center text-sm text-gray-500">No orders found</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>