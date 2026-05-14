<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { TaxAppliesTo, MenuItem, MenuItemTaxGroup } from '~~/types'

interface TaxItemOverrideData {
  id: number
  taxCategoryId?: number
  tipTaxCategoryId?: number
  menuItemId: number
  rate: number | null
  rateTakeout: number | null
  rateDinein: number | null
  isExempt: boolean
}

interface TaxGroupOverrideData {
  menuItemTaxGroupId: number
  isExempt: boolean
  rate: number | null
  rateTakeout: number | null
  rateDinein: number | null
}

interface TaxCategoryData {
  id: number
  name: string
  description: string | null
  rate: number
  rateTakeout: number | null
  rateDinein: number | null
  appliesTo: string
  effectiveFrom: Date | string | number
  effectiveUntil: Date | string | number | null
  lastActiveTaxId: number | null
  sortOrder: number
  overrides: TaxItemOverrideData[]
  groupOverrides: TaxGroupOverrideData[]
  isCurrentlyActive: boolean
  isFuture: boolean
  scheduledUpdate?: TaxCategoryData | null
}

const props = defineProps<{
  apiBase: string
  title: string
  menuItems: MenuItem[]
  taxGroups?: MenuItemTaxGroup[]
  supportsCondition?: boolean
  copyFromSalesTax?: boolean
  highlight?: boolean
}>()

const categories = ref<TaxCategoryData[]>([])
const loading = ref(false)
const configExpanded = ref(true)
const formError = ref('')
const overridesSearch = ref('')

const showConfigModal = ref(false)
const showRemoveModal = ref(false)
const showOverridesModal = ref(false)
const savedCategoryId = ref<number | null>(null)
const editingCategory = ref<TaxCategoryData | null>(null)
const removingCategory = ref<TaxCategoryData | null>(null)
const overridesCategory = ref<TaxCategoryData | null>(null)

const form = ref({
  name: '',
  description: '',
  rate: 0,
  hasDifferentRates: false,
  rateTakeout: null as number | null,
  rateDinein: null as number | null,
  appliesTo: 'all' as TaxAppliesTo,
  effectiveImmediately: true,
  effectiveFrom: '',
  sortOrder: 0,
  conditionType: 'always' as 'always' | 'rate_exceeds',
  conditionThreshold: null as number | null
})

const removeForm = ref({ effectiveImmediately: true, effectiveDate: '' })

const overridesForm = ref<Record<number, {
  rate: number | null
  rateTakeout: number | null
  rateDinein: number | null
  isExempt: boolean
  hasOverride: boolean
}>>({})

const groupOverridesForm = ref<Record<number, {
  rate: number | null
  rateTakeout: number | null
  rateDinein: number | null
  isExempt: boolean
  hasOverride: boolean
}>>({})

function flashSaved(id: number) {
  savedCategoryId.value = id
  setTimeout(() => { savedCategoryId.value = null }, 1500)
}

async function fetchCategories() {
  loading.value = true
  try {
    const { data } = await $fetch<{ data: TaxCategoryData[] }>(props.apiBase)
    categories.value = data
  }
  finally {
    loading.value = false
  }
}

onMounted(fetchCategories)

async function doCopyFromSalesTax() {
  loading.value = true
  formError.value = ''
  try {
    await $fetch(`${props.apiBase}/copy-from-sales-tax`, { method: 'POST' })
    await fetchCategories()
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    formError.value = err.data?.message || err.message || 'Failed to copy from sales tax'
  }
  finally {
    loading.value = false
  }
}

function formatRate(rate: number | null | undefined): string {
  if (rate == null) return '-'
  return `${(Math.round(rate * 10000) / 100).toFixed(2)}%`
}

function toDate(date: Date | string | number | null): Date | null {
  if (!date) return null
  if (date instanceof Date) return date
  if (typeof date === 'number') return new Date(date < 1e12 ? date * 1000 : date)
  return new Date(date)
}

function formatDate(date: Date | string | number | null): string {
  const d = toDate(date)
  if (!d) return ''
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

function formatDateForInput(date: Date | string | number | null): string {
  if (!date) return ''
  const d = toDate(date)
  if (!d) return ''
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function todayDateString() {
  return new Date().toISOString().slice(0, 10)
}

function overrideSummary(cat: TaxCategoryData): { customRates: string[], exempt: string[] } {
  const customRates: string[] = []
  const exempt: string[] = []

  for (const g of cat.groupOverrides) {
    const group = props.taxGroups?.find(tg => tg.id === g.menuItemTaxGroupId)
    const label = group?.name ?? `Group #${g.menuItemTaxGroupId}`
    if (g.isExempt) exempt.push(label)
    else customRates.push(label)
  }

  for (const o of cat.overrides) {
    const item = props.menuItems.find(m => m.id === o.menuItemId)
    const label = item?.name ?? `Item #${o.menuItemId}`
    if (o.isExempt) exempt.push(label)
    else customRates.push(label)
  }

  return { customRates, exempt }
}

const isEditingFuture = computed(() => editingCategory.value?.isFuture ?? false)

const currentActiveRate = computed(() => {
  if (!editingCategory.value) return null
  if (isEditingFuture.value && editingCategory.value.lastActiveTaxId) {
    return categories.value.find(c => c.id === editingCategory.value!.lastActiveTaxId) || null
  }
  return editingCategory.value
})

const currentActiveRateDisplay = computed(() => {
  const cat = currentActiveRate.value
  if (!cat) return ''
  if (cat.rateTakeout != null || cat.rateDinein != null) {
    const parts = []
    if (cat.rateTakeout != null) parts.push(`Takeout: ${formatRate(cat.rateTakeout)}`)
    if (cat.rateDinein != null) parts.push(`Dine-in: ${formatRate(cat.rateDinein)}`)
    return parts.join(', ')
  }
  return formatRate(cat.rate)
})

function resetForm() {
  form.value = {
    name: '', description: '', rate: 0, hasDifferentRates: false,
    rateTakeout: null, rateDinein: null, appliesTo: 'all',
    effectiveImmediately: true, effectiveFrom: '', sortOrder: 0,
    conditionType: 'always', conditionThreshold: null
  }
  formError.value = ''
}

function openCreate() {
  editingCategory.value = null
  resetForm()
  const maxSort = categories.value.reduce((max, c) => Math.max(max, c.sortOrder), -1)
  form.value.sortOrder = maxSort + 1
  showConfigModal.value = true
}

function openEdit(cat: TaxCategoryData) {
  editingCategory.value = cat
  form.value = {
    name: cat.name,
    description: cat.description || '',
    rate: Math.round(cat.rate * 10000) / 100,
    hasDifferentRates: cat.rateTakeout != null || cat.rateDinein != null,
    rateTakeout: cat.rateTakeout != null ? Math.round(cat.rateTakeout * 10000) / 100 : null,
    rateDinein: cat.rateDinein != null ? Math.round(cat.rateDinein * 10000) / 100 : null,
    appliesTo: cat.appliesTo as TaxAppliesTo,
    effectiveImmediately: true,
    effectiveFrom: cat.isFuture ? formatDateForInput(cat.effectiveFrom) : '',
    sortOrder: cat.sortOrder,
    conditionType: (cat as any).conditionType || 'always',
    conditionThreshold: (cat as any).conditionThreshold ?? null
  }
  formError.value = ''
  showConfigModal.value = true
}

async function saveCategory() {
  formError.value = ''
  try {
    const usesDifferentRates = form.value.appliesTo === 'all' && form.value.hasDifferentRates
    if (usesDifferentRates) {
      if (!form.value.rateTakeout && !form.value.rateDinein) {
        formError.value = 'At least one of takeout or dine-in rate must be greater than zero.'
        return
      }
    }
    else if (!form.value.rate) {
      formError.value = 'Tax rate must be greater than zero.'
      return
    }

    const data = {
      name: form.value.name,
      description: form.value.description || undefined,
      rate: form.value.rate,
      rateTakeout: usesDifferentRates ? form.value.rateTakeout : null,
      rateDinein: usesDifferentRates ? form.value.rateDinein : null,
      appliesTo: form.value.appliesTo,
      sortOrder: form.value.sortOrder,
      conditionType: form.value.conditionType,
      conditionThreshold: form.value.conditionType === 'rate_exceeds' ? form.value.conditionThreshold : null
    }

    loading.value = true
    if (editingCategory.value && isEditingFuture.value) {
      await $fetch(`${props.apiBase}/${editingCategory.value.id}`, {
        method: 'PUT',
        body: { ...data, inPlaceUpdate: true, effectiveFrom: form.value.effectiveFrom }
      })
    }
    else if (editingCategory.value) {
      await $fetch(`${props.apiBase}/${editingCategory.value.id}`, {
        method: 'PUT',
        body: {
          ...data,
          effectiveImmediately: form.value.effectiveImmediately,
          effectiveFrom: form.value.effectiveImmediately ? undefined : form.value.effectiveFrom
        }
      })
    }
    else {
      await $fetch(props.apiBase, {
        method: 'POST',
        body: {
          ...data,
          effectiveImmediately: form.value.effectiveImmediately,
          effectiveFrom: form.value.effectiveImmediately ? undefined : form.value.effectiveFrom
        }
      })
    }
    const savedId = editingCategory.value?.id ?? null
    await fetchCategories()
    showConfigModal.value = false
    if (savedId) flashSaved(savedId)
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    formError.value = err.data?.message || err.message || 'Failed to save tax category'
  }
  finally {
    loading.value = false
  }
}

const isRemovingScheduled = computed(() => removingCategory.value?.isFuture ?? false)

function openRemove(cat: TaxCategoryData) {
  removingCategory.value = cat
  removeForm.value = { effectiveImmediately: true, effectiveDate: '' }
  formError.value = ''
  showRemoveModal.value = true
}

async function confirmRemove() {
  if (!removingCategory.value) return
  formError.value = ''
  try {
    loading.value = true
    if (isRemovingScheduled.value) {
      await $fetch(`${props.apiBase}/${removingCategory.value.id}`, {
        method: 'DELETE',
        body: { effectiveImmediately: true, deleteScheduled: true }
      })
    }
    else {
      await $fetch(`${props.apiBase}/${removingCategory.value.id}`, {
        method: 'DELETE',
        body: {
          effectiveImmediately: removeForm.value.effectiveImmediately,
          effectiveDate: removeForm.value.effectiveImmediately ? undefined : removeForm.value.effectiveDate
        }
      })
    }
    await fetchCategories()
    showRemoveModal.value = false
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    formError.value = err.data?.message || err.message || 'Failed to remove tax category'
  }
  finally {
    loading.value = false
  }
}

async function openOverrides(cat: TaxCategoryData) {
  overridesCategory.value = cat
  overridesSearch.value = ''
  const formData: typeof overridesForm.value = {}
  for (const item of props.menuItems) {
    const existing = cat.overrides.find(o => o.menuItemId === item.id)
    if (existing) {
      formData[item.id] = {
        rate: existing.rate != null ? Math.round(existing.rate * 10000) / 100 : null,
        rateTakeout: existing.rateTakeout != null ? Math.round(existing.rateTakeout * 10000) / 100 : null,
        rateDinein: existing.rateDinein != null ? Math.round(existing.rateDinein * 10000) / 100 : null,
        isExempt: existing.isExempt,
        hasOverride: true
      }
    }
    else {
      formData[item.id] = { rate: null, rateTakeout: null, rateDinein: null, isExempt: false, hasOverride: false }
    }
  }
  overridesForm.value = formData

  // Fetch existing group overrides
  const groupFormData: typeof groupOverridesForm.value = {}
  if (props.taxGroups?.length) {
    try {
      const { data } = await $fetch<{ data: { menuItemTaxGroupId: number, isExempt: boolean, rate: number | null, rateTakeout: number | null, rateDinein: number | null }[] }>(
        `${props.apiBase}/${cat.id}/group-overrides`
      )
      for (const grp of props.taxGroups) {
        const existing = data.find(d => d.menuItemTaxGroupId === grp.id)
        if (existing) {
          groupFormData[grp.id] = {
            rate: existing.rate != null ? Math.round(existing.rate * 10000) / 100 : null,
            rateTakeout: existing.rateTakeout != null ? Math.round(existing.rateTakeout * 10000) / 100 : null,
            rateDinein: existing.rateDinein != null ? Math.round(existing.rateDinein * 10000) / 100 : null,
            isExempt: existing.isExempt,
            hasOverride: true
          }
        }
        else {
          groupFormData[grp.id] = { rate: null, rateTakeout: null, rateDinein: null, isExempt: false, hasOverride: false }
        }
      }
    }
    catch { /* non-fatal */ }
  }
  groupOverridesForm.value = groupFormData
  showOverridesModal.value = true
}

async function saveOverrides() {
  if (!overridesCategory.value) return
  formError.value = ''
  try {
    loading.value = true
    const overrides = Object.entries(overridesForm.value)
      .filter(([, v]) => v.hasOverride)
      .map(([menuItemId, v]) => ({
        menuItemId: parseInt(menuItemId),
        rate: v.isExempt ? null : v.rate,
        rateTakeout: v.isExempt ? null : v.rateTakeout,
        rateDinein: v.isExempt ? null : v.rateDinein,
        isExempt: v.isExempt
      }))

    const groupOverrides = Object.entries(groupOverridesForm.value)
      .filter(([, v]) => v.hasOverride)
      .map(([groupId, v]) => ({
        menuItemTaxGroupId: parseInt(groupId),
        rate: v.isExempt ? null : v.rate,
        rateTakeout: v.isExempt ? null : v.rateTakeout,
        rateDinein: v.isExempt ? null : v.rateDinein,
        isExempt: v.isExempt
      }))

    await Promise.all([
      $fetch(`${props.apiBase}/${overridesCategory.value.id}/overrides`, {
        method: 'PUT',
        body: { overrides }
      }),
      $fetch(`${props.apiBase}/${overridesCategory.value.id}/group-overrides`, {
        method: 'PUT',
        body: { groupOverrides }
      })
    ])
    const savedId = overridesCategory.value?.id ?? null
    await fetchCategories()
    showOverridesModal.value = false
    if (savedId) flashSaved(savedId)
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    formError.value = err.data?.message || err.message || 'Failed to save overrides'
  }
  finally {
    loading.value = false
  }
}

function toggleCustomRates(menuItemId: number) {
  const entry = overridesForm.value[menuItemId]
  if (!entry) return
  const hasCustom = entry.rateTakeout != null || entry.rateDinein != null
  if (hasCustom) {
    overridesForm.value[menuItemId] = { ...entry, rateTakeout: null, rateDinein: null }
  }
  else {
    overridesForm.value[menuItemId] = { ...entry, rateTakeout: entry.rate ?? 0, rateDinein: entry.rate ?? 0 }
  }
}

function toggleGroupCustomRates(groupId: number) {
  const entry = groupOverridesForm.value[groupId]
  if (!entry) return
  const hasCustom = entry.rateTakeout != null || entry.rateDinein != null
  if (hasCustom) {
    groupOverridesForm.value[groupId] = { ...entry, rateTakeout: null, rateDinein: null }
  }
  else {
    groupOverridesForm.value[groupId] = { ...entry, rateTakeout: entry.rate ?? 0, rateDinein: entry.rate ?? 0 }
  }
}

const filteredMenuItems = computed(() => {
  if (!overridesSearch.value) return props.menuItems
  const q = overridesSearch.value.toLowerCase()
  return props.menuItems.filter(item => item.name.toLowerCase().includes(q))
})

const appliesToLabel = (val: string) => {
  if (val === 'takeout') return 'Takeout Only'
  if (val === 'dinein') return 'Dine-in Only'
  return 'All Orders'
}

const statusLabel = (cat: TaxCategoryData) => {
  if (cat.isFuture) return 'Scheduled'
  if (cat.isCurrentlyActive) return 'Active'
  return 'Expired'
}

const statusClass = (cat: TaxCategoryData) => {
  if (cat.isFuture) return 'bg-blue-100 text-blue-700'
  if (cat.isCurrentlyActive) return 'bg-green-100 text-green-700'
  return 'bg-gray-100 text-gray-500'
}
</script>

<template>
  <div
    class="bg-white shadow rounded-lg mb-6 transition-all duration-1000"
    :class="highlight ? 'ring-2 ring-primary shadow-lg' : 'ring-0'"
  >
    <div
      class="w-full flex items-center justify-between px-6 py-4 text-left cursor-pointer select-none"
      role="button"
      tabindex="0"
      @click="configExpanded = !configExpanded"
      @keydown.enter.space.prevent="configExpanded = !configExpanded"
    >
      <h2 class="text-lg font-medium text-gray-900">
        {{ title }}
        <span class="text-sm text-gray-500 ml-2">({{ categories.length }})</span>
      </h2>
      <div class="flex items-center gap-3">
        <button
          v-if="copyFromSalesTax && categories.length === 0 && !loading"
          class="px-3 py-1.5 text-sm font-medium text-white bg-amber-600 rounded-md hover:bg-amber-700"
          @click.stop="doCopyFromSalesTax()"
        >
          Copy from Sales Tax
        </button>
        <button
          class="px-3 py-1.5 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-dark"
          @click.stop="openCreate"
        >
          Add Tax
        </button>
        <span
          class="text-gray-400 transition-transform duration-200"
          :class="configExpanded ? '' : '-rotate-90'"
        >&#9660;</span>
      </div>
    </div>

    <div v-show="configExpanded">
      <div
        v-if="categories.length === 0 && !loading"
        class="px-6 pb-6 text-center text-gray-500"
      >
        <template v-if="copyFromSalesTax">
          <p class="mb-1">No tax rates configured yet.</p>
          <p class="text-sm">Click <strong>Copy from Sales Tax</strong> to use your existing sales tax rates as a starting point, or use <strong>Add Tax</strong> to define rates from scratch.</p>
        </template>
        <template v-else>
          No tax categories configured. Click "Add Tax" to get started.
        </template>
      </div>
      <div
        v-if="loading && categories.length === 0"
        class="px-6 pb-6 text-center text-gray-500"
      >
        Loading...
      </div>

      <div
        v-for="cat in categories"
        :key="cat.id"
        class="border-t border-gray-100 px-6 py-4 transition-colors duration-700"
        :class="savedCategoryId === cat.id ? 'bg-green-50' : ''"
      >
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-3">
              <h3 class="font-medium text-gray-900">
                {{ cat.name }}
              </h3>
              <span
                class="text-xs px-2 py-0.5 rounded-full"
                :class="statusClass(cat)"
              >{{ statusLabel(cat) }}</span>
            </div>
            <div class="mt-1 text-sm text-gray-500 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span v-if="cat.rateTakeout == null && cat.rateDinein == null">Rate: {{ formatRate(cat.rate) }}</span>
              <span v-if="cat.rateTakeout != null">Takeout: {{ formatRate(cat.rateTakeout) }}</span>
              <span v-if="cat.rateDinein != null">Dine-in: {{ formatRate(cat.rateDinein) }}</span>
              <span>{{ appliesToLabel(cat.appliesTo) }}</span>
              <template
                v-if="cat.overrides.length > 0 || cat.groupOverrides.length > 0"
              >
                <template v-for="summary in [overrideSummary(cat)]" :key="cat.id">
                  <span
                    v-if="summary.customRates.length > 0"
                    class="text-primary"
                  >Custom rates for: {{ summary.customRates.join(', ') }}</span>
                  <span
                    v-if="summary.exempt.length > 0"
                    class="text-amber-600"
                  >Exempt: {{ summary.exempt.join(', ') }}</span>
                </template>
              </template>
            </div>
            <div class="mt-1 text-xs text-gray-400">
              <span>Effective: {{ formatDate(cat.effectiveFrom) }}</span>
              <span v-if="cat.effectiveUntil"> &mdash; Until: {{ formatDate(cat.effectiveUntil) }}</span>
              <span
                v-if="supportsCondition && (cat as any).conditionType === 'rate_exceeds'"
                class="ml-3 text-amber-600"
              >Conditional: only if gratuity &gt; {{ (cat as any).conditionThreshold }}% of subtotal</span>
            </div>
            <div
              v-if="cat.scheduledUpdate"
              class="mt-1 text-xs text-blue-600"
            >
              Rate changing to {{ formatRate(cat.scheduledUpdate.rate) }} on {{ formatDate(cat.scheduledUpdate.effectiveFrom) }}
            </div>
            <p
              v-if="cat.description"
              class="mt-1 text-sm text-gray-400"
            >
              {{ cat.description }}
            </p>
          </div>
          <div
            v-if="cat.isCurrentlyActive || cat.isFuture"
            class="flex items-center shrink-0 border border-gray-200 rounded-md overflow-hidden"
          >
            <button
              class="text-sm text-primary hover:bg-gray-50 px-3 py-1.5 border-r border-gray-200"
              @click="openOverrides(cat.scheduledUpdate || cat)"
            >
              Item Overrides
            </button>
            <button
              class="text-sm text-gray-600 hover:bg-gray-50 px-3 py-1.5 border-r border-gray-200"
              @click="openEdit(cat.scheduledUpdate || cat)"
            >
              Update Rate
            </button>
            <button
              class="text-sm text-red-600 hover:bg-red-50 px-3 py-1.5"
              @click="openRemove(cat.scheduledUpdate || cat)"
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Create/Edit Modal -->
  <div
    v-if="showConfigModal"
    class="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full z-50"
  >
    <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
      <h3 class="text-lg font-medium text-gray-900 mb-4">
        {{ editingCategory ? 'Update Tax Rate' : 'Add Tax Category' }}
      </h3>

      <div
        v-if="isEditingFuture && editingCategory?.lastActiveTaxId"
        class="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-sm text-blue-700"
      >
        You are updating the changes scheduled to go live on {{ formatDate(editingCategory.effectiveFrom) }}.
      </div>
      <div
        v-else-if="editingCategory && !isEditingFuture"
        class="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-sm text-blue-700"
      >
        Updating will create a new rate period. The current rate will end automatically when the new rate takes effect.
      </div>

      <form
        class="space-y-4"
        @submit.prevent="saveCategory"
      >
        <div>
          <label class="label">Tax Name</label>
          <input
            v-model="form.name"
            type="text"
            required
            placeholder="e.g., State Sales Tax"
            class="input"
          >
        </div>
        <div>
          <label class="label">Description (optional)</label>
          <input
            v-model="form.description"
            type="text"
            placeholder="e.g., Indiana state sales tax"
            class="input"
          >
        </div>
        <div>
          <label class="label">Applies To</label>
          <select
            v-model="form.appliesTo"
            class="input h-11"
          >
            <option value="all">All Orders</option>
            <option value="takeout">Takeout Only</option>
            <option value="dinein">Dine-in Only</option>
          </select>
        </div>
        <div v-if="form.appliesTo !== 'all' || !form.hasDifferentRates">
          <label class="label">Tax Rate (%)</label>
          <input
            v-model.number="form.rate"
            type="number"
            min="0"
            max="100"
            step="0.01"
            required
            placeholder="6.25"
            class="input"
          >
        </div>
        <div
          v-if="form.appliesTo === 'all'"
          class="flex items-center"
        >
          <input
            id="different-rates"
            v-model="form.hasDifferentRates"
            type="checkbox"
            class="focus:ring-primary h-4 w-4 text-primary border-gray-300 rounded"
          >
          <label
            for="different-rates"
            class="ml-2 text-sm text-gray-700"
          >Different rates for takeout vs dine-in</label>
        </div>
        <div
          v-if="form.appliesTo === 'all' && form.hasDifferentRates"
          class="grid grid-cols-2 gap-4"
        >
          <div>
            <label class="label">Takeout Rate (%)</label>
            <input
              v-model.number="form.rateTakeout"
              type="number"
              min="0"
              max="100"
              step="0.01"
              required
              class="input"
            >
          </div>
          <div>
            <label class="label">Dine-in Rate (%)</label>
            <input
              v-model.number="form.rateDinein"
              type="number"
              min="0"
              max="100"
              step="0.01"
              required
              class="input"
            >
          </div>
        </div>

        <!-- Condition (gratuity tax only) -->
        <div
          v-if="supportsCondition"
          class="space-y-2"
        >
          <label class="label">Condition</label>
          <select
            v-model="form.conditionType"
            class="input h-11"
          >
            <option value="always">Always apply</option>
            <option value="rate_exceeds">Only if gratuity exceeds X% of subtotal</option>
          </select>
          <div v-if="form.conditionType === 'rate_exceeds'">
            <label class="label">Threshold (%)</label>
            <input
              v-model.number="form.conditionThreshold"
              type="number"
              min="0"
              max="100"
              step="0.1"
              required
              placeholder="e.g. 20"
              class="input"
            >
            <p class="mt-1 text-xs text-gray-500">
              Tax applies only when the gratuity amount exceeds this percentage of the food subtotal. If the threshold is met, tax applies to the entire gratuity amount.
            </p>
          </div>
        </div>

        <div v-if="isEditingFuture">
          <label class="label">Effective From</label>
          <input
            v-model="form.effectiveFrom"
            type="date"
            required
            :min="todayDateString()"
            class="input"
          >
          <p
            v-if="currentActiveRate"
            class="mt-1 text-xs text-gray-500"
          >
            The current rate of {{ currentActiveRateDisplay }} will end at midnight before this date.
          </p>
        </div>
        <div v-else>
          <div class="flex items-center mb-2">
            <input
              id="effective-immediately"
              v-model="form.effectiveImmediately"
              type="checkbox"
              class="focus:ring-primary h-4 w-4 text-primary border-gray-300 rounded"
            >
            <label
              for="effective-immediately"
              class="ml-2 text-sm text-gray-700"
            >Effective immediately</label>
          </div>
          <div v-if="!form.effectiveImmediately">
            <label class="label">Effective From</label>
            <input
              v-model="form.effectiveFrom"
              type="date"
              required
              :min="todayDateString()"
              class="input"
            >
            <p
              v-if="editingCategory && currentActiveRate"
              class="mt-1 text-xs text-gray-500"
            >
              The current rate of {{ currentActiveRateDisplay }} will end at midnight before this date.
            </p>
          </div>
        </div>

        <div
          v-if="formError"
          class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700"
        >
          {{ formError }}
        </div>
        <div class="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            @click="showConfigModal = false"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="loading"
            class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark disabled:opacity-50"
          >
            {{ loading ? 'Saving...' : (editingCategory ? 'Update Rate' : 'Add Tax Category') }}
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- Remove Modal -->
  <div
    v-if="showRemoveModal && removingCategory"
    class="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full z-50"
  >
    <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-1/3 shadow-lg rounded-md bg-white">
      <h3 class="text-lg font-medium text-gray-900 mb-2">
        {{ isRemovingScheduled ? 'Delete Scheduled Tax Update' : 'Remove Tax' }}: {{ removingCategory.name }}
      </h3>
      <template v-if="isRemovingScheduled">
        <p class="text-sm text-gray-500 mb-4">
          This will delete the scheduled tax update ({{ formatRate(removingCategory.rate) }} effective {{ formatDate(removingCategory.effectiveFrom) }}).
          <span v-if="removingCategory.lastActiveTaxId">The current active rate will continue without an end date.</span>
        </p>
      </template>
      <template v-else>
        <p class="text-sm text-gray-500 mb-4">
          This will set an end date on this tax category. It will no longer be applied after the end date.
        </p>
        <div class="space-y-4">
          <div class="flex items-center mb-2">
            <input
              id="remove-immediately"
              v-model="removeForm.effectiveImmediately"
              type="checkbox"
              class="focus:ring-primary h-4 w-4 text-primary border-gray-300 rounded"
            >
            <label
              for="remove-immediately"
              class="ml-2 text-sm text-gray-700"
            >Remove immediately</label>
          </div>
          <div v-if="!removeForm.effectiveImmediately">
            <label class="label">Remove effective on</label>
            <input
              v-model="removeForm.effectiveDate"
              type="date"
              required
              :min="todayDateString()"
              class="input"
            >
            <p class="mt-1 text-xs text-gray-500">The tax will stop being applied at midnight before this date.</p>
          </div>
        </div>
      </template>
      <div
        v-if="formError"
        class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700 mt-4"
      >
        {{ formError }}
      </div>
      <div class="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          @click="showRemoveModal = false"
        >
          Cancel
        </button>
        <button
          :disabled="loading"
          class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
          @click="confirmRemove"
        >
          {{ loading ? 'Removing...' : (isRemovingScheduled ? 'Delete' : 'Remove Tax') }}
        </button>
      </div>
    </div>
  </div>

  <!-- Item Overrides Modal -->
  <div
    v-if="showOverridesModal && overridesCategory"
    class="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full z-50"
  >
    <div class="relative top-10 mx-auto p-5 border w-11/12 lg:w-3/4 shadow-lg rounded-md bg-white max-h-[80vh] flex flex-col">
      <h3 class="text-lg font-medium text-gray-900 mb-1">
        Item Overrides: {{ overridesCategory.name }}
      </h3>
      <p class="text-sm text-gray-500 mb-2">
        Default rate: {{ formatRate(overridesCategory.rate) }}. Toggle items to override their rate or mark as exempt.
      </p>
      <p
        v-if="!supportsCondition"
        class="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-3 py-2 mb-4"
      >
        <strong>Tip:</strong> If a different rate needs to appear as a separate line on the receipt (e.g. "Liquor Tax" listed apart from "State Sales Tax"), create a dedicated tax category instead of using an override here.
      </p>
      <div
        v-if="supportsCondition"
        class="text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded px-3 py-2 mb-4 space-y-1"
      >
        <p><strong>Proportional tax:</strong> Tips and service charges apply to the whole order, not individual items. Tax is calculated by attributing each item's proportional share of the tip/charge based on its share of the subtotal, then applying that item's rate to its portion.</p>
        <p class="text-blue-600">Example: $20 order — $15 Pizza, $5 Beer. $4 tip. Beer has a 30% alcohol tax override. Beer's share of the tip = $4 × (5/20) = $1.00 → tax = $1.00 × 30% = $0.30. Pizza's share = $4 × (15/20) = $3.00 → tax = $3.00 × default rate.</p>
      </div>
      <div
        v-if="overridesCategory.isFuture"
        class="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-sm text-blue-700"
      >
        The updates made here will go live along with the new rate on {{ formatDate(overridesCategory.effectiveFrom) }}.
      </div>
      <div class="flex-1 overflow-y-auto">
      <!-- Group Overrides -->
      <div
        v-if="taxGroups && taxGroups.length"
        class="mb-4"
      >
        <h4 class="text-sm font-semibold text-gray-700 mb-2">
          By Tax Group
        </h4>
        <p class="text-xs text-gray-400 mb-2">
          Set a rate or exemption for all items in a group. Applied to each member item — individual item overrides below take precedence.
        </p>
        <div class="space-y-2">
          <div
            v-for="grp in taxGroups"
            :key="grp.id"
            class="flex items-center gap-4 p-3 rounded-lg"
            :class="groupOverridesForm[grp.id]?.hasOverride ? 'bg-amber-50 border border-amber-200' : 'bg-gray-50'"
          >
            <input
              type="checkbox"
              :checked="groupOverridesForm[grp.id]?.hasOverride"
              class="focus:ring-primary h-4 w-4 text-primary border-gray-300 rounded shrink-0"
              @change="groupOverridesForm[grp.id]!.hasOverride = !groupOverridesForm[grp.id]!.hasOverride"
            >
            <div class="flex-1 min-w-0">
              <span class="text-sm font-medium text-gray-900 truncate block">{{ grp.name }}</span>
            </div>
            <template v-if="groupOverridesForm[grp.id]?.hasOverride">
              <div class="flex items-center gap-3">
                <label class="flex items-center gap-1.5 text-sm">
                  <input
                    type="checkbox"
                    :checked="groupOverridesForm[grp.id]?.isExempt"
                    class="focus:ring-primary h-3.5 w-3.5 text-red-500 border-gray-300 rounded"
                    @change="groupOverridesForm[grp.id]!.isExempt = !groupOverridesForm[grp.id]!.isExempt"
                  >
                  <span class="text-red-600">Exempt</span>
                </label>
                <template v-if="!groupOverridesForm[grp.id]?.isExempt">
                  <div class="flex items-center gap-1">
                    <label class="text-xs text-gray-500">Rate%</label>
                    <input
                      v-model.number="groupOverridesForm[grp.id]!.rate"
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      placeholder="Default"
                      class="w-20 text-sm border border-gray-300 rounded px-2 py-1"
                    >
                  </div>
                  <template v-if="overridesCategory?.appliesTo === 'all'">
                    <label class="flex items-center gap-1.5 text-sm">
                      <input
                        type="checkbox"
                        :checked="groupOverridesForm[grp.id]!.rateTakeout != null || groupOverridesForm[grp.id]!.rateDinein != null"
                        class="focus:ring-primary h-3.5 w-3.5 text-primary border-gray-300 rounded"
                        @change="toggleGroupCustomRates(grp.id)"
                      >
                      <span class="text-gray-600">Custom</span>
                    </label>
                    <template v-if="groupOverridesForm[grp.id]!.rateTakeout != null || groupOverridesForm[grp.id]!.rateDinein != null">
                      <div class="flex items-center gap-1">
                        <label class="text-xs text-gray-500">Takeout%</label>
                        <input
                          v-model.number="groupOverridesForm[grp.id]!.rateTakeout"
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          class="w-20 text-sm border border-gray-300 rounded px-2 py-1"
                        >
                      </div>
                      <div class="flex items-center gap-1">
                        <label class="text-xs text-gray-500">Dine-in%</label>
                        <input
                          v-model.number="groupOverridesForm[grp.id]!.rateDinein"
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          class="w-20 text-sm border border-gray-300 rounded px-2 py-1"
                        >
                      </div>
                    </template>
                  </template>
                </template>
              </div>
            </template>
            <span
              v-else
              class="text-xs text-gray-400"
            >Default</span>
          </div>
        </div>
        <div class="border-t border-gray-200 my-4" />
        <h4 class="text-sm font-semibold text-gray-700 mb-2">
          By Individual Item
        </h4>
      </div>

      <input
        v-model="overridesSearch"
        type="text"
        placeholder="Search menu items..."
        class="input mb-4"
      >
      <div class="space-y-2">
        <div
          v-for="item in filteredMenuItems"
          :key="item.id"
          class="flex items-center gap-4 p-3 rounded-lg"
          :class="overridesForm[item.id]?.hasOverride ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'"
        >
          <input
            type="checkbox"
            :checked="overridesForm[item.id]?.hasOverride"
            class="focus:ring-primary h-4 w-4 text-primary border-gray-300 rounded shrink-0"
            @change="overridesForm[item.id]!.hasOverride = !overridesForm[item.id]!.hasOverride"
          >
          <div class="flex-1 min-w-0">
            <span class="text-sm font-medium text-gray-900 truncate block">{{ item.name }}</span>
            <span class="text-xs text-gray-500">${{ item.price.toFixed(2) }}</span>
          </div>
          <template v-if="overridesForm[item.id]?.hasOverride">
            <div class="flex items-center gap-3">
              <label class="flex items-center gap-1.5 text-sm">
                <input
                  type="checkbox"
                  :checked="overridesForm[item.id]?.isExempt"
                  class="focus:ring-primary h-3.5 w-3.5 text-red-500 border-gray-300 rounded"
                  @change="overridesForm[item.id]!.isExempt = !overridesForm[item.id]!.isExempt"
                >
                <span class="text-red-600">Exempt</span>
              </label>
              <template v-if="!overridesForm[item.id]?.isExempt">
                <div class="flex items-center gap-1">
                  <label class="text-xs text-gray-500">Rate%</label>
                  <input
                    v-model.number="overridesForm[item.id]!.rate"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    placeholder="Default"
                    class="w-20 text-sm border border-gray-300 rounded px-2 py-1"
                  >
                </div>
                <template v-if="overridesCategory?.appliesTo === 'all'">
                  <label class="flex items-center gap-1.5 text-sm">
                    <input
                      type="checkbox"
                      :checked="overridesForm[item.id]!.rateTakeout != null || overridesForm[item.id]!.rateDinein != null"
                      class="focus:ring-primary h-3.5 w-3.5 text-primary border-gray-300 rounded"
                      @change="toggleCustomRates(item.id)"
                    >
                    <span class="text-gray-600">Custom</span>
                  </label>
                  <template v-if="overridesForm[item.id]!.rateTakeout != null || overridesForm[item.id]!.rateDinein != null">
                    <div class="flex items-center gap-1">
                      <label class="text-xs text-gray-500">Takeout%</label>
                      <input
                        v-model.number="overridesForm[item.id]!.rateTakeout"
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        class="w-20 text-sm border border-gray-300 rounded px-2 py-1"
                      >
                    </div>
                    <div class="flex items-center gap-1">
                      <label class="text-xs text-gray-500">Dine-in%</label>
                      <input
                        v-model.number="overridesForm[item.id]!.rateDinein"
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        class="w-20 text-sm border border-gray-300 rounded px-2 py-1"
                      >
                    </div>
                  </template>
                </template>
              </template>
            </div>
          </template>
          <span
            v-else
            class="text-xs text-gray-400"
          >Default</span>
        </div>
      </div>
      </div>
      <div
        v-if="formError"
        class="mt-3 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700"
      >
        {{ formError }}
      </div>
      <div class="flex justify-end space-x-3 pt-4 border-t mt-4">
        <button
          type="button"
          class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          @click="showOverridesModal = false"
        >
          Cancel
        </button>
        <button
          :disabled="loading"
          class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark disabled:opacity-50"
          @click="saveOverrides"
        >
          {{ loading ? 'Saving...' : 'Save Overrides' }}
        </button>
      </div>
    </div>
  </div>
</template>
