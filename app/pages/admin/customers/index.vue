<script setup lang="ts">
import { ref, computed } from 'vue'
import { format, parseISO } from 'date-fns'
import { useRouter } from 'vue-router'
import { useCustomerStore } from '~/stores/customerStore'

const router = useRouter()
const customerStore = useCustomerStore()
customerStore.fetchCustomers()

// Filters
const sortBy = ref('name')
const searchQuery = ref('')

// Format date
const formatDate = (dateString: string) => {
  if (!dateString) return ''
  return format(parseISO(dateString), 'MMM d, yyyy')
}

// Go back
const goBack = () => {
  router.back()
}

// Computed filtered customers
const filteredCustomers = computed(() => {
  let customers = customerStore.getAllCustomers

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    customers = customers.filter(customer =>
      customer.name.toLowerCase().includes(query)
      || customer.email.toLowerCase().includes(query)
      || (customer.phone && customer.phone.includes(query))
    )
  }

  // Sort customers
  return [...customers].sort((a, b) => {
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
            placeholder="Search by name, email, phone, or address"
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
                  :to="`/admin/orders?email=${encodeURIComponent(customer.email)}`"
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
                No customers found
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
