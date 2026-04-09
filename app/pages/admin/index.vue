<script setup lang="ts">
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

// SSR-compatible fetch — runs on server during initial load
const { data: dashboard, status } = await useFetch('/api/admin/dashboard')
const loading = computed(() => status.value === 'pending')

const dayLabels = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const orderChartData = computed(() => ({
  labels: dayLabels,
  datasets: [{
    label: 'Orders This Week',
    backgroundColor: 'var(--color-primary)',
    data: dashboard.value?.data?.weeklyOrdersByDay || new Array(7).fill(0)
  }]
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      beginAtZero: true,
      ticks: { precision: 0 }
    }
  }
}

const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case 'pending':
      return 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-warning-light text-warning-dark'
    case 'completed':
      return 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-success-light text-success-dark'
    case 'cancelled':
      return 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-danger-light text-danger-dark'
    default:
      return 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800'
  }
}

function formatDate(timestamp: number | Date | string): string {
  try {
    let date: Date
    if (typeof timestamp === 'number') date = new Date(timestamp < 1e12 ? timestamp * 1000 : timestamp)
    else if (typeof timestamp === 'string') date = new Date(timestamp)
    else date = timestamp
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  }
  catch { return '' }
}

async function markViewed(orderId: number) {
  const order = dashboard.value?.data?.latestOrders?.find(o => o.id === orderId)
  if (order && !order.viewed) {
    order.viewed = true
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
  <div>
    <h1 class="text-2xl font-bold text-gray-900 mb-6">
      Dashboard
    </h1>

    <!-- Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="card bg-white p-6 rounded-lg shadow-card">
        <div class="flex justify-between items-start">
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">
              Today's Orders
            </p>
            <p class="text-2xl font-bold text-gray-900">
              {{ dashboard?.data?.today?.orderCount ?? 0 }}
            </p>
          </div>
          <div class="p-3 bg-primary/10 rounded-full">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-6 w-6 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
          </div>
        </div>
      </div>

      <div class="card bg-white p-6 rounded-lg shadow-card">
        <div class="flex justify-between items-start">
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">
              Today's Revenue
            </p>
            <p class="text-2xl font-bold text-gray-900">
              ${{ (dashboard?.data?.today?.totalRevenue ?? 0).toFixed(2) }}
            </p>
          </div>
          <div class="p-3 bg-success/10 rounded-full">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-6 w-6 text-success"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      <!-- Orders Chart -->
      <div class="card bg-white p-6 rounded-lg shadow-card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Orders This Week
        </h2>
        <div class="h-72">
          <ClientOnly>
            <Bar
              :data="orderChartData"
              :options="chartOptions"
            />
            <template #fallback>
              <div class="flex items-center justify-center h-full">
                <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
              </div>
            </template>
          </ClientOnly>
        </div>
      </div>

      <!-- Top Customers -->
      <div class="card bg-white p-6 rounded-lg shadow-card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Top Customers This Week
        </h2>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Spent
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr
                v-for="customer in dashboard?.data?.topCustomers"
                :key="customer.email"
                class="hover:bg-gray-50"
              >
                <td class="px-4 py-3 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="ml-2">
                      <div class="text-sm font-medium text-gray-900">
                        {{ customer.name }}
                      </div>
                      <div class="text-sm text-gray-500">
                        {{ customer.email }}
                      </div>
                    </div>
                  </div>
                </td>
                <td class="px-4 py-3 whitespace-nowrap">
                  <div class="text-sm text-gray-900">
                    ${{ customer.totalSpent.toFixed(2) }}
                  </div>
                </td>
              </tr>
              <tr v-if="(dashboard?.data?.topCustomers?.length ?? 0) === 0 && !loading">
                <td
                  colspan="2"
                  class="px-4 py-3 text-center text-gray-500"
                >
                  No customers found this week
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Latest Orders -->
    <div class="card bg-white p-6 rounded-lg shadow-card">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-lg font-semibold text-gray-900">
          Latest Orders
        </h2>
        <NuxtLink
          to="/admin/orders"
          class="text-sm text-primary hover:text-primary-dark"
        >
          View All
        </NuxtLink>
      </div>

      <div
        v-if="loading"
        class="flex justify-center items-center py-8"
      >
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
      </div>

      <div
        v-else
        class="overflow-x-auto"
      >
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Order ID
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer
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
              v-for="order in dashboard?.data?.latestOrders"
              :key="order.id"
              class="hover:bg-gray-50"
              :class="!order.viewed ? 'bg-secondary-superlight' : ''"
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <NuxtLink
                  :to="`/admin/orders/${order.id}`"
                  class="text-sm font-medium text-primary hover:text-primary-dark"
                >
                  #{{ order.displayOrderId || order.id }}
                </NuxtLink>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">
                  {{ order.name }}
                </div>
                <div class="text-sm text-gray-500">
                  {{ order.email }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">
                  {{ formatDate(order.createdAt) }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">
                  ${{ order.orderTotal.toFixed(2) }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  v-if="!order.viewed"
                  class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-secondary text-white"
                >
                  New
                </span>
                <span
                  v-else
                  :class="getStatusBadgeClass(order.status)"
                >
                  {{ order.status.charAt(0).toUpperCase() + order.status.slice(1) }}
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
            <tr v-if="(dashboard?.data?.latestOrders?.length ?? 0) === 0 && !loading">
              <td
                colspan="6"
                class="px-6 py-4 text-center text-gray-500"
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
