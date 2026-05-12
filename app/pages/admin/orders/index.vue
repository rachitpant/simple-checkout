<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
// ExcelJS imported dynamically in downloadOrders to avoid SSR/Workers issues
import { useOrderStore } from '~/stores/orderStore'
import { useOrderUpdates } from '~/lib/pushNotifications'
import { useAdminPermissions } from '~/composables/useAdminPermissions'

const route = useRoute()
const router = useRouter()
const orderStore = useOrderStore()
const { isCpa } = useAdminPermissions()
const menuStore = useMenuStore()

// Initialize filters from URL query params
const dateRangeFilter = ref(route.query.range as string || 'today')
const statusFilter = ref(route.query.status as string || 'all')
const searchQuery = ref(route.query.search as string || '')
const currentPage = ref(parseInt(route.query.page as string) || 1)
let searchDebounce: ReturnType<typeof setTimeout> | null = null
const expandedOrders = ref<Set<number>>(new Set())

function toggleOrderItems(orderId: number) {
  if (expandedOrders.value.has(orderId)) {
    expandedOrders.value.clear()
  }
  else {
    expandedOrders.value.clear()
    expandedOrders.value.add(orderId)
  }
  markViewed(orderId)
}

async function markViewed(orderId: number) {
  const order = filteredOrders.value.find(o => o.id === orderId)
  if (order && !order.viewed) {
    order.viewed = true
    try {
      await $fetch(`/api/admin/orders/${orderId}/viewed`, { method: 'POST' })
    }
    catch {
      // Silently fail — viewed state is non-critical
    }
  }
}

function getItemName(item: { menuItemId: number }) {
  const product = menuStore.getItemById(item.menuItemId)
  return product?.shortName || product?.name || `Item #${item.menuItemId}`
}

function parseOptions(options: string | null | object): { groupName: string, choices: { name: string, price: number }[] }[] {
  if (!options) return []
  if (typeof options === 'string') {
    try { return JSON.parse(options) }
    catch { return [] }
  }
  return options as { groupName: string, choices: { name: string, price: number }[] }[]
}

function formatPickupTime(timestamp: number | Date | string | null): string {
  if (!timestamp) return ''
  let date: Date
  if (typeof timestamp === 'number') date = new Date(timestamp < 1e12 ? timestamp * 1000 : timestamp)
  else if (typeof timestamp === 'string') date = new Date(timestamp)
  else date = timestamp
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

function toMs(ts: number | string | Date | null): number {
  if (!ts) return -Infinity
  if (ts instanceof Date) return ts.getTime()
  if (typeof ts === 'number') return ts < 1e12 ? ts * 1000 : ts
  return new Date(ts).getTime()
}

// Orders sorted by pickup time descending (nulls last)
const filteredOrders = computed(() => [...orderStore.getAllOrders].sort((a, b) => toMs(b.pickupTime) - toMs(a.pickupTime)))

function isDelayedPickup(order: { pickupTime: any, createdAt: any }): boolean {
  const pickup = toMs(order.pickupTime)
  const created = toMs(order.createdAt)
  if (!isFinite(pickup) || !isFinite(created)) return false
  return (pickup - created) > 50 * 60 * 1000
}

// Update URL query params to reflect current filters (replaces history entry)
function updateUrl() {
  const query: Record<string, string> = {}
  if (dateRangeFilter.value !== 'today') query.range = dateRangeFilter.value
  if (statusFilter.value !== 'all') query.status = statusFilter.value
  if (searchQuery.value) query.search = searchQuery.value
  if (currentPage.value > 1) query.page = String(currentPage.value)
  router.replace({ query })
}

// Fetch with current filters
async function fetchWithFilters(page = 1) {
  currentPage.value = page
  updateUrl()
  await orderStore.fetchOrders({
    range: dateRangeFilter.value,
    status: statusFilter.value,
    search: searchQuery.value,
    page
  })
}

// Download functionality
const downloadOrders = async () => {
  if (filteredOrders.value.length === 0) {
    alert('No orders to download')
    return
  }

  // Prepare data for Excel
  const excelData = filteredOrders.value.map((order) => {
    // Format customer info with line breaks
    const customerInfo = [
      order.name,
      order.email,
      order.phoneNumber || ''
    ].filter(info => info).join('\n')

    // Format items with line breaks
    const itemsInfo = order.items.map((item) => {
      const product = menuStore.getItemById(item.menuItemId)
      const productName = product?.shortName || product?.name || `Item #${item.menuItemId}`
      return `${productName} x${item.quantity}`
    }).join('\n')

    // Format pricing info
    let pricingInfo = `$${order.orderTotal.toFixed(2)}`
    if (order.couponDiscountAmount && order.couponDiscountAmount > 0) {
      pricingInfo = [
        `Original: $${order.originalAmount?.toFixed(2)}`,
        `Discount: -$${order.couponDiscountAmount.toFixed(2)}`,
        `Total: $${order.orderTotal.toFixed(2)}`
      ].join('\n')
    }

    return {
      'Order ID': order.displayOrderId || order.id,
      'Customer': customerInfo,
      'Order Date': orderStore.getFormattedDate(order.createdAt),
      'Status': order.status.charAt(0).toUpperCase() + order.status.slice(1),
      'Items': itemsInfo,
      'Total Items': order.items.length,
      'Amount': pricingInfo
    }
  })

  // Create workbook and worksheet
  const ExcelJS = await import('exceljs')
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Orders')

  // Add header row
  const columns = ['Order ID', 'Customer', 'Order Date', 'Status', 'Items', 'Total Items', 'Amount']
  const colWidths = [10, 30, 20, 12, 40, 12, 20]
  ws.columns = columns.map((header, i) => ({ header, width: colWidths[i] }))

  // Add data rows
  for (const row of excelData) {
    ws.addRow(Object.values(row))
  }

  // Style header row
  ws.getRow(1).font = { bold: true }

  // Generate filename based on selected filter
  let filename = 'orders'
  if (dateRangeFilter.value === 'all-time') {
    filename += '_all_time'
  }
  else {
    filename += `_${dateRangeFilter.value}`
  }

  if (statusFilter.value !== 'all') {
    filename += `_${statusFilter.value}`
  }

  filename += '.xlsx'

  // Download file
  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// Status badge class
const getStatusBadgeClass = (status: string) => {
  const base = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full'
  switch (status) {
    case 'pending': return `${base} bg-yellow-100 text-yellow-800`
    case 'preparing': return `${base} bg-secondary-superlight text-secondary-dark`
    case 'ready': return `${base} bg-success-light text-success-dark`
    case 'completed': return `${base} bg-success-light text-success-dark`
    case 'cancelled': return `${base} bg-red-100 text-red-800`
    case 'refunded': return `${base} bg-red-100 text-red-800`
    case 'partly-refunded': return `${base} bg-orange-100 text-orange-800`
    default: return `${base} bg-gray-100 text-gray-800`
  }
}

// Watch filters — refetch from server (reset to page 1)
watch(dateRangeFilter, () => fetchWithFilters())
watch(statusFilter, () => fetchWithFilters())
watch(searchQuery, () => {
  if (searchDebounce) clearTimeout(searchDebounce)
  searchDebounce = setTimeout(() => fetchWithFilters(), 300)
})

// Load data on mount using filters already set from URL
onMounted(async () => {
  await fetchWithFilters(currentPage.value)
  await menuStore.fetchInventory()
})

// Live update: re-fetch when SW broadcasts a new-order push notification
useOrderUpdates(() => {
  if (dateRangeFilter.value === 'today' || dateRangeFilter.value === 'all-time') {
    fetchWithFilters(1)
  }
})

definePageMeta({
  layout: 'dashboard'
})
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">
        Orders
      </h1>
      <div class="mt-3 sm:mt-0 space-x-3">
        <button
          :disabled="filteredOrders.length === 0"
          class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-success hover:bg-success-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-success disabled:bg-gray-300 disabled:cursor-not-allowed"
          @click="downloadOrders"
        >
          <svg
            class="w-4 h-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          Download Excel
        </button>
        <NuxtLink
          to="/admin"
          class="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
        >
          Back to Dashboard
        </NuxtLink>
      </div>
    </div>

    <!-- Error state -->
    <div
      v-if="orderStore.error"
      class="bg-red-50 border border-red-200 rounded-md p-4 mb-6"
    >
      <div class="flex">
        <div class="ml-3">
          <h3 class="text-sm font-medium text-red-800">
            Error loading orders
          </h3>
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
          <label
            for="statusFilter"
            class="label"
          >Status</label>
          <select
            id="statusFilter"
            v-model="statusFilter"
            class="input h-11"
          >
            <option value="all">
              All Statuses
            </option>
            <option value="pending">
              Pending
            </option>
            <option value="preparing">
              Preparing
            </option>
            <option value="ready">
              Ready
            </option>
            <option value="completed">
              Completed
            </option>
            <option value="cancelled">
              Cancelled
            </option>
          </select>
        </div>

        <div>
          <label
            for="dateRange"
            class="label"
          >Date Range</label>
          <select
            id="dateRange"
            v-model="dateRangeFilter"
            class="input h-11"
          >
            <option value="today">
              Today
            </option>
            <option value="week">
              This Week
            </option>
            <option value="month">
              This Month
            </option>
            <option value="all-time">
              All Time
            </option>
          </select>
        </div>

        <div>
          <label
            for="searchOrder"
            class="label"
          >Search</label>
          <input
            id="searchOrder"
            v-model="searchQuery"
            type="text"
            placeholder="Search by ID, name, or email"
            class="input h-11"
          >
        </div>
      </div>
    </div>

    <!-- Orders Table -->
    <div
      class="bg-white shadow rounded-lg overflow-hidden transition-opacity duration-200"
      :class="orderStore.loading ? 'opacity-60' : 'opacity-100'"
    >
      <div class="overflow-x-auto">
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
                Items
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
            <template
              v-for="order in filteredOrders"
              :key="order.id"
            >
              <tr
                class="hover:bg-gray-50"
                :class="[
                  expandedOrders.has(order.id) ? 'bg-secondary-superlight border-l-2 border-l-primary' : '',
                  !order.viewed && !expandedOrders.has(order.id) ? 'bg-secondary-superlight' : ''
                ]"
              >
                <td class="px-6 py-4 whitespace-nowrap">
                  <NuxtLink
                    :to="`/admin/orders/${order.id}`"
                    class="text-sm font-medium text-primary hover:text-primary-dark"
                  >
                    #{{ order.displayOrderId || order.id }}
                  </NuxtLink>
                  <span
                    v-if="isDelayedPickup(order)"
                    class="mt-1.5 px-1.5 py-0.5 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded block w-fit"
                  >
                    Delayed pickup
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">
                    {{ order.name }}
                  </div>
                  <div v-if="!isCpa" class="text-sm text-gray-500">
                    {{ order.email }}
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-900">
                    {{ orderStore.getFormattedDate(order.createdAt) }}
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <button
                    class="text-sm font-medium text-primary hover:text-primary-dark cursor-pointer"
                    @click="toggleOrderItems(order.id)"
                  >
                    {{ order.items.length }} items
                  </button>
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
              <!-- Expanded order items -->
              <tr
                v-if="expandedOrders.has(order.id)"
                class="bg-secondary-superlight border-l-2 border-l-primary"
              >
                <td
                  colspan="7"
                  class="px-6 py-3"
                >
                  <div class="flex justify-between items-start">
                    <div class="space-y-1.5">
                      <div
                        v-for="item in order.items"
                        :key="item.id"
                        class="text-sm"
                      >
                        <span class="font-medium text-gray-900">{{ getItemName(item) }}</span>
                        <span class="text-gray-500"> x{{ item.quantity }}</span>
                        <span class="text-gray-400 ml-2">${{ item.price.toFixed(2) }}</span>
                        <template v-if="parseOptions(item.selectedOptions).length > 0">
                          <span
                            v-for="opt in parseOptions(item.selectedOptions)"
                            :key="opt.groupName"
                            class="text-xs text-gray-500 ml-2"
                          >
                            {{ opt.groupName }}: {{ opt.choices.map(c => c.name).join(', ') }}
                          </span>
                        </template>
                        <span
                          v-if="item.specialInstructions"
                          class="text-xs text-blue-600 italic ml-2"
                        >
                          "{{ item.specialInstructions }}"
                        </span>
                      </div>
                    </div>
                    <div
                      v-if="order.pickupTime"
                      class="flex-shrink-0 ml-6 px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white"
                    >
                      Pickup: {{ formatPickupTime(order.pickupTime) }}
                    </div>
                  </div>
                </td>
              </tr>
            </template>
            <tr v-if="filteredOrders.length === 0">
              <td
                colspan="7"
                class="px-6 py-4 text-center text-gray-500"
              >
                <div v-if="orderStore.loading">
                  Loading orders...
                </div>
                <div v-else>
                  No orders found
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div
        v-if="orderStore.totalPages > 1"
        class="flex items-center justify-between px-4 py-3 border-t border-gray-200"
      >
        <div class="text-sm text-gray-500">
          Showing {{ ((orderStore.currentPage - 1) * orderStore.pageSize) + 1 }}–{{ Math.min(orderStore.currentPage * orderStore.pageSize, orderStore.totalCount) }} of {{ orderStore.totalCount }} orders
        </div>
        <div class="flex items-center gap-2">
          <button
            :disabled="orderStore.currentPage <= 1"
            class="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            @click="fetchWithFilters(orderStore.currentPage - 1)"
          >
            Previous
          </button>
          <span class="text-sm text-gray-700">
            Page {{ orderStore.currentPage }} of {{ orderStore.totalPages }}
          </span>
          <button
            :disabled="orderStore.currentPage >= orderStore.totalPages"
            class="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            @click="fetchWithFilters(orderStore.currentPage + 1)"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
