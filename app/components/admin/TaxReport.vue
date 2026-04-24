<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import type { TaxReportSummary, TaxReportOrder } from '~~/types'

const reportPeriod = ref<'month' | 'last_month' | 'quarter' | 'year' | 'custom'>('month')
const customStart = ref('')
const customEnd = ref('')
const loading = ref(false)
const loadingOrders = ref(false)
const showOrders = ref(false)
const summary = ref<TaxReportSummary | null>(null)
const reportOrders = ref<TaxReportOrder[]>([])
const error = ref('')
const tipLabel = ref('Gratuity')

// Compute date range based on period selection
const dateRange = computed(() => {
  const now = new Date()
  let start: Date
  let end: Date

  if (reportPeriod.value === 'month') {
    start = new Date(now.getFullYear(), now.getMonth(), 1)
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  }
  else if (reportPeriod.value === 'last_month') {
    start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    end = new Date(now.getFullYear(), now.getMonth(), 0)
  }
  else if (reportPeriod.value === 'quarter') {
    const quarterMonth = Math.floor(now.getMonth() / 3) * 3
    start = new Date(now.getFullYear(), quarterMonth, 1)
    end = new Date(now.getFullYear(), quarterMonth + 3, 0)
  }
  else if (reportPeriod.value === 'year') {
    start = new Date(now.getFullYear(), 0, 1)
    end = new Date(now.getFullYear(), 11, 31)
  }
  else {
    start = customStart.value ? new Date(customStart.value) : new Date(now.getFullYear(), now.getMonth(), 1)
    end = customEnd.value ? new Date(customEnd.value) : now
  }

  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10)
  }
})

const periodLabel = computed(() => {
  const now = new Date()
  if (reportPeriod.value === 'month') {
    return now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }
  if (reportPeriod.value === 'last_month') {
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    return lastMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }
  if (reportPeriod.value === 'quarter') {
    const q = Math.floor(now.getMonth() / 3) + 1
    return `Q${q} ${now.getFullYear()}`
  }
  if (reportPeriod.value === 'year') {
    return `${now.getFullYear()}`
  }
  return `${dateRange.value.startDate} to ${dateRange.value.endDate}`
})

async function fetchReport() {
  loading.value = true
  error.value = ''
  showOrders.value = false
  try {
    const { data } = await $fetch<{ data: TaxReportSummary }>('/api/admin/tax-report', {
      params: dateRange.value
    })
    summary.value = data
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }, message?: string }
    error.value = e.data?.message || e.message || 'Failed to load report'
  }
  finally {
    loading.value = false
  }
}

async function fetchOrders() {
  if (showOrders.value) {
    showOrders.value = false
    return
  }
  loadingOrders.value = true
  try {
    const { data } = await $fetch<{ data: TaxReportOrder[] }>('/api/admin/tax-report/orders', {
      params: dateRange.value
    })
    reportOrders.value = data
    showOrders.value = true
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }, message?: string }
    error.value = e.data?.message || e.message || 'Failed to load orders'
  }
  finally {
    loadingOrders.value = false
  }
}

function formatDate(date: Date | string | number): string {
  const d = date instanceof Date ? date : new Date(typeof date === 'number' ? date * 1000 : date)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

function formatCurrency(amount: number | null | undefined): string {
  if (amount == null) return '$0.00'
  return `$${amount.toFixed(2)}`
}

function formatRate(rate: number): string {
  return `${(Math.round(rate * 10000) / 100).toFixed(2)}%`
}

// Fetch on mount and when period changes
watch(reportPeriod, () => fetchReport(), { immediate: false })
watch([customStart, customEnd], () => {
  if (reportPeriod.value === 'custom' && customStart.value && customEnd.value) {
    fetchReport()
  }
})

onMounted(async () => {
  const [, tipConfig] = await Promise.all([
    fetchReport(),
    $fetch<{ data: { label: string } }>('/api/tip-config')
  ])
  tipLabel.value = tipConfig.data.label || 'Gratuity'
})
</script>

<template>
  <div>
    <!-- Period Selector -->
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <NuxtLink
        to="/admin/annual-tax-report"
        class="ml-auto text-sm text-primary hover:text-primary-dark font-medium"
      >
        Annual Report →
      </NuxtLink>
    </div>
    <div class="flex flex-wrap items-center gap-3 mb-4">
      <select
        v-model="reportPeriod"
        class="input h-10 w-auto"
      >
        <option value="month">
          This Month
        </option>
        <option value="last_month">
          Last Month
        </option>
        <option value="quarter">
          This Quarter
        </option>
        <option value="year">
          This Year
        </option>
        <option value="custom">
          Custom Range
        </option>
      </select>

      <template v-if="reportPeriod === 'custom'">
        <input
          v-model="customStart"
          type="date"
          class="input h-10 w-auto"
        >
        <span class="text-gray-400">to</span>
        <input
          v-model="customEnd"
          type="date"
          class="input h-10 w-auto"
        >
      </template>

      <span class="text-sm text-gray-500">{{ periodLabel }}</span>
    </div>

    <!-- Loading -->
    <div
      v-if="loading"
      class="text-center text-gray-500 py-8"
    >
      Loading report...
    </div>

    <!-- Error -->
    <div
      v-if="error"
      class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700 mb-4"
    >
      {{ error }}
    </div>

    <!-- Summary -->
    <div
      v-if="summary && !loading"
      class="space-y-4"
    >
      <!-- Overview cards -->
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div class="bg-gray-50 rounded-lg p-4">
          <div class="text-sm text-gray-500">
            Orders
          </div>
          <div class="text-2xl font-bold text-gray-900">
            {{ summary.totalOrders }}
          </div>
        </div>
        <div class="bg-gray-50 rounded-lg p-4">
          <div class="text-sm text-gray-500">
            Subtotal (Pre-tax)
          </div>
          <div class="text-2xl font-bold text-gray-900">
            {{ formatCurrency(summary.totalSubtotal) }}
          </div>
        </div>
        <div class="bg-gray-50 rounded-lg p-4">
          <div class="text-sm text-gray-500">
            Tax Collected
          </div>
          <div class="text-2xl font-bold text-green-700">
            {{ formatCurrency(summary.totalTaxCollected) }}
          </div>
        </div>
        <div class="bg-gray-50 rounded-lg p-4">
          <div class="text-sm text-gray-500">
            {{ tipLabel }}
          </div>
          <div class="text-2xl font-bold text-gray-900">
            {{ formatCurrency(summary.totalServiceCharges) }}
          </div>
        </div>
        <div class="bg-gray-50 rounded-lg p-4">
          <div class="text-sm text-gray-500">
            Voluntary Tips
          </div>
          <div class="text-2xl font-bold text-gray-900">
            {{ formatCurrency(summary.totalVoluntaryTips) }}
          </div>
        </div>
        <div class="bg-gray-50 rounded-lg p-4">
          <div class="text-sm text-gray-500">
            Total Revenue
          </div>
          <div class="text-2xl font-bold text-gray-900">
            {{ formatCurrency(summary.totalRevenue) }}
          </div>
        </div>
      </div>

      <!-- Per-category breakdown -->
      <div
        v-if="summary.categories.length > 0"
        class="bg-gray-50 rounded-lg overflow-hidden"
      >
        <div class="px-4 py-3 border-b border-gray-200">
          <h3 class="text-sm font-semibold text-gray-700">
            Tax Breakdown by Category
          </h3>
        </div>
        <div class="overflow-x-auto">
        <table class="w-full text-sm min-w-[480px]">
          <thead>
            <tr class="text-left text-gray-500 border-b border-gray-200">
              <th class="px-4 py-2">
                Tax Category
              </th>
              <th class="px-4 py-2 text-right">
                Rate
              </th>
              <th class="px-4 py-2 text-right">
                Taxable Amount
              </th>
              <th class="px-4 py-2 text-right">
                Tax Collected
              </th>
              <th class="px-4 py-2 text-right">
                Orders
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="cat in summary.categories"
              :key="cat.categoryId"
              class="border-b border-gray-100"
            >
              <td class="px-4 py-2 font-medium text-gray-900">
                {{ cat.categoryName }}
              </td>
              <td class="px-4 py-2 text-right text-gray-600">
                {{ formatRate(cat.rate) }}
              </td>
              <td class="px-4 py-2 text-right text-gray-600">
                {{ formatCurrency(cat.totalTaxableAmount) }}
              </td>
              <td class="px-4 py-2 text-right font-medium text-green-700">
                {{ formatCurrency(cat.totalTaxCollected) }}
              </td>
              <td class="px-4 py-2 text-right text-gray-600">
                {{ cat.orderCount }}
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr class="font-semibold text-gray-900">
              <td
                class="px-4 py-2"
                colspan="2"
              >
                Total
              </td>
              <td class="px-4 py-2 text-right">
                {{ formatCurrency(summary.totalSubtotal) }}
              </td>
              <td class="px-4 py-2 text-right text-green-700">
                {{ formatCurrency(summary.totalTaxCollected) }}
              </td>
              <td class="px-4 py-2 text-right">
                {{ summary.totalOrders }}
              </td>
            </tr>
          </tfoot>
        </table>
        </div>
      </div>

      <!-- No tax data -->
      <div
        v-if="summary.categories.length === 0 && summary.totalOrders > 0"
        class="text-sm text-gray-500 text-center py-4"
      >
        No tax data recorded for orders in this period.
      </div>

      <!-- Orders toggle -->
      <div
        v-if="summary.totalOrders > 0"
        class="pt-2"
      >
        <button
          class="text-sm text-primary hover:text-primary-dark"
          :disabled="loadingOrders"
          @click="fetchOrders"
        >
          {{ loadingOrders ? 'Loading...' : (showOrders ? 'Hide orders' : 'Show orders in this period') }}
        </button>
      </div>

      <!-- Orders table -->
      <div
        v-if="showOrders"
        class="bg-gray-50 rounded-lg overflow-hidden"
      >
        <div class="overflow-x-auto">
        <table class="w-full text-sm min-w-[480px]">
          <thead>
            <tr class="text-left text-gray-500 border-b border-gray-200">
              <th class="px-4 py-2">
                Order
              </th>
              <th class="px-4 py-2">
                Date
              </th>
              <th class="px-4 py-2 text-right">
                Subtotal
              </th>
              <th class="px-4 py-2 text-right">
                Tax
              </th>
              <th class="px-4 py-2 text-right">
                Total
              </th>
              <th class="px-4 py-2 text-right">
                Details
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="order in reportOrders"
              :key="order.id"
              class="border-b border-gray-100"
            >
              <td class="px-4 py-2 font-medium text-gray-900">
                #{{ order.displayOrderId || order.id }}
              </td>
              <td class="px-4 py-2 text-gray-600">
                {{ formatDate(order.createdAt) }}
              </td>
              <td class="px-4 py-2 text-right text-gray-600">
                {{ formatCurrency(order.subtotal) }}
              </td>
              <td class="px-4 py-2 text-right text-green-700">
                {{ formatCurrency(order.taxAmount) }}
              </td>
              <td class="px-4 py-2 text-right font-medium text-gray-900">
                {{ formatCurrency(order.orderTotal) }}
              </td>
              <td class="px-4 py-2 text-right">
                <NuxtLink
                  :to="`/admin/orders/${order.id}?showTaxDetails=true`"
                  class="text-primary hover:text-primary-dark text-xs"
                >
                  View detail
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
        </div>
      </div>

      <!-- Empty state -->
      <div
        v-if="summary.totalOrders === 0 && !loading"
        class="text-center text-gray-500 py-8"
      >
        No orders found for this period.
      </div>
    </div>
  </div>
</template>
