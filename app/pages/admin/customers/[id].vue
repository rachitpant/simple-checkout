<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { format, parseISO } from 'date-fns'
import { useCustomerStore } from '~/stores/customerStore'
import type { OrderWithItems } from '~~/types'

const route = useRoute()
const router = useRouter()
const customerStore = useCustomerStore()
customerStore.fetchCustomers()

const customerId = route.params.id as string
const notes = ref('')
const savingNotes = ref(false)
const notesSaved = ref(false)
const customerOrders = ref<OrderWithItems[]>([])

// Get customer
const customer = computed(() => {
  const customerData = customerStore.getCustomerById(customerId)
  if (!customerData) {
    router.push('/admin/customers')
  }
  if (customerData && !notes.value && customerData.adminNotes) {
    notes.value = customerData.adminNotes
  }
  return customerData
})

async function saveNotes() {
  savingNotes.value = true
  notesSaved.value = false
  try {
    await $fetch(`/api/admin/customers/${customerId}`, {
      method: 'PUT',
      body: { adminNotes: notes.value }
    })
    notesSaved.value = true
    setTimeout(() => { notesSaved.value = false }, 2000)
  }
  catch (err) {
    console.error('Failed to save notes:', err)
  }
  finally {
    savingNotes.value = false
  }
}

// Format date
const formatDate = (dateString: string) => {
  if (!dateString) return ''
  return format(parseISO(dateString), 'MMM d, yyyy')
}

function formatOrderDate(timestamp: number | Date): string {
  try {
    const date = typeof timestamp === 'number' ? new Date(timestamp * 1000) : timestamp
    return format(date, 'MMM dd')
  }
  catch { return '' }
}

// Go back
const goBack = () => {
  router.back()
}

// Fetch this customer's orders directly (not from shared store)
onMounted(async () => {
  try {
    const { data } = await $fetch<{ data: OrderWithItems[] }>('/api/admin/orders', {
      query: { userId: customerId, limit: 100 }
    })
    customerOrders.value = data
  }
  catch (err) {
    console.error('Failed to fetch customer orders:', err)
  }
})

async function markViewed(orderId: number) {
  const order = customerOrders.value.find(o => o.id === orderId)
  if (order && !(order as any).viewed) {
    (order as any).viewed = true
    try {
      await $fetch(`/api/admin/orders/${orderId}/viewed`, { method: 'POST' })
    }
    catch {
      // Silently fail
    }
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
        <h1 class="text-2xl font-bold text-gray-900 mb-1">
          {{ customer.name }}
        </h1>
        <p class="text-gray-500">
          Customer since {{ formatDate(customer.joinDate) }}
        </p>
      </div>

      <div class="mt-4 sm:mt-0">
        <button
          class="btn-secondary"
          @click="goBack"
        >
          Back
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      <!-- Customer Information -->
      <div class="card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Customer Information
        </h2>
        <div class="space-y-4">
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">
              Name
            </p>
            <p class="text-sm font-medium text-gray-900">
              {{ customer.name }}
            </p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">
              Email
            </p>
            <p class="text-sm font-medium text-gray-900">
              {{ customer.email }}
            </p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">
              Phone
            </p>
            <p class="text-sm font-medium text-gray-900">
              {{ customer.phone || '-' }}
            </p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">
              Notes
            </p>
            <textarea
              v-model="notes"
              rows="3"
              placeholder="Add notes about this customer..."
              class="input text-sm"
            />
            <div class="flex items-center gap-2 mt-2">
              <button
                :disabled="savingNotes"
                class="px-3 py-1.5 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-dark disabled:opacity-50"
                @click="saveNotes"
              >
                {{ savingNotes ? 'Saving...' : 'Save Notes' }}
              </button>
              <span
                v-if="notesSaved"
                class="text-xs text-green-600"
              >Saved</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Order Statistics -->
      <div class="card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Order Statistics
        </h2>
        <div class="space-y-4">
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">
              Total Orders
            </p>
            <p class="text-xl font-bold text-gray-900">
              {{ customer.orderCount }}
            </p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">
              Total Spent
            </p>
            <p class="text-xl font-bold text-gray-900">
              ${{ customer.totalSpent.toFixed(2) }}
            </p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">
              Last Order
            </p>
            <p class="text-sm font-medium text-gray-900">
              {{ customer.lastOrderDate ? formatDate(customer.lastOrderDate) : 'No orders yet' }}
            </p>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">
              Average Order Value
            </p>
            <p class="text-sm font-medium text-gray-900">
              ${{ customer.orderCount > 0 ? (customer.totalSpent / customer.orderCount).toFixed(2) : '0.00' }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Orders -->
    <div class="card">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">
        Recent Orders
      </h2>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Order ID
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="order in customerOrders"
              :key="order.id"
              :class="!(order as any).viewed ? 'bg-secondary-superlight' : ''"
            >
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                #{{ order.displayOrderId || order.id }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatOrderDate(order.createdAt) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                ${{ order.orderTotal.toFixed(2) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  v-if="!(order as any).viewed"
                  class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-secondary text-white"
                >
                  New
                </span>
                <span
                  v-else
                  :class="`badge ${order.status === 'completed' ? 'badge-success' : 'badge-warning'}`"
                >
                  {{ order.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <NuxtLink
                  :to="`/admin/orders/${order.id}`"
                  class="text-primary hover:text-primary-dark"
                  @click="markViewed(order.id)"
                >
                  View
                </NuxtLink>
              </td>
            </tr>
            <tr v-if="customerOrders.length === 0">
              <td
                colspan="5"
                class="px-6 py-4 text-center text-sm text-gray-500"
              >
                No orders found
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
