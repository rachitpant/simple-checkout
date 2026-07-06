<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'

definePageMeta({ layout: 'dashboard' })

// Config state
const tipEnabled = ref(false)
const tipMode = ref<'voluntary' | 'mandatory' | 'mixed_threshold' | 'mixed_threshold_all' | 'mixed_always_all'>('voluntary')
const tipRates = ref<number[]>([15, 18, 24])
const mandatoryGratuityRate = ref(18)
const mandatoryGratuityThreshold = ref<number | null>(null)
const tipSubjectToTax = ref(false)
const serviceChargeSubjectToTax = ref(false)
const tipLabel = ref('Gratuity')

const hasMandatory = computed(() => ['mandatory', 'mixed_threshold', 'mixed_threshold_all', 'mixed_always_all'].includes(tipMode.value))
const hasVoluntary = computed(() => ['voluntary', 'mixed_threshold', 'mixed_threshold_all', 'mixed_always_all'].includes(tipMode.value))
const hasThreshold = computed(() => ['mixed_threshold', 'mixed_threshold_all'].includes(tipMode.value))
const configLoading = ref(true)
const configSaving = ref(false)
const configSaved = ref(false)
const configExpanded = ref(true)
const fieldErrors = ref<Record<string, string>>({})
const saveError = ref('')

// Report state
const reportPeriod = ref<'month' | 'quarter' | 'year' | 'custom'>('month')
const customStart = ref('')
const customEnd = ref('')
const reportLoading = ref(false)
const report = ref<{
  totalOrders: number
  ordersWithTips: number
  ordersWithServiceCharge: number
  totalTips: number
  totalServiceCharges: number
  totalRevenue: number
  orders: { id: number, displayOrderId: string | null, createdAt: number | string, orderTotal: number, tipAmount: number, serviceChargeAmount: number, name: string }[]
} | null>(null)
const showOrders = ref(false)

onMounted(async () => {
  try {
    const { data } = await $fetch<{ data: { enabled: boolean, mode: string, rates: number[], mandatoryRate: number, mandatoryThreshold: number | null, subjectToTax: boolean, serviceChargeSubjectToTax: boolean, label: string } }>('/api/tip-config')
    tipEnabled.value = data.enabled
    tipMode.value = (data.mode as typeof tipMode.value) || 'voluntary'
    tipRates.value = data.rates.length > 0 ? data.rates : [15, 18, 24]
    mandatoryGratuityRate.value = data.mandatoryRate || 18
    mandatoryGratuityThreshold.value = data.mandatoryThreshold ?? null
    tipSubjectToTax.value = data.subjectToTax
    serviceChargeSubjectToTax.value = data.serviceChargeSubjectToTax ?? false
    tipLabel.value = data.label || 'Gratuity'
  }
  catch { /* use defaults */ }
  finally {
    configLoading.value = false
  }
  await fetchReport()
})

function validateFields(): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!tipEnabled.value) return errors

  if (hasMandatory.value) {
    if (!mandatoryGratuityRate.value || mandatoryGratuityRate.value <= 0 || mandatoryGratuityRate.value > 100) {
      errors.mandatoryGratuityRate = 'Service charge rate must be between 0.1 and 100.'
    }
  }

  if (hasThreshold.value) {
    if (mandatoryGratuityThreshold.value == null || mandatoryGratuityThreshold.value <= 0) {
      errors.mandatoryGratuityThreshold = 'Order threshold amount is required for this mode.'
    }
  }

  if (hasVoluntary.value) {
    const invalid = tipRates.value.some(r => r === null || r === undefined || (r as unknown) === '' || isNaN(Number(r)) || Number(r) <= 0 || Number(r) > 100)
    if (invalid) {
      errors.tipRates = 'All tip rates must be valid numbers between 1 and 100.'
    }
  }

  if (!tipLabel.value?.trim()) {
    errors.tipLabel = 'Receipt label is required.'
  }

  return errors
}

async function saveConfig() {
  fieldErrors.value = {}
  saveError.value = ''

  const clientErrors = validateFields()
  if (Object.keys(clientErrors).length > 0) {
    fieldErrors.value = clientErrors
    return
  }

  configSaving.value = true
  try {
    await $fetch('/api/admin/tip-config', {
      method: 'PUT',
      body: {
        tipEnabled: tipEnabled.value,
        tipMode: tipMode.value,
        tipRates: tipRates.value,
        mandatoryGratuityRate: mandatoryGratuityRate.value,
        mandatoryGratuityThreshold: hasThreshold.value ? (mandatoryGratuityThreshold.value ?? null) : null,
        tipSubjectToTax: tipSubjectToTax.value,
        serviceChargeSubjectToTax: serviceChargeSubjectToTax.value,
        tipLabel: tipLabel.value || 'Gratuity'
      }
    })
    configSaved.value = true
    setTimeout(() => { configSaved.value = false }, 2000)
  }
  catch (error: any) {
    const serverFields = error?.data?.data?.fields
    if (serverFields && Object.keys(serverFields).length > 0) {
      fieldErrors.value = serverFields
    }
    else {
      saveError.value = error?.data?.message || error?.message || 'Failed to save configuration.'
    }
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

const serviceChargePercentage = computed(() => {
  if (!report.value || report.value.totalRevenue === 0) return '0'
  return ((report.value.totalServiceCharges / report.value.totalRevenue) * 100).toFixed(1)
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
              <div class="space-y-2">
                <label class="flex items-start gap-2 cursor-pointer">
                  <input
                    v-model="tipMode"
                    type="radio"
                    value="voluntary"
                    class="mt-0.5 text-primary focus:ring-primary"
                  >
                  <div>
                    <div class="text-sm font-medium text-gray-700">
                      Voluntary tip
                    </div>
                    <div class="text-xs text-gray-500">
                      Customers choose how much to tip. No automatic charge.
                    </div>
                  </div>
                </label>
                <label class="flex items-start gap-2 cursor-pointer">
                  <input
                    v-model="tipMode"
                    type="radio"
                    value="mandatory"
                    class="mt-0.5 text-primary focus:ring-primary"
                  >
                  <div>
                    <div class="text-sm font-medium text-gray-700">
                      Mandatory service charge (all orders)
                    </div>
                    <div class="text-xs text-gray-500">
                      All orders automatically include the service charge. No voluntary tip option.
                    </div>
                  </div>
                </label>
                <label class="flex items-start gap-2 cursor-pointer">
                  <input
                    v-model="tipMode"
                    type="radio"
                    value="mixed_threshold"
                    class="mt-0.5 text-primary focus:ring-primary"
                  >
                  <div>
                    <div class="text-sm font-medium text-gray-700">
                      Mandatory above threshold, voluntary below
                    </div>
                    <div class="text-xs text-gray-500">
                      Large orders get the automatic service charge; smaller orders get the voluntary tip option only.
                    </div>
                  </div>
                </label>
                <label class="flex items-start gap-2 cursor-pointer">
                  <input
                    v-model="tipMode"
                    type="radio"
                    value="mixed_threshold_all"
                    class="mt-0.5 text-primary focus:ring-primary"
                  >
                  <div>
                    <div class="text-sm font-medium text-gray-700">
                      Mandatory above threshold + voluntary on all orders
                    </div>
                    <div class="text-xs text-gray-500">
                      Large orders get the automatic service charge; all orders can also add a voluntary tip.
                    </div>
                  </div>
                </label>
                <label class="flex items-start gap-2 cursor-pointer">
                  <input
                    v-model="tipMode"
                    type="radio"
                    value="mixed_always_all"
                    class="mt-0.5 text-primary focus:ring-primary"
                  >
                  <div>
                    <div class="text-sm font-medium text-gray-700">
                      Mandatory (all orders) + voluntary optional
                    </div>
                    <div class="text-xs text-gray-500">
                      All orders get the automatic service charge, and customers can also add a voluntary tip.
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <!-- Mandatory service charge rate -->
            <div v-if="hasMandatory">
              <label class="label">Service Charge Rate (%)</label>
              <div class="flex items-center gap-2">
                <input
                  v-model.number="mandatoryGratuityRate"
                  type="number"
                  min="1"
                  max="50"
                  step="0.5"
                  class="w-20 text-sm border rounded px-2 py-1"
                  :class="fieldErrors.mandatoryGratuityRate ? 'border-red-500 bg-red-50' : 'border-gray-300'"
                  @input="delete fieldErrors.mandatoryGratuityRate"
                >
                <span class="text-gray-400">% of subtotal</span>
              </div>
              <p
                v-if="fieldErrors.mandatoryGratuityRate"
                class="text-xs text-red-600 mt-1"
              >
                {{ fieldErrors.mandatoryGratuityRate }}
              </p>
            </div>

            <!-- Order threshold (for threshold-based modes) -->
            <div v-if="hasThreshold">
              <label class="label">Apply service charge to orders above</label>
              <div class="flex items-center gap-2">
                <span class="text-gray-500">$</span>
                <input
                  v-model.number="mandatoryGratuityThreshold"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="e.g. 50"
                  class="w-24 text-sm border rounded px-2 py-1"
                  :class="fieldErrors.mandatoryGratuityThreshold ? 'border-red-500 bg-red-50' : 'border-gray-300'"
                  @input="delete fieldErrors.mandatoryGratuityThreshold"
                >
              </div>
              <p
                v-if="fieldErrors.mandatoryGratuityThreshold"
                class="text-xs text-red-600 mt-1"
              >
                {{ fieldErrors.mandatoryGratuityThreshold }}
              </p>
              <p
                v-else
                class="text-xs text-gray-500 mt-1"
              >
                Orders with a subtotal at or above this amount will have the service charge automatically applied.
              </p>
            </div>

            <!-- Voluntary tip rate options -->
            <div v-if="hasVoluntary">
              <label class="label">Voluntary Tip Rate Options (%)</label>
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
                    class="w-16 text-sm border rounded px-2 py-1"
                    :class="fieldErrors.tipRates ? 'border-red-500 bg-red-50' : 'border-gray-300'"
                    @input="delete fieldErrors.tipRates"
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
              <p
                v-if="fieldErrors.tipRates"
                class="text-xs text-red-600 mt-1"
              >
                {{ fieldErrors.tipRates }}
              </p>
              <p
                v-else
                class="text-xs text-gray-500 mt-1"
              >
                Customers will also see a "Custom" option and "No Tip".
              </p>
            </div>

            <!-- Receipt label -->
            <div v-if="hasMandatory">
              <label class="label">Receipt Label (for mandatory tips)</label>
              <input
                v-model="tipLabel"
                type="text"
                maxlength="50"
                placeholder="e.g. Gratuity, Service Charge, Tip"
                class="input max-w-xs"
                :class="fieldErrors.tipLabel ? 'border-red-500 bg-red-50' : ''"
                @input="delete fieldErrors.tipLabel"
              >
              <p
                v-if="fieldErrors.tipLabel"
                class="text-xs text-red-600 mt-1"
              >
                {{ fieldErrors.tipLabel }}
              </p>
              <p
                v-else
                class="text-xs text-gray-500 mt-1"
              >
                How the mandatory service charge line appears on the customer's receipt.
                Voluntary tips are always labeled "Tip".
              </p>
            </div>

            <!-- Tax settings -->
            <div class="space-y-3">
              <div
                v-if="hasVoluntary"
                class="space-y-1"
              >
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
                    Voluntary tips subject to sales tax
                  </label>
                </div>
                <p class="text-xs text-gray-400 ml-7">
                  In most states, voluntary tips are not subject to sales tax if fully distributed to employees. This is not legal tax advice. Consult your tax accountant.
                </p>
                <p
                  v-if="tipSubjectToTax"
                  class="text-xs text-primary ml-7"
                >
                  Tax rates for voluntary tips are configured on the
                  <NuxtLink
                    to="/admin/tax?highlight=tip-tax"
                    class="underline font-medium hover:text-primary-dark"
                  >
                    Tax Rates page
                  </NuxtLink>.
                </p>
              </div>
              <div
                v-if="hasMandatory"
                class="space-y-1"
              >
                <div class="flex items-center gap-3">
                  <input
                    id="service-charge-tax"
                    v-model="serviceChargeSubjectToTax"
                    type="checkbox"
                    class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                  >
                  <label
                    for="service-charge-tax"
                    class="text-sm text-gray-700"
                  >
                    Service charge subject to sales tax
                  </label>
                </div>
                <p class="text-xs text-gray-400 ml-7">
                  Mandatory service charges are generally subject to sales tax in most states. This is not legal tax advice. Consult your tax accountant.
                </p>
                <p
                  v-if="serviceChargeSubjectToTax"
                  class="text-xs text-primary ml-7"
                >
                  Tax rates for service charges are configured on the
                  <NuxtLink
                    to="/admin/tax?highlight=service-charge-tax"
                    class="underline font-medium hover:text-primary-dark"
                  >
                    Tax Rates page
                  </NuxtLink>.
                </p>
              </div>
            </div>
          </template>

          <!-- General save error -->
          <div
            v-if="saveError"
            class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700"
          >
            {{ saveError }}
          </div>

          <!-- Save button -->
          <button
            :disabled="configSaving"
            class="px-4 py-2 text-sm font-medium text-white rounded-md disabled:opacity-50 transition-colors"
            :class="configSaved ? 'bg-green-600 hover:bg-green-700' : 'bg-primary hover:bg-primary-dark'"
            @click="saveConfig"
          >
            {{ configSaving ? 'Saving...' : configSaved ? 'Saved!' : 'Save Configuration' }}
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
        <div class="flex flex-wrap gap-4 mb-6">
          <div
            v-if="report.totalServiceCharges > 0"
            class="bg-gray-50 rounded-lg p-4 min-w-36"
          >
            <div class="text-sm text-gray-500">
              {{ tipLabel || 'Service Charge' }}
            </div>
            <div class="text-2xl font-bold text-green-700">
              {{ formatCurrency(report.totalServiceCharges) }}
            </div>
          </div>
          <div
            v-if="report.totalTips > 0"
            class="bg-gray-50 rounded-lg p-4 min-w-36"
          >
            <div class="text-sm text-gray-500">
              Voluntary Tips
            </div>
            <div class="text-2xl font-bold text-green-700">
              {{ formatCurrency(report.totalTips) }}
            </div>
          </div>
          <div
            v-if="report.totalServiceCharges > 0"
            class="bg-gray-50 rounded-lg p-4 min-w-36"
          >
            <div class="text-sm text-gray-500">
              Orders w/ {{ tipLabel || 'Service Charge' }}
            </div>
            <div class="text-2xl font-bold text-gray-900">
              {{ report.ordersWithServiceCharge }} / {{ report.totalOrders }}
            </div>
          </div>
          <div
            v-if="report.totalTips > 0"
            class="bg-gray-50 rounded-lg p-4 min-w-36"
          >
            <div class="text-sm text-gray-500">
              Orders w/ Tip
            </div>
            <div class="text-2xl font-bold text-gray-900">
              {{ report.ordersWithTips }} / {{ report.totalOrders }}
            </div>
          </div>
          <div
            v-if="report.totalServiceCharges > 0"
            class="bg-gray-50 rounded-lg p-4 min-w-36"
          >
            <div class="text-sm text-gray-500">
              Avg {{ tipLabel || 'Service Charge' }}
            </div>
            <div class="text-2xl font-bold text-gray-900">
              {{ formatCurrency(report.totalServiceCharges / report.ordersWithServiceCharge) }}
            </div>
          </div>
          <div
            v-if="report.totalTips > 0"
            class="bg-gray-50 rounded-lg p-4 min-w-36"
          >
            <div class="text-sm text-gray-500">
              Avg Voluntary Tip
            </div>
            <div class="text-2xl font-bold text-gray-900">
              {{ formatCurrency(report.totalTips / report.ordersWithTips) }}
            </div>
          </div>
        </div>

        <!-- Orders toggle -->
        <button
          v-if="report.orders.length > 0"
          class="text-sm text-primary hover:text-primary-dark mb-4"
          @click="showOrders = !showOrders"
        >
          {{ showOrders ? 'Hide orders' : `Show ${report.orders.length} orders with gratuity` }}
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
                <th
                  v-if="report.totalServiceCharges > 0"
                  class="px-4 py-2 text-right"
                >
                  {{ tipLabel || 'Service Charge' }}
                </th>
                <th
                  v-if="report.totalTips > 0"
                  class="px-4 py-2 text-right"
                >
                  Voluntary Tip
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
                <td
                  v-if="report.totalServiceCharges > 0"
                  class="px-4 py-2 text-right font-medium text-green-700"
                >
                  {{ order.serviceChargeAmount > 0 ? formatCurrency(order.serviceChargeAmount) : '—' }}
                </td>
                <td
                  v-if="report.totalTips > 0"
                  class="px-4 py-2 text-right font-medium text-green-700"
                >
                  {{ order.tipAmount > 0 ? formatCurrency(order.tipAmount) : '—' }}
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
