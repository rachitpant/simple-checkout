<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { ChevronDown, ChevronRight, Loader } from 'lucide-vue-next'
import type { TaxReportCategory } from '~~/types'

definePageMeta({ layout: 'dashboard' })

interface MonthSummary {
  month: number
  label: string
  orders: number
  subtotal: number
  taxCollected: number
  serviceChargeTotal: number
  tipTotal: number
  revenue: number
}

interface AnnualTotals {
  orders: number
  subtotal: number
  taxCollected: number
  serviceChargeTotal: number
  tipTotal: number
  revenue: number
}

const currentYear = new Date().getFullYear()
const years = [currentYear, currentYear - 1, currentYear - 2]
const selectedYear = ref(currentYear)

const loading = ref(false)
const error = ref('')
const months = ref<MonthSummary[]>([])
const totals = ref<AnnualTotals | null>(null)
const tipLabel = ref('Gratuity')

const expandedMonth = ref<number | null>(null)
const monthCategories = ref<Record<number, TaxReportCategory[]>>({})
const loadingMonth = ref<number | null>(null)

function formatCurrency(amount: number | null | undefined): string {
  if (amount == null) return '$0.00'
  return `$${amount.toFixed(2)}`
}

function formatRate(rate: number): string {
  return `${(Math.round(rate * 10000) / 100).toFixed(2)}%`
}

async function fetchAnnual() {
  loading.value = true
  error.value = ''
  expandedMonth.value = null
  monthCategories.value = {}
  try {
    const { data } = await $fetch<{
      data: { year: number, tipLabel: string, months: MonthSummary[], totals: AnnualTotals }
    }>('/api/admin/annual-tax-report', { params: { year: selectedYear.value } })
    months.value = data.months
    totals.value = data.totals
    tipLabel.value = data.tipLabel
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }, message?: string }
    error.value = e.data?.message || e.message || 'Failed to load annual report'
  }
  finally {
    loading.value = false
  }
}

async function toggleMonth(monthNum: number) {
  if (expandedMonth.value === monthNum) {
    expandedMonth.value = null
    return
  }
  expandedMonth.value = monthNum
  if (monthCategories.value[monthNum] !== undefined) return

  loadingMonth.value = monthNum
  try {
    const year = selectedYear.value
    const mm = String(monthNum).padStart(2, '0')
    const lastDay = new Date(year, monthNum, 0).getDate()
    const startDate = `${year}-${mm}-01`
    const endDate = `${year}-${mm}-${String(lastDay).padStart(2, '0')}`

    const { data } = await $fetch<{ data: { categories: TaxReportCategory[] } }>(
      '/api/admin/tax-report',
      { params: { startDate, endDate } }
    )
    monthCategories.value[monthNum] = data.categories
  }
  catch {
    monthCategories.value[monthNum] = []
  }
  finally {
    loadingMonth.value = null
  }
}

watch(selectedYear, () => fetchAnnual())
onMounted(() => fetchAnnual())
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-semibold text-gray-900">
          Annual Tax Collection Report
        </h1>
        <p class="text-sm text-gray-500 mt-1">
          Month-by-month breakdown for {{ selectedYear }}
        </p>
      </div>
      <div class="flex items-center gap-3">
        <select
          v-model="selectedYear"
          class="input h-10 w-auto"
        >
          <option
            v-for="year in years"
            :key="year"
            :value="year"
          >
            {{ year }}
          </option>
        </select>
        <NuxtLink
          to="/admin/tax"
          class="text-sm text-primary hover:text-primary-dark"
        >
          ← Back to Tax Reports
        </NuxtLink>
      </div>
    </div>

    <div
      v-if="loading"
      class="text-center text-gray-500 py-12"
    >
      <Loader class="w-6 h-6 animate-spin mx-auto mb-2" />
      Loading annual report...
    </div>

    <div
      v-else-if="error"
      class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700 mb-4"
    >
      {{ error }}
    </div>

    <template v-else-if="totals">
      <!-- Summary cards -->
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <div class="bg-white shadow rounded-lg p-4">
          <div class="text-sm text-gray-500">
            Total Orders
          </div>
          <div class="text-2xl font-bold text-gray-900">
            {{ totals.orders }}
          </div>
        </div>
        <div class="bg-white shadow rounded-lg p-4">
          <div class="text-sm text-gray-500">
            Subtotal
          </div>
          <div class="text-2xl font-bold text-gray-900">
            {{ formatCurrency(totals.subtotal) }}
          </div>
        </div>
        <div class="bg-white shadow rounded-lg p-4">
          <div class="text-sm text-gray-500">
            Tax Collected
          </div>
          <div class="text-2xl font-bold text-green-700">
            {{ formatCurrency(totals.taxCollected) }}
          </div>
        </div>
        <div class="bg-white shadow rounded-lg p-4">
          <div class="text-sm text-gray-500">
            {{ tipLabel }}
          </div>
          <div class="text-2xl font-bold text-gray-900">
            {{ formatCurrency(totals.serviceChargeTotal) }}
          </div>
        </div>
        <div class="bg-white shadow rounded-lg p-4">
          <div class="text-sm text-gray-500">
            Voluntary Tips
          </div>
          <div class="text-2xl font-bold text-gray-900">
            {{ formatCurrency(totals.tipTotal) }}
          </div>
        </div>
        <div class="bg-white shadow rounded-lg p-4">
          <div class="text-sm text-gray-500">
            Total Revenue
          </div>
          <div class="text-2xl font-bold text-gray-900">
            {{ formatCurrency(totals.revenue) }}
          </div>
        </div>
      </div>

      <!-- Monthly table -->
      <div class="bg-white shadow rounded-lg overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm min-w-[760px]">
            <thead>
              <tr class="text-left text-gray-500 border-b border-gray-200 bg-gray-50">
                <th class="px-4 py-3 w-8" />
                <th class="px-4 py-3">
                  Month
                </th>
                <th class="px-4 py-3 text-right">
                  Orders
                </th>
                <th class="px-4 py-3 text-right">
                  Subtotal
                </th>
                <th class="px-4 py-3 text-right">
                  Tax Collected
                </th>
                <th class="px-4 py-3 text-right">
                  {{ tipLabel }}
                </th>
                <th class="px-4 py-3 text-right">
                  Voluntary Tip
                </th>
                <th class="px-4 py-3 text-right">
                  Total Revenue
                </th>
              </tr>
            </thead>
            <tbody>
              <template
                v-for="month in months"
                :key="month.month"
              >
                <!-- Month row -->
                <tr
                  class="border-b border-gray-100 transition-colors"
                  :class="month.orders > 0 ? 'cursor-pointer hover:bg-gray-50' : 'text-gray-400'"
                  @click="month.orders > 0 && toggleMonth(month.month)"
                >
                  <td class="px-4 py-3 text-gray-400">
                    <Loader
                      v-if="loadingMonth === month.month"
                      class="w-4 h-4 animate-spin text-primary"
                    />
                    <ChevronDown
                      v-else-if="expandedMonth === month.month"
                      class="w-4 h-4 text-primary"
                    />
                    <ChevronRight
                      v-else-if="month.orders > 0"
                      class="w-4 h-4"
                    />
                  </td>
                  <td class="px-4 py-3 font-medium">
                    {{ month.label }}
                  </td>
                  <td class="px-4 py-3 text-right">
                    {{ month.orders }}
                  </td>
                  <td class="px-4 py-3 text-right">
                    {{ formatCurrency(month.subtotal) }}
                  </td>
                  <td
                    class="px-4 py-3 text-right font-medium"
                    :class="month.taxCollected > 0 ? 'text-green-700' : ''"
                  >
                    {{ formatCurrency(month.taxCollected) }}
                  </td>
                  <td class="px-4 py-3 text-right">
                    {{ formatCurrency(month.serviceChargeTotal) }}
                  </td>
                  <td class="px-4 py-3 text-right">
                    {{ formatCurrency(month.tipTotal) }}
                  </td>
                  <td class="px-4 py-3 text-right">
                    {{ formatCurrency(month.revenue) }}
                  </td>
                </tr>

                <!-- Expanded detail row -->
                <tr
                  v-if="expandedMonth === month.month && monthCategories[month.month] !== undefined"
                  :key="`${month.month}-detail`"
                >
                  <td
                    colspan="8"
                    class="bg-blue-50 border-b border-blue-100 px-0 py-0"
                  >
                    <!-- Tip / service charge summary -->
                    <div
                      v-if="month.serviceChargeTotal > 0 || month.tipTotal > 0"
                      class="flex gap-6 px-12 py-3 border-b border-blue-100 text-sm"
                    >
                      <span
                        v-if="month.serviceChargeTotal > 0"
                        class="text-gray-700"
                      >
                        <span class="font-medium">{{ tipLabel }}:</span>
                        {{ formatCurrency(month.serviceChargeTotal) }}
                      </span>
                      <span
                        v-if="month.tipTotal > 0"
                        class="text-gray-700"
                      >
                        <span class="font-medium">Voluntary Tip:</span>
                        {{ formatCurrency(month.tipTotal) }}
                      </span>
                    </div>

                    <!-- Tax category breakdown -->
                    <div
                      v-if="monthCategories[month.month].length === 0"
                      class="px-12 py-3 text-sm text-gray-500 italic"
                    >
                      No tax category data recorded for this month.
                    </div>
                    <table
                      v-else
                      class="w-full text-sm"
                    >
                      <thead>
                        <tr class="text-left text-blue-600 border-b border-blue-100">
                          <th class="pl-12 pr-4 py-2">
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
                          v-for="cat in monthCategories[month.month]"
                          :key="cat.categoryId + cat.categoryName"
                          class="border-b border-blue-50 last:border-0"
                        >
                          <td class="pl-12 pr-4 py-2 font-medium text-gray-800">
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
                    </table>
                  </td>
                </tr>
              </template>
            </tbody>
            <tfoot>
              <tr class="font-semibold text-gray-900 bg-gray-50 border-t-2 border-gray-200">
                <td class="px-4 py-3" />
                <td class="px-4 py-3">
                  Total
                </td>
                <td class="px-4 py-3 text-right">
                  {{ totals.orders }}
                </td>
                <td class="px-4 py-3 text-right">
                  {{ formatCurrency(totals.subtotal) }}
                </td>
                <td class="px-4 py-3 text-right text-green-700">
                  {{ formatCurrency(totals.taxCollected) }}
                </td>
                <td class="px-4 py-3 text-right">
                  {{ formatCurrency(totals.serviceChargeTotal) }}
                </td>
                <td class="px-4 py-3 text-right">
                  {{ formatCurrency(totals.tipTotal) }}
                </td>
                <td class="px-4 py-3 text-right">
                  {{ formatCurrency(totals.revenue) }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>
