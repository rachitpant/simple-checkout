<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'

definePageMeta({ layout: 'dashboard' })

// Config state
const tipEnabled = ref(false)
const tipMode = ref<'voluntary' | 'mandatory'>('voluntary')
const tipRates = ref<number[]>([15, 18, 24])
const mandatoryGratuityRate = ref(18)
const tipSubjectToTax = ref(false)
const configLoading = ref(true)
const configSaving = ref(false)
const configExpanded = ref(true)

// Report state
const reportPeriod = ref<'month' | 'quarter' | 'year' | 'custom'>('month')
const customStart = ref('')
const customEnd = ref('')
const reportLoading = ref(false)
const report = ref<{
  totalOrders: number
  ordersWithTips: number
  totalTips: number
  totalRevenue: number
  orders: { id: number, displayOrderId: string | null, createdAt: number | string, orderTotal: number, tipAmount: number, name: string }[]
} | null>(null)
const showOrders = ref(false)

onMounted(async () => {
  try {
    const { data } = await $fetch<{ data: { enabled: boolean, mode: string, rates: number[], mandatoryRate: number, subjectToTax: boolean } }>('/api/tip-config')
    tipEnabled.value = data.enabled
    tipMode.value = (data.mode as 'voluntary' | 'mandatory') || 'voluntary'
    tipRates.value = data.rates.length > 0 ? data.rates : [15, 18, 24]
    mandatoryGratuityRate.value = data.mandatoryRate || 18
    tipSubjectToTax.value = data.subjectToTax
  }
  catch { /* use defaults */ }
  finally {
    configLoading.value = false
  }
  await fetchReport()
})

async function saveConfig() {
  configSaving.value = true
  try {
    await $fetch('/api/admin/tip-config', {
      method: 'PUT',
      body: {
        tipEnabled: tipEnabled.value,
        tipMode: tipMode.value,
        tipRates: tipRates.value,
        mandatoryGratuityRate: mandatoryGratuityRate.value,
        tipSubjectToTax: tipSubjectToTax.value
      }
    })
  }
  catch (error) {
    console.error('Failed to save tip config:', error)
  }
  finally {
    configSaving.value = false
  }
}

function addRate() {
  if (tipRates.value.length < 5) {
    tipRates.value.push(20)
  }
}

function removeRate(index: number) {
  if (tipRates.value.length > 1) {
    tipRates.value.splice(index, 1)
  }
}

// Report
const dateRange = computed(() => {
  const now = new Date()
  let start: Date
  let end: Date
  if (reportPeriod.value === 'month') {
    start = new Date(now.getFullYear(), now.getMonth(), 1)
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  }
  else if (reportPeriod.value === 'quarter') {
    const q = Math.floor(now.getMonth() / 3) * 3
    start = new Date(now.getFullYear(), q, 1)
    end = new Date(now.getFullYear(), q + 3, 0)
  }
  else if (reportPeriod.value === 'year') {
    start = new Date(now.getFullYear(), 0, 1)
    end = new Date(now.getFullYear(), 11, 31)
  }
  else {
    start = customStart.value ? new Date(customStart.value) : new Date(now.getFullYear(), now.getMonth(), 1)
    end = customEnd.value ? new Date(customEnd.value) : now
  }
  return { startDate: start.toISOString().slice(0, 10), endDate: end.toISOString().slice(0, 10) }
})

async function fetchReport() {
  reportLoading.value = true
  try {
    const { data } = await $fetch<{ data: typeof report.value }>('/api/admin/tip-report', {
      params: dateRange.value
    })
    report.value = data
  }
  catch { /* ignore */ }
  finally {
    reportLoading.value = false
  }
}

watch(reportPeriod, () => fetchReport())
watch([customStart, customEnd], () => {
  if (reportPeriod.value === 'custom' && customStart.value && customEnd.value) fetchReport()
})

function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`
}

function formatDate(ts: number | string): string {
  const d = typeof ts === 'number' ? new Date(ts * 1000) : new Date(ts)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const tipPercentage = computed(() => {
  if (!report.value || report.value.totalRevenue === 0) return '0'
  return ((report.value.totalTips / report.value.totalRevenue) * 100).toFixed(1)
})
</script>

<template>
  <div>
    <h1 class="text-2xl font-semibold text-gray-900 mb-6">
      Tips & Gratuity
    </h1>

    <!-- Configuration -->
    <div class="bg-white shadow rounded-lg mb-6">
      <button
        class="w-full flex items-center justify-between px-6 py-4 text-left"
        @click="configExpanded = !configExpanded"
      >
        <h2 class="text-lg font-medium text-gray-900">
          Tip Configuration
        </h2>
        <span
          class="text-gray-400 transition-transform duration-200"
          :class="configExpanded ? '' : '-rotate-90'"
        >&#9660;</span>
      </button>

      <div
        v-show="configExpanded"
        class="px-6 pb-6 space-y-4"
      >
        <div
          v-if="configLoading"
          class="text-gray-500"
        >
          Loading...
        </div>
        <template v-else>
          <!-- Enable toggle -->
          <div class="flex items-center gap-3">
            <input
              id="tip-enabled"
              v-model="tipEnabled"
              type="checkbox"
              class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
            >
            <label
              for="tip-enabled"
              class="text-sm font-medium text-gray-700"
            >
              Enable tips at checkout
            </label>
          </div>

          <template v-if="tipEnabled">
            <!-- Mode selector -->
            <div>
              <label class="label">Tip Mode</label>
              <div class="flex gap-4">
                <label class="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    v-model="tipMode"
                    type="radio"
                    value="voluntary"
                    class="text-primary focus:ring-primary"
                  >
                  Voluntary Tip
                </label>
                <label class="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    v-model="tipMode"
                    type="radio"
                    value="mandatory"
                    class="text-primary focus:ring-primary"
                  >
                  Mandatory Gratuity
                </label>
              </div>
            </div>

            <!-- Voluntary: Tip rate options -->
            <div v-if="tipMode === 'voluntary'">
              <label class="label">Tip Rate Options (%)</label>
              <div class="flex flex-wrap gap-2 items-center">
                <div
                  v-for="(rate, idx) in tipRates"
                  :key="idx"
                  class="flex items-center gap-1"
                >
                  <input
                    v-model.number="tipRates[idx]"
                    type="number"
                    min="1"
                    max="100"
                    class="w-16 text-sm border border-gray-300 rounded px-2 py-1"
                  >
                  <span class="text-gray-400">%</span>
                  <button
                    v-if="tipRates.length > 1"
                    class="text-red-400 hover:text-red-600 text-xs"
                    @click="removeRate(idx)"
                  >
                    ×
                  </button>
                </div>
                <button
                  v-if="tipRates.length < 5"
                  class="text-sm text-primary hover:text-primary-dark"
                  @click="addRate"
                >
                  + Add rate
                </button>
              </div>
              <p class="text-xs text-gray-500 mt-1">
                Customers will also see a "Custom" option and "No Tip".
              </p>
            </div>

            <!-- Mandatory: Fixed gratuity rate -->
            <div v-if="tipMode === 'mandatory'">
              <label class="label">Mandatory Gratuity Rate (%)</label>
              <div class="flex items-center gap-2">
                <input
                  v-model.number="mandatoryGratuityRate"
                  type="number"
                  min="1"
                  max="50"
                  step="0.5"
                  class="w-20 text-sm border border-gray-300 rounded px-2 py-1"
                >
                <span class="text-gray-400">%</span>
              </div>
              <p class="text-xs text-gray-500 mt-1">
                This gratuity is automatically added to every order. Customers cannot remove it.
              </p>
            </div>

            <!-- Tax on tips -->
            <div class="flex items-center gap-3">
              <input
                id="tip-tax"
                v-model="tipSubjectToTax"
                type="checkbox"
                class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              >
              <label
                for="tip-tax"
                class="text-sm text-gray-700"
              >
                {{ tipMode === 'mandatory' ? 'Gratuity' : 'Tips' }} subject to sales tax
              </label>
            </div>
            <p class="text-xs text-gray-400 -mt-2 ml-7">
              {{ tipMode === 'mandatory'
                ? 'Mandatory tips/gratuities are generally subject to sales tax.'
                : 'In most states, voluntary tips are not subject to sales tax.' }}
            </p>
          </template>

          <!-- Save button -->
          <button
            :disabled="configSaving"
            class="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-dark disabled:opacity-50"
            @click="saveConfig"
          >
            {{ configSaving ? 'Saving...' : 'Save Configuration' }}
          </button>
        </template>
      </div>
    </div>

    <!-- Tips Report -->
    <div class="bg-white shadow rounded-lg p-6">
      <h2 class="text-lg font-medium text-gray-900 mb-4">
        Tips Collected
      </h2>

      <!-- Period selector -->
      <div class="flex items-center gap-3 mb-4">
        <select
          v-model="reportPeriod"
          class="input h-10 w-auto"
        >
          <option value="month">
            This Month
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
      </div>

      <div
        v-if="reportLoading"
        class="text-gray-500 py-4"
      >
        Loading...
      </div>

      <template v-if="report && !reportLoading">
        <!-- Stats cards -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="text-sm text-gray-500">
              Total Tips
            </div>
            <div class="text-2xl font-bold text-green-700">
              {{ formatCurrency(report.totalTips) }}
            </div>
          </div>
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="text-sm text-gray-500">
              Orders with Tips
            </div>
            <div class="text-2xl font-bold text-gray-900">
              {{ report.ordersWithTips }} / {{ report.totalOrders }}
            </div>
          </div>
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="text-sm text-gray-500">
              Tip Rate
            </div>
            <div class="text-2xl font-bold text-gray-900">
              {{ tipPercentage }}%
            </div>
          </div>
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="text-sm text-gray-500">
              Avg Tip per Order
            </div>
            <div class="text-2xl font-bold text-gray-900">
              {{ report.ordersWithTips > 0 ? formatCurrency(report.totalTips / report.ordersWithTips) : '$0.00' }}
            </div>
          </div>
        </div>

        <!-- Orders toggle -->
        <button
          v-if="report.orders.length > 0"
          class="text-sm text-primary hover:text-primary-dark mb-4"
          @click="showOrders = !showOrders"
        >
          {{ showOrders ? 'Hide orders with tips' : `Show ${report.orders.length} orders with tips` }}
        </button>

        <!-- Orders table -->
        <div
          v-if="showOrders && report.orders.length > 0"
          class="bg-gray-50 rounded-lg overflow-hidden"
        >
          <table class="w-full text-sm">
            <thead>
              <tr class="text-left text-gray-500 border-b border-gray-200">
                <th class="px-4 py-2">
                  Order
                </th>
                <th class="px-4 py-2">
                  Date
                </th>
                <th class="px-4 py-2">
                  Customer
                </th>
                <th class="px-4 py-2 text-right">
                  Order Total
                </th>
                <th class="px-4 py-2 text-right">
                  Tip
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="order in report.orders"
                :key="order.id"
                class="border-b border-gray-100"
              >
                <td class="px-4 py-2">
                  <NuxtLink
                    :to="`/admin/orders/${order.id}`"
                    class="text-primary hover:text-primary-dark"
                  >
                    #{{ order.displayOrderId || order.id }}
                  </NuxtLink>
                </td>
                <td class="px-4 py-2 text-gray-600">
                  {{ formatDate(order.createdAt) }}
                </td>
                <td class="px-4 py-2 text-gray-600">
                  {{ order.name }}
                </td>
                <td class="px-4 py-2 text-right text-gray-900">
                  {{ formatCurrency(order.orderTotal) }}
                </td>
                <td class="px-4 py-2 text-right font-medium text-green-700">
                  {{ formatCurrency(order.tipAmount) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div
          v-if="report.totalOrders === 0"
          class="text-gray-500 text-center py-4"
        >
          No orders in this period.
        </div>
      </template>
    </div>
  </div>
</template>
