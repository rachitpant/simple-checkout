<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { format, parseISO } from 'date-fns'
import { useRouter } from 'vue-router'
import { useCustomerStore } from '~/stores/customerStore'

const route = useRoute()
const router = useRouter()
const customerStore = useCustomerStore()

// Initialize filters from URL query params
const sortBy = ref(route.query.sort as string || 'name')
const searchQuery = ref(route.query.search as string || '')
const currentPage = ref(parseInt(route.query.page as string) || 1)
let searchDebounce: ReturnType<typeof setTimeout> | null = null

// Format date
const formatDate = (dateString: string) => {
  if (!dateString) return ''
  return format(parseISO(dateString), 'MMM d, yyyy')
}

// Go back
const goBack = () => {
  router.back()
}

// Customers come pre-filtered from server; sort client-side since page is small
const filteredCustomers = computed(() => {
  return [...customerStore.getAllCustomers].sort((a, b) => {
    switch (sortBy.value) {
      case 'name':
        return a.name.localeCompare(b.name)
      case 'orderCount':
        return b.orderCount - a.orderCount
      case 'totalSpent':
        return b.totalSpent - a.totalSpent
      case 'joinDate':
        return new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime()
      default:
        return a.name.localeCompare(b.name)
    }
  })
})

function updateUrl() {
  const query: Record<string, string> = {}
  if (searchQuery.value) query.search = searchQuery.value
  if (sortBy.value !== 'name') query.sort = sortBy.value
  if (currentPage.value > 1) query.page = String(currentPage.value)
  router.replace({ query })
}

async function fetchWithFilters(page = 1) {
  currentPage.value = page
  updateUrl()
  await customerStore.fetchCustomers({
    search: searchQuery.value,
    page,
    limit: 50
  })
}

// Watch filters
watch(searchQuery, () => {
  if (searchDebounce) clearTimeout(searchDebounce)
  searchDebounce = setTimeout(() => fetchWithFilters(), 300)
})
watch(sortBy, () => updateUrl())

onMounted(() => fetchWithFilters(currentPage.value))

definePageMeta({
  layout: 'dashboard'
})
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">
        Customers
      </h1>
      <div class="mt-3 sm:mt-0">
        <button
          class="btn-secondary"
          @click="goBack"
        >
          Back
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="card mb-6">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            for="sortBy"
            class="label"
          >Sort By</label>
          <select
            id="sortBy"
            v-model="sortBy"
            class="select h-11"
          >
            <option value="name">
              Name (A-Z)
            </option>
            <option value="orderCount">
              Total Orders
            </option>
            <option value="totalSpent">
              Total Spent
            </option>
            <option value="joinDate">
              Join Date
            </option>
          </select>
        </div>

        <div>
          <label
            for="searchCustomer"
            class="label"
          >Search</label>
          <input
            id="searchCustomer"
            v-model="searchQuery"
            type="text"
            placeholder="Search by name, email, or phone"
            class="input"
          >
        </div>
      </div>
    </div>

    <!-- Customers Table -->
    <div class="card">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contact
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Join Date
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Orders
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total Spent
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="customer in filteredCustomers"
              :key="customer.id"
              class="hover:bg-gray-50"
            >
              <td class="px-4 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">
                  {{ customer.name }}
                </div>
                <div
                  v-if="customer.isGuest"
                  class="mt-1"
                >
                  <span class="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">Guest</span>
                </div>
              </td>
              <td class="px-4 py-4">
                <div class="text-sm text-gray-900">
                  {{ customer.email }}
                </div>
                <div
                  v-if="customer.phone"
                  class="text-sm text-gray-500"
                >
                  {{ customer.phone }}
                </div>
              </td>
              <td class="px-4 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">
                  {{ customer.isGuest ? 'First order' : '' }}
                  {{ formatDate(customer.joinDate) }}
                </div>
              </td>
              <td class="px-4 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">
                  {{ customer.orderCount }}
                </div>
              </td>
              <td class="px-4 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">
                  ${{ customer.totalSpent.toFixed(2) }}
                </div>
              </td>
              <td class="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                <NuxtLink
                  v-if="!customer.isGuest"
                  :to="`/admin/customers/${customer.id}`"
                  class="text-primary hover:text-primary-dark"
                >
                  View
                </NuxtLink>
                <NuxtLink
                  v-else
                  :to="`/admin/orders?search=${encodeURIComponent(customer.email)}&range=all-time`"
                  class="text-primary hover:text-primary-dark"
                >
                  View Orders
                </NuxtLink>
              </td>
            </tr>
            <tr v-if="filteredCustomers.length === 0">
              <td
                colspan="6"
                class="px-4 py-4 text-center text-sm text-gray-500"
              >
                {{ customerStore.loading ? 'Loading...' : 'No customers found' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div
        v-if="customerStore.totalPages > 1"
        class="flex items-center justify-between px-4 py-3 border-t border-gray-200"
      >
        <div class="text-sm text-gray-500">
          Showing {{ ((customerStore.currentPage - 1) * customerStore.pageSize) + 1 }}–{{ Math.min(customerStore.currentPage * customerStore.pageSize, customerStore.totalCount) }} of {{ customerStore.totalCount }} customers
        </div>
        <div class="flex items-center gap-2">
          <button
            :disabled="customerStore.currentPage <= 1"
            class="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            @click="fetchWithFilters(customerStore.currentPage - 1)"
          >
            Previous
          </button>
          <span class="text-sm text-gray-700">
            Page {{ customerStore.currentPage }} of {{ customerStore.totalPages }}
          </span>
          <button
            :disabled="customerStore.currentPage >= customerStore.totalPages"
            class="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            @click="fetchWithFilters(customerStore.currentPage + 1)"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
