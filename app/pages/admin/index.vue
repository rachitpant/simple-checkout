<script setup lang="ts">
import { ref, computed } from 'vue'
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js'
import { useCustomerStore } from '~/stores/customerStore';
import { useOrderStore } from '~/stores/orderStore';
import type { OrderWithItems } from '~~/types';

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

const orderStore = useOrderStore()
const customerStore = useCustomerStore()
const inventoryStore = useInventoryStore()

// Fetch current week orders directly without updating store
const currentWeekOrders = ref<OrderWithItems[]>([])
const loading = ref(false)

const fetchCurrentWeekOrders = async () => {
  try {
    loading.value = true
    const { data } = await $fetch<{ data: OrderWithItems[] }>('/api/admin/orders', {
      query: { week: 'current' }
    })
    currentWeekOrders.value = data
  } catch (error) {
    console.error('Error fetching current week orders:', error)
  } finally {
    loading.value = false
  }
}




// Latest orders for display (top 7)
const latestOrders = computed(() => currentWeekOrders.value.slice(0, 7))

// Top customers for the current week
const topWeeklyCustomers = computed(() => {
  const customerMap = new Map()

  currentWeekOrders.value.forEach(order => {
    const email = order.email
    if (customerMap.has(email)) {
      customerMap.get(email).totalSpent += order.orderTotal
    } else {
      customerMap.set(email, {
        name: order.name,
        email: order.email,
        totalSpent: order.orderTotal
      })
    }
  })

  return Array.from(customerMap.values())
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 5)
})

// Chart data
// Chart data
const orderChartData = computed(() => {
  const dayLabels = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const ordersByDay = new Array(7).fill(0)

  currentWeekOrders.value.forEach(order => {
    const orderDate = new Date(order.createdAt)
    const dayOfWeek = orderDate.getDay() // 0 = Sunday, 1 = Monday, etc.
    ordersByDay[dayOfWeek]++
  })

  return {
    labels: dayLabels,
    datasets: [
      {
        label: 'Orders This Week',
        backgroundColor: 'var(--color-primary)',
        data: ordersByDay
      }
    ]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        precision: 0
      }
    }
  }
}

// Calculate total weekly revenue from fetched orders
const weeklyRevenue = computed(() => {
  return currentWeekOrders.value.reduce((sum, order) => sum + order.orderTotal, 0).toFixed(2)
})

// Status badge class (same as orders page)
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

// Format date function (same as orders page)
const getFormattedDate = (dateString: string) => {
  return orderStore.getFormattedDate(dateString)
}

// Load data on mount
onMounted(async () => {
  await Promise.all([
    fetchCurrentWeekOrders(),
    inventoryStore.fetchInventory()
  ])
})

definePageMeta({
  layout: 'dashboard'
})
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

    <!-- Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="card bg-white p-6 rounded-lg shadow-card">
        <div class="flex justify-between items-start">
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Weekly Orders</p>
            <p class="text-2xl font-bold text-gray-900">{{ currentWeekOrders.length }}</p>
          </div>
          <div class="p-3 bg-primary/10 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
        </div>
      </div>

      <div class="card bg-white p-6 rounded-lg shadow-card">
        <div class="flex justify-between items-start">
          <div>
            <p class="text-sm font-medium text-gray-500 mb-1">Weekly Revenue</p>
            <p class="text-2xl font-bold text-gray-900">${{ weeklyRevenue }}</p>
          </div>
          <div class="p-3 bg-success/10 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>

<!--      <div class="card bg-white p-6 rounded-lg shadow-card">-->
<!--        <div class="flex justify-between items-start">-->
<!--          <div>-->
<!--            <p class="text-sm font-medium text-gray-500 mb-1">Subscription Orders</p>-->
<!--            <p class="text-2xl font-bold text-gray-900">15</p>-->
<!--          </div>-->
<!--          <div class="p-3 bg-purple-100 rounded-full">-->
<!--            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">-->
<!--              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />-->
<!--            </svg>-->
<!--          </div>-->
<!--        </div>-->
<!--      </div>-->
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      <!-- Orders Chart -->
      <div class="card bg-white p-6 rounded-lg shadow-card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Orders This Week</h2>
        <div class="h-72">
          <ClientOnly>
            <Bar
              :data="orderChartData"
              :options="chartOptions"
            />
            <template #fallback>
              <div class="flex items-center justify-center h-full">
                <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              </div>
            </template>
          </ClientOnly>
        </div>
      </div>

      <!-- Top Customers -->
      <div class="card bg-white p-6 rounded-lg shadow-card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Top Customers This Week</h2>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Spent</th>
            </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="customer in topWeeklyCustomers" :key="customer.email" class="hover:bg-gray-50">
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="ml-2">
                    <div class="text-sm font-medium text-gray-900">{{ customer.name }}</div>
                    <div class="text-sm text-gray-500">{{ customer.email }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="text-sm text-gray-900">${{ customer.totalSpent.toFixed(2) }}</div>
              </td>
            </tr>
            <tr v-if="topWeeklyCustomers.length === 0 && !loading">
              <td colspan="2" class="px-4 py-3 text-center text-gray-500">
                No customers found for current week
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
        <h2 class="text-lg font-semibold text-gray-900">Latest Orders</h2>
        <NuxtLink to="/admin/orders?range=current" class="text-sm text-primary hover:text-primary-dark">View All</NuxtLink>
      </div>

      <!-- Loading state -->
      <div v-if="loading" class="flex justify-center items-center py-8">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
      </div>

      <div v-else class="overflow-x-auto">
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
          <tr v-for="order in latestOrders" :key="order.id" class="hover:bg-gray-50">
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
              <div class="text-sm text-gray-900">{{ getFormattedDate(order.createdAt) }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-900">{{ order.items.length }} items</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">${{ order.orderTotal.toFixed(2) }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span :class="getStatusBadgeClass(order.status)">
                  {{ order.status.charAt(0).toUpperCase() + order.status.slice(1) }}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <NuxtLink :to="`/admin/orders/${order.id}?range=current`" class="text-primary hover:text-primary-dark">
                View
              </NuxtLink>
            </td>
          </tr>
          <tr v-if="latestOrders.length === 0 && !loading">
            <td colspan="7" class="px-6 py-4 text-center text-gray-500">
              No orders found for current week
            </td>
          </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>