<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useTaxStore } from '~/stores/taxStore'
import { useMenuStore } from '~/stores/menuStore'
import type { TaxCategoryWithOverrides, TaxAppliesTo, MenuItem } from '~~/types'

definePageMeta({ layout: 'dashboard' })

const taxStore = useTaxStore()
const menuStore = useMenuStore()

// UI state
const showConfigModal = ref(false)
const showRemoveModal = ref(false)
const showOverridesModal = ref(false)
const editingCategory = ref<TaxCategoryWithOverrides | null>(null)
const removingCategory = ref<TaxCategoryWithOverrides | null>(null)
const overridesCategory = ref<TaxCategoryWithOverrides | null>(null)
const configExpanded = ref(true)
const formError = ref('')
const overridesSearch = ref('')

// Form data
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
  sortOrder: 0
})

// Remove form
const removeForm = ref({
  effectiveImmediately: true,
  effectiveDate: ''
})

// Overrides form
const overridesForm = ref<Record<number, {
  rate: number | null
  rateTakeout: number | null
  rateDinein: number | null
  isExempt: boolean
  hasOverride: boolean
}>>({})

onMounted(async () => {
  await taxStore.fetchCategories()
  if (menuStore.getVisibleAndAvailableItems.length === 0) {
    await menuStore.fetchInventory()
  }
})

// Categories are already filtered by the server (active + new scheduled only)
const visibleCategories = computed(() => taxStore.categories)

function todayDateString() {
  return new Date().toISOString().slice(0, 10)
}

function resetForm() {
  form.value = {
    name: '',
    description: '',
    rate: 0,
    hasDifferentRates: false,
    rateTakeout: null,
    rateDinein: null,
    appliesTo: 'all',
    effectiveImmediately: true,
    effectiveFrom: '',
    sortOrder: 0
  }
  formError.value = ''
}

function openCreate() {
  editingCategory.value = null
  resetForm()
  const maxSort = taxStore.categories.reduce((max, c) => Math.max(max, c.sortOrder), -1)
  form.value.sortOrder = maxSort + 1
  showConfigModal.value = true
}

const isEditingFuture = computed(() => editingCategory.value?.isFuture ?? false)

/** The currently active rate that will be ended — either the parent (if editing scheduled) or the row itself */
const currentActiveRate = computed(() => {
  if (!editingCategory.value) return null
  if (isEditingFuture.value && editingCategory.value.lastActiveTaxId) {
    return taxStore.categories.find(c => c.id === editingCategory.value!.lastActiveTaxId) || null
  }
  return editingCategory.value
})

const currentActiveRateDisplay = computed(() => {
  const cat = currentActiveRate.value
  if (!cat) return ''
  if (cat.rateTakeout != null || cat.rateDinein != null) {
    const parts = []
    if (cat.rateTakeout != null) parts.push(`Takeout: ${taxStore.formatRate(cat.rateTakeout)}`)
    if (cat.rateDinein != null) parts.push(`Dine-in: ${taxStore.formatRate(cat.rateDinein)}`)
    return parts.join(', ')
  }
  return taxStore.formatRate(cat.rate)
})

function formatDateForInput(date: Date | string | number | null): string {
  if (!date) return ''
  let d: Date
  if (date instanceof Date) d = date
  else if (typeof date === 'number') d = new Date(date < 1e12 ? date * 1000 : date)
  else d = new Date(date)
  // Use UTC components to avoid timezone shift
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function openEdit(cat: TaxCategoryWithOverrides) {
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
    sortOrder: cat.sortOrder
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
      sortOrder: form.value.sortOrder
    }

    if (editingCategory.value && isEditingFuture.value) {
      // Future/scheduled: update in place, allow changing effective date
      await taxStore.updateCategory(editingCategory.value.id, {
        ...data,
        inPlaceUpdate: true,
        effectiveFrom: form.value.effectiveFrom
      })
    }
    else if (editingCategory.value) {
      // Active: create new rate period
      await taxStore.updateCategory(editingCategory.value.id, {
        ...data,
        effectiveImmediately: form.value.effectiveImmediately,
        effectiveFrom: form.value.effectiveImmediately ? undefined : form.value.effectiveFrom
      })
    }
    else {
      await taxStore.createCategory({
        ...data,
        effectiveImmediately: form.value.effectiveImmediately,
        effectiveFrom: form.value.effectiveImmediately ? undefined : form.value.effectiveFrom
      })
    }
    showConfigModal.value = false
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    formError.value = err.data?.message || err.message || 'Failed to save tax category'
  }
}

const isRemovingScheduled = computed(() => removingCategory.value?.isFuture ?? false)

function openRemove(cat: TaxCategoryWithOverrides) {
  removingCategory.value = cat
  removeForm.value = { effectiveImmediately: true, effectiveDate: '' }
  formError.value = ''
  showRemoveModal.value = true
}

async function confirmRemove() {
  if (!removingCategory.value) return
  formError.value = ''
  try {
    if (isRemovingScheduled.value) {
      // Scheduled row: hard delete + restore parent's effectiveUntil
      await taxStore.removeCategory(removingCategory.value.id, {
        effectiveImmediately: true,
        deleteScheduled: true
      })
    }
    else {
      // Active row: set effectiveUntil
      await taxStore.removeCategory(removingCategory.value.id, {
        effectiveImmediately: removeForm.value.effectiveImmediately,
        effectiveDate: removeForm.value.effectiveImmediately ? undefined : removeForm.value.effectiveDate
      })
    }
    showRemoveModal.value = false
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    formError.value = err.data?.message || err.message || 'Failed to remove tax category'
  }
}

function openOverrides(cat: TaxCategoryWithOverrides) {
  overridesCategory.value = cat
  overridesSearch.value = ''

  const formData: typeof overridesForm.value = {}
  for (const item of allMenuItems.value) {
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
  showOverridesModal.value = true
}

async function saveOverrides() {
  if (!overridesCategory.value) return
  formError.value = ''
  try {
    const overrides = Object.entries(overridesForm.value)
      .filter(([, v]) => v.hasOverride)
      .map(([menuItemId, v]) => ({
        menuItemId: parseInt(menuItemId),
        rate: v.isExempt ? null : v.rate,
        rateTakeout: v.isExempt ? null : v.rateTakeout,
        rateDinein: v.isExempt ? null : v.rateDinein,
        isExempt: v.isExempt
      }))
    await taxStore.saveOverrides(overridesCategory.value.id, overrides)
    showOverridesModal.value = false
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    formError.value = err.data?.message || err.message || 'Failed to save overrides'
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

const allMenuItems = computed(() => menuStore.getVisibleAndAvailableItems as MenuItem[])

const filteredMenuItems = computed(() => {
  if (!overridesSearch.value) return allMenuItems.value
  const q = overridesSearch.value.toLowerCase()
  return allMenuItems.value.filter(item => item.name.toLowerCase().includes(q))
})

const appliesToLabel = (val: string) => {
  if (val === 'takeout') return 'Takeout Only'
  if (val === 'dinein') return 'Dine-in Only'
  return 'All Orders'
}

const statusLabel = (cat: TaxCategoryWithOverrides) => {
  if (cat.isFuture) return 'Scheduled'
  if (cat.isCurrentlyActive) return 'Active'
  return 'Expired'
}

const statusClass = (cat: TaxCategoryWithOverrides) => {
  if (cat.isFuture) return 'bg-blue-100 text-blue-700'
  if (cat.isCurrentlyActive) return 'bg-green-100 text-green-700'
  return 'bg-gray-100 text-gray-500'
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-semibold text-gray-900">
        Sales Tax Configuration
      </h1>
    </div>

    <!-- Configured Tax Rates (Collapsible) -->
    <div class="bg-white shadow rounded-lg mb-6">
      <button
        class="w-full flex items-center justify-between px-6 py-4 text-left"
        @click="configExpanded = !configExpanded"
      >
        <h2 class="text-lg font-medium text-gray-900">
          Configured Tax Rates
          <span class="text-sm text-gray-500 ml-2">({{ visibleCategories.length }})</span>
        </h2>
        <div class="flex items-center gap-3">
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
      </button>

      <div v-show="configExpanded">
        <div
          v-if="visibleCategories.length === 0 && !taxStore.loading"
          class="px-6 pb-6 text-center text-gray-500"
        >
          No tax categories configured. Click "Add Tax" to get started.
        </div>

        <div
          v-if="taxStore.loading && visibleCategories.length === 0"
          class="px-6 pb-6 text-center text-gray-500"
        >
          Loading...
        </div>

        <div
          v-for="cat in visibleCategories"
          :key="cat.id"
          class="border-t border-gray-100 px-6 py-4"
        >
          <div class="flex items-center justify-between">
            <div class="flex-1">
              <div class="flex items-center gap-3">
                <h3 class="font-medium text-gray-900">
                  {{ cat.name }}
                </h3>
                <span
                  class="text-xs px-2 py-0.5 rounded-full"
                  :class="statusClass(cat)"
                >
                  {{ statusLabel(cat) }}
                </span>
              </div>
              <div class="mt-1 text-sm text-gray-500 flex items-center gap-4">
                <span v-if="cat.rateTakeout == null && cat.rateDinein == null">Rate: {{ taxStore.formatRate(cat.rate) }}</span>
                <span v-if="cat.rateTakeout != null">Takeout: {{ taxStore.formatRate(cat.rateTakeout) }}</span>
                <span v-if="cat.rateDinein != null">Dine-in: {{ taxStore.formatRate(cat.rateDinein) }}</span>
                <span>{{ appliesToLabel(cat.appliesTo) }}</span>
                <span
                  v-if="cat.overrides.length > 0"
                  class="text-primary"
                >
                  {{ cat.overrides.length }} item override{{ cat.overrides.length !== 1 ? 's' : '' }}
                </span>
              </div>
              <div class="mt-1 text-xs text-gray-400">
                <span>Effective: {{ taxStore.formatDate(cat.effectiveFrom) }}</span>
                <span v-if="cat.effectiveUntil"> &mdash; Until: {{ taxStore.formatDate(cat.effectiveUntil) }}</span>
              </div>
              <div
                v-if="cat.scheduledUpdate"
                class="mt-1 text-xs text-blue-600"
              >
                Rate changing to {{ taxStore.formatRate(cat.scheduledUpdate.rate) }} on {{ taxStore.formatDate(cat.scheduledUpdate.effectiveFrom) }}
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
              class="flex items-center gap-2"
            >
              <button
                class="text-sm text-primary hover:text-primary-dark"
                @click="openOverrides(cat.scheduledUpdate || cat)"
              >
                Item Overrides
              </button>
              <button
                class="text-sm text-gray-600 hover:text-gray-900"
                @click="openEdit(cat.scheduledUpdate || cat)"
              >
                Update Rate
              </button>
              <button
                class="text-sm text-red-600 hover:text-red-800"
                @click="openRemove(cat.scheduledUpdate || cat)"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tax Collection Report -->
    <div class="bg-white shadow rounded-lg p-6">
      <h2 class="text-lg font-medium text-gray-900 mb-4">
        Tax Collection Report
      </h2>
      <AdminTaxReport />
    </div>

    <!-- Create/Edit Tax Category Modal -->
    <div
      v-if="showConfigModal"
      class="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full z-50"
    >
      <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <h3 class="text-lg font-medium text-gray-900 mb-4">
          {{ editingCategory ? 'Update Tax Rate' : 'Add Tax Category' }}
        </h3>

        <!-- Info message for editing a scheduled update of an active rate -->
        <div
          v-if="isEditingFuture && editingCategory?.lastActiveTaxId"
          class="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-sm text-blue-700"
        >
          You are updating the changes scheduled to go live on {{ taxStore.formatDate(editingCategory.effectiveFrom) }}.
          To update the currently active rate, delete this scheduled update first using the Remove button.
        </div>

        <!-- Info message for editing an active category (creates new rate period) -->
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
          <!-- Name -->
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

          <!-- Description -->
          <div>
            <label class="label">Description (optional)</label>
            <input
              v-model="form.description"
              type="text"
              placeholder="e.g., Ohio state sales tax"
              class="input"
            >
          </div>

          <!-- Applies To -->
          <div>
            <label class="label">Applies To</label>
            <select
              v-model="form.appliesTo"
              class="input h-11"
            >
              <option value="all">
                All Orders
              </option>
              <option value="takeout">
                Takeout Only
              </option>
              <option value="dinein">
                Dine-in Only
              </option>
            </select>
          </div>

          <!-- Tax Rate (single) -->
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

          <!-- Different rates toggle -->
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
            >
              Different rates for takeout vs dine-in
            </label>
          </div>

          <!-- Takeout / Dine-in rates -->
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
                placeholder="7.00"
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
                placeholder="8.00"
                class="input"
              >
            </div>
          </div>

          <!-- Effective date: future/scheduled → just show editable date -->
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

          <!-- Effective date: create or editing active → immediate checkbox + optional date -->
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
              >
                Effective immediately
              </label>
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

          <!-- Error -->
          <div
            v-if="formError"
            class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700"
          >
            {{ formError }}
          </div>

          <!-- Actions -->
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
              :disabled="taxStore.loading"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark disabled:opacity-50"
            >
              {{ taxStore.loading ? 'Saving...' : (editingCategory ? 'Update Rate' : 'Add Tax Category') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Remove Tax Category Modal -->
    <div
      v-if="showRemoveModal && removingCategory"
      class="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full z-50"
    >
      <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-1/3 shadow-lg rounded-md bg-white">
        <h3 class="text-lg font-medium text-gray-900 mb-2">
          {{ isRemovingScheduled ? 'Delete Scheduled Tax Update' : 'Remove Tax' }}: {{ removingCategory.name }}
        </h3>

        <!-- Scheduled row: simple confirmation -->
        <template v-if="isRemovingScheduled">
          <p class="text-sm text-gray-500 mb-4">
            This will delete the scheduled tax update
            ({{ taxStore.formatRate(removingCategory.rate) }} effective {{ taxStore.formatDate(removingCategory.effectiveFrom) }}).
            <span v-if="removingCategory.lastActiveTaxId">The current active rate will continue without an end date.</span>
          </p>
        </template>

        <!-- Active row: date picker -->
        <template v-else>
          <p class="text-sm text-gray-500 mb-4">
            This will set an end date on this tax category. It will no longer be applied to orders after the end date.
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
              >
                Remove immediately
              </label>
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
              <p class="mt-1 text-xs text-gray-500">
                The tax will stop being applied at midnight before this date.
              </p>
            </div>
          </div>
        </template>

        <!-- Error -->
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
            :disabled="taxStore.loading"
            class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
            @click="confirmRemove"
          >
            {{ taxStore.loading ? 'Removing...' : (isRemovingScheduled ? 'Delete' : 'Remove Tax') }}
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
        <p class="text-sm text-gray-500 mb-4">
          Default rate: {{ taxStore.formatRate(overridesCategory.rate) }}. Toggle items to override their rate or mark as exempt.
        </p>

        <input
          v-model="overridesSearch"
          type="text"
          placeholder="Search menu items..."
          class="input mb-4"
        >

        <div class="flex-1 overflow-y-auto space-y-2">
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
            :disabled="taxStore.loading"
            class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark disabled:opacity-50"
            @click="saveOverrides"
          >
            {{ taxStore.loading ? 'Saving...' : 'Save Overrides' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
