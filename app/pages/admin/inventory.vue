<script setup lang="ts">
import { ref, computed } from 'vue'
import { useMenuStore } from '~/stores/menuStore'
import type { MenuItem, MenuCategory, MenuFilter, MenuItemOptionGroup, MenuItemOptionChoice } from '~~/types';
import { AlertCircle } from 'lucide-vue-next';
import VueMultiselect from 'vue-multiselect';
import { parseOptions } from '~/utils/optionUtils';

const menuStore = useMenuStore()

// Fetch inventory using useAsyncData
await useAsyncData(
  'inventory',
  () =>  menuStore.fetchInventory(),
  { server: true, lazy: false }
)

// Fetch categories
const categories = ref<MenuCategory[]>([])
const fetchCategories = async () => {
  try {
    const { data } = await $fetch<{ data: MenuCategory[] }>('/api/admin/menu-categories')
    categories.value = data
  } catch (error) {
    console.error('Error fetching categories:', error)
  }
}
await fetchCategories()

// Fetch filters
const filters = ref<MenuFilter[]>([])
const fetchFilters = async () => {
  try {
    const { data } = await $fetch<{ data: MenuFilter[] }>('/api/admin/menu-filters')
    filters.value = data
  } catch (error) {
    console.error('Error fetching filters:', error)
  }
}
await fetchFilters()

// Get all items
const items = computed(() => menuStore.getAllItems)

// Group items by category
const groupedItems = computed(() => {
  const groups: Array<{ category: MenuCategory | null; items: MenuItem[] }> = []

  // Create a map of categoryId -> items
  const categoryMap = new Map<number | null, MenuItem[]>()
  for (const item of items.value) {
    const key = item.categoryId ?? null
    if (!categoryMap.has(key)) categoryMap.set(key, [])
    categoryMap.get(key)!.push(item)
  }

  // Add groups for each category (in sort order)
  for (const cat of categories.value) {
    const catItems = categoryMap.get(cat.id) || []
    groups.push({ category: cat, items: catItems })
  }

  // Add uncategorized items
  const uncategorized = categoryMap.get(null) || []
  if (uncategorized.length > 0) {
    groups.push({ category: null, items: uncategorized })
  }

  return groups
})

const errorMessage = ref('')

// Modal states
const showEditModal = ref(false)
const selectedItem = ref<MenuItem | null>(null)

// Edit item modal
const editedItem = ref<Partial<MenuItem>>({})
const editedItemFilters = ref<MenuFilter[]>([])

const isNewProduct = ref(false)

// Fetch current filters for a menu item
const fetchItemFilters = async (itemId: number) => {
  try {
    // Get all item-filter associations from filters list
    const { data: menuData } = await $fetch<{ data: any[] }>('/api/menu')
    const allItems = menuData.flatMap((cat: any) => cat.items)
    const item = allItems.find((i: any) => i.id === itemId)
    editedItemFilters.value = item?.filters || []
  } catch {
    editedItemFilters.value = []
  }
}

const openEditModal = async (item: MenuItem | null) => {
  if (item) {
    selectedItem.value = item
    editedItem.value = { ...item }
    isNewProduct.value = false
    initSchedulePills()
    await fetchItemFilters(item.id)
  } else {
    selectedItem.value = null
    editedItem.value = {
      name: '',
      shortName: '',
      price: 0,
      image: undefined,
      available: true,
      hidden: false,
      description: '',
      categoryId: categories.value.length > 0 ? categories.value[0].id : undefined,
    }
    editedItemFilters.value = []
    isNewProduct.value = true
    activePills.value = new Set(['always'])
    selectedDays.value = []
  }
  showEditModal.value = true
}

const saveEditedItem = async () => {
  try {
    errorMessage.value = ''

    // Check for all required fields and valid price
    if (!editedItem.value.name ||
      !editedItem.value.image ||
      typeof editedItem.value.price !== 'number' ||
      editedItem.value.price <= 0 ||
      !Number.isFinite(editedItem.value.price)) {
      errorMessage.value = 'Please fill in all fields, ensure the item has an image, and enter a valid price greater than 0.';
      return;
    }

    let savedItemId: number | undefined

    if (isNewProduct.value) {
      const addedItem = await menuStore.addItem(editedItem.value as MenuItem);
      savedItemId = addedItem.id
    } else if (selectedItem.value && editedItem.value) {
      await menuStore.updateItem(selectedItem.value.id, editedItem.value);
      savedItemId = selectedItem.value.id
    }

    // Save filter associations
    if (savedItemId) {
      await $fetch(`/api/admin/menu-items/${savedItemId}/filters`, {
        method: 'PUT',
        body: { filterIds: editedItemFilters.value.map(f => f.id) }
      })
    }

    showEditModal.value = false;
    newImageUploaded.value = false;
  } catch (error: any) {
    errorMessage.value = error.data?.message || error.message || 'An error occurred while saving the item';
  } finally {
    showEditModal.value = false;
    newImageUploaded.value = false;
  }
}

const closeEditModal = async () => {
  errorMessage.value = ''
  if (newImageUploaded.value && !confirm('Are you sure you want to discard changes?')) {
    return
  }

  if (newImageUploaded.value) {
    try {
      await $fetch('/api/images/delete', {
        method: 'DELETE',
        body: { url: editedItem.value.image }
      })
    } catch (error) {
      console.error('Error deleting image:', error)
    }
  }

  showEditModal.value = false
  newImageUploaded.value = false
}


// Handle file selection
const upload = useUpload('/api/images/upload', { method: 'PUT' })
const newImageUploaded = ref(false)

const handleImageChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files && input.files.length > 0) {
    try {
      const uploadedFiles = await upload(input)
      if (uploadedFiles && uploadedFiles.length > 0) {
        const uploadedFile = uploadedFiles[0]
        editedItem.value.image = '/images/' + uploadedFile?.pathname
        newImageUploaded.value = true
      }
    } catch (error) {
      console.error('Error uploading file:', error)
    }
  }
}

// Availability schedule pill logic
type SchedulePill = 'always' | 'specificTime' | 'weekendsOnly' | 'specificDays'

const activePills = ref<Set<SchedulePill>>(new Set(['always']))

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const selectedDays = ref<number[]>([])

function initSchedulePills() {
  const item = editedItem.value
  const hasTime = item.availableStartTime && item.availableEndTime
  const hasDays = item.availableDays

  if (!hasTime && !hasDays) {
    activePills.value = new Set(['always'])
    selectedDays.value = []
    return
  }

  const pills = new Set<SchedulePill>()

  if (hasTime) pills.add('specificTime')

  if (hasDays) {
    const days = item.availableDays!.split(',').map(Number).sort()
    const isWeekends = days.length === 2 && days[0] === 0 && days[1] === 6
    if (isWeekends) {
      pills.add('weekendsOnly')
    } else {
      pills.add('specificDays')
    }
    selectedDays.value = days
  } else {
    selectedDays.value = []
  }

  activePills.value = pills
}

function togglePill(pill: SchedulePill) {
  const pills = new Set(activePills.value)

  if (pill === 'always') {
    // Always is mutually exclusive — clear everything
    activePills.value = new Set(['always'])
    editedItem.value.availableStartTime = null
    editedItem.value.availableEndTime = null
    editedItem.value.availableDays = null
    selectedDays.value = []
    return
  }

  // Remove always if selecting something else
  pills.delete('always')

  if (pill === 'weekendsOnly' || pill === 'specificDays') {
    // These two are mutually exclusive (both control days)
    pills.delete('weekendsOnly')
    pills.delete('specificDays')

    if (!activePills.value.has(pill)) {
      pills.add(pill)
      if (pill === 'weekendsOnly') {
        selectedDays.value = [0, 6]
        editedItem.value.availableDays = '0,6'
      } else {
        selectedDays.value = []
        editedItem.value.availableDays = null
      }
    } else {
      // Toggling off
      selectedDays.value = []
      editedItem.value.availableDays = null
    }
  } else if (pill === 'specificTime') {
    if (pills.has('specificTime')) {
      pills.delete('specificTime')
      editedItem.value.availableStartTime = null
      editedItem.value.availableEndTime = null
    } else {
      pills.add('specificTime')
      if (!editedItem.value.availableStartTime) editedItem.value.availableStartTime = '11:00'
      if (!editedItem.value.availableEndTime) editedItem.value.availableEndTime = '21:00'
    }
  }

  // If no pills selected, revert to always
  if (pills.size === 0) {
    activePills.value = new Set(['always'])
    return
  }

  activePills.value = pills
}

function toggleDay(day: number) {
  const idx = selectedDays.value.indexOf(day)
  if (idx >= 0) {
    selectedDays.value.splice(idx, 1)
  } else {
    selectedDays.value.push(day)
  }
  editedItem.value.availableDays = selectedDays.value.length > 0
    ? selectedDays.value.sort((a, b) => a - b).join(',')
    : null
}

// Category name helper
const getCategoryName = (categoryId: number | null | undefined) => {
  if (!categoryId) return 'Uncategorized'
  return categories.value.find(c => c.id === categoryId)?.name || 'Uncategorized'
}

// ----- Manage Categories & Filters modal -----
const showManageModal = ref(false)

// Categories multiselect
const selectedCategories = computed({
  get: () => categories.value,
  set: () => {} // managed via add/remove handlers
})

const onCategoryAdded = async (newTag: string) => {
  try {
    const { data } = await $fetch<{ data: MenuCategory }>('/api/admin/menu-categories', {
      method: 'POST',
      body: { name: newTag },
    })
    categories.value.push(data)
  } catch (error) {
    console.error('Error creating category:', error)
  }
}

const onCategoryRemoved = async (removed: MenuCategory) => {
  try {
    await $fetch(`/api/admin/menu-categories/${removed.id}`, { method: 'DELETE' })
    categories.value = categories.value.filter(c => c.id !== removed.id)
  } catch (error: any) {
    const msg = error?.data?.message || 'Cannot delete category'
    alert(msg)
    // Re-fetch to restore state
    await fetchCategories()
  }
}

// Filters multiselect
const selectedFilters = computed({
  get: () => filters.value,
  set: () => {}
})

const onFilterAdded = async (newTag: string) => {
  try {
    const { data } = await $fetch<{ data: MenuFilter }>('/api/admin/menu-filters', {
      method: 'POST',
      body: { name: newTag },
    })
    filters.value.push(data)
  } catch (error) {
    console.error('Error creating filter:', error)
  }
}

const onFilterRemoved = async (removed: MenuFilter) => {
  try {
    await $fetch(`/api/admin/menu-filters/${removed.id}`, { method: 'DELETE' })
    filters.value = filters.value.filter(f => f.id !== removed.id)
  } catch (error: any) {
    const msg = error?.data?.message || 'Cannot delete filter'
    alert(msg)
    await fetchFilters()
  }
}

// Options editor modal
const showOptionsModal = ref(false)
const editedOptions = ref<MenuItemOptionGroup[]>([])

const openOptionsEditor = () => {
  editedOptions.value = parseOptions(editedItem.value.options as string | null | undefined).map(g => ({
    ...g,
    choices: g.choices.map(c => ({ ...c }))
  }))
  showOptionsModal.value = true
}

const addOptionGroup = () => {
  editedOptions.value.push({
    name: '',
    choices: [{ name: '' }],
  })
}

const removeOptionGroup = (index: number) => {
  editedOptions.value.splice(index, 1)
}

const addChoice = (groupIndex: number) => {
  editedOptions.value[groupIndex].choices.push({ name: '' })
}

const removeChoice = (groupIndex: number, choiceIndex: number) => {
  editedOptions.value[groupIndex].choices.splice(choiceIndex, 1)
}

const saveOptions = () => {
  // Clean up: remove empty groups and choices
  const cleaned = editedOptions.value
    .filter(g => g.name.trim() !== '')
    .map(g => ({
      name: g.name.trim(),
      choices: g.choices.filter(c => c.name.trim() !== '').map(c => ({
        name: c.name.trim(),
        ...(c.price && c.price > 0 ? { price: c.price } : {}),
        ...(c.default ? { default: true } : {}),
      })),
      ...(g.selectionRule && g.selectionRule.type && g.selectionRule.count > 0
        ? { selectionRule: { type: g.selectionRule.type, count: g.selectionRule.count } }
        : {}),
    }))
    .filter(g => g.choices.length > 0)

  editedItem.value.options = cleaned.length > 0 ? JSON.stringify(cleaned) : null
  showOptionsModal.value = false
}

const cancelOptionsEditor = () => {
  showOptionsModal.value = false
}

const getOptionsCount = (optionsJson?: string | null) => {
  const groups = parseOptions(optionsJson)
  return groups.length
}

definePageMeta({
  layout: 'dashboard'
})
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Menu</h1>
      <div class="mt-3 sm:mt-0 flex flex-wrap gap-3">
        <button
          @click="openEditModal(null)"
          class="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors"
        >
          Add Menu Item
        </button>
        <button
          @click="showManageModal = true"
          class="bg-white text-primary border border-primary px-4 py-2 rounded-md hover:bg-accent-light transition-colors"
        >
          Manage Categories &amp; Filters
        </button>
        <NuxtLink to="/admin" class="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors">
          Back to Dashboard
        </NuxtLink>
      </div>
    </div>

    <!-- Menu Items Grouped by Category -->
    <div class="space-y-8">
      <div v-for="group in groupedItems" :key="group.category?.id ?? 'uncategorized'">
        <h2 class="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
          {{ group.category?.name || 'Uncategorized' }}
          <span class="text-sm font-normal text-gray-500 ml-2">({{ group.items.length }} items)</span>
        </h2>

        <div v-if="group.items.length === 0" class="text-sm text-gray-400 italic mb-4">No items in this category.</div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="item in group.items" :key="item.id"
               class="bg-white p-6 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg cursor-pointer"
               :class="{'opacity-70': !item.available}"
               @click="openEditModal(item)"
          >
            <div class="relative mb-4">
              <div class="absolute top-0 right-0 p-2 z-10">
                <span v-if="!item.available" class="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded">Not Available</span>
                <span v-else class="bg-success-light text-success-dark text-xs font-medium px-2.5 py-0.5 rounded">Available</span>
              </div>
              <div
                v-if="item.hidden"
                class="h-48 w-full flex items-center justify-center bg-gray-50 rounded-md overflow-hidden"
              >
                Hidden. Won't be visible on website.
             </div>
              <div v-else class="h-48 w-full flex items-center justify-center bg-gray-50 rounded-md overflow-hidden">
                <img
                  :src="item.image"
                  :alt="item.name"
                  class="max-h-full max-w-full object-contain p-4 transition-transform duration-300 hover:scale-105"
                >
              </div>
            </div>

            <div>
              <h3 class="text-lg font-medium text-gray-900">{{ item.name }}</h3>
              <p class="text-sm text-gray-600 mb-3">{{ item.description }}</p>
              <div class="flex justify-between items-center">
                <span class="text-lg font-bold text-gray-900">${{ item.price.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Item Modal -->
    <div v-if="showEditModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity" aria-hidden="true">
          <div class="absolute inset-0 bg-gray-500/75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true"></span>&#8203;

        <div class="relative z-10 inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div class="space-y-4">
            <h3 class="text-lg font-medium leading-6 text-gray-900">
              {{ isNewProduct ? 'Add Menu Item' : 'Edit Menu Item' }}
            </h3>

            <div v-if="errorMessage" class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg flex items-start">
              <AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
              <p>{{ errorMessage }}</p>
            </div>

            <div>
              <label class="label">Name</label>
              <input type="text" v-model="editedItem.name" class="input">
            </div>

            <div>
              <label class="label">Short Name</label>
              <input type="text" v-model="editedItem.shortName" class="input">
            </div>

            <div>
              <label class="label">Description</label>
              <input type="text" v-model="editedItem.description" class="input">
            </div>

            <div>
              <label class="label">Category</label>
              <select v-model="editedItem.categoryId" class="input h-11">
                <option :value="undefined">Uncategorized</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>

            <div>
              <label class="label">Filters</label>
              <VueMultiselect
                v-model="editedItemFilters"
                :options="filters"
                :multiple="true"
                track-by="id"
                label="name"
                placeholder="Select filters..."
                :close-on-select="false"
              />
            </div>

            <div>
              <label class="label">Price</label>
              <input type="number" v-model="editedItem.price" step="0.01" class="input">
            </div>

            <div>
              <label class="label">Item Image</label>
              <div class="mt-2 flex items-center justify-center" v-if="editedItem.image">
                <div class="relative w-40 h-40 bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    :src="editedItem.image"
                    :alt="editedItem.name"
                    class="w-full h-full object-contain p-2"
                  >
                </div>
              </div>
              <div class="mt-2 flex justify-center">
                <input
                  type="file"
                  accept="image/*"
                  @change="handleImageChange"
                  class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-secondary-light file:text-white hover:file:bg-primary-light/90"
                >
              </div>
            </div>

            <div class="flex items-center">
              <input
                type="checkbox"
                v-model="editedItem.available"
                class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              >
              <label class="ml-2 text-sm text-gray-700">Available for Sale</label>
            </div>

            <!-- Availability Schedule -->
            <div v-show="editedItem.available" class="space-y-3 pl-6">
              <label class="text-xs font-medium text-gray-500 uppercase tracking-wide">Availability Schedule</label>
              <span class="isolate inline-flex rounded-md shadow-xs">
                <button
                  v-for="(pill, idx) in ([
                    { key: 'always', label: 'Always' },
                    { key: 'specificTime', label: 'Specific Time' },
                    { key: 'weekendsOnly', label: 'Weekends Only' },
                    { key: 'specificDays', label: 'Specific Days' },
                  ] as { key: SchedulePill; label: string }[])"
                  :key="pill.key"
                  type="button"
                  @click="togglePill(pill.key)"
                  :class="[
                    'relative inline-flex items-center px-3 py-2 text-sm font-semibold ring-1 ring-inset focus:z-10 transition-colors',
                    idx === 0 ? 'rounded-l-md' : '-ml-px',
                    idx === 3 ? 'rounded-r-md' : '',
                    activePills.has(pill.key)
                      ? 'bg-primary-light text-white ring-primary-light z-10'
                      : 'bg-white text-gray-700 ring-gray-300 hover:bg-gray-50'
                  ]"
                >
                  {{ pill.label }}
                </button>
              </span>

              <!-- Time range inputs -->
              <div v-if="activePills.has('specificTime')" class="flex items-center gap-3">
                <div>
                  <label class="text-xs text-gray-500">Start</label>
                  <input type="time" v-model="editedItem.availableStartTime" class="input !py-1.5 text-sm" />
                </div>
                <span class="text-gray-400 mt-4">to</span>
                <div>
                  <label class="text-xs text-gray-500">End</label>
                  <input type="time" v-model="editedItem.availableEndTime" class="input !py-1.5 text-sm" />
                </div>
              </div>

              <!-- Day selector button group -->
              <div v-if="activePills.has('specificDays')">
                <label class="text-xs text-gray-500 mb-1.5 block">Select days</label>
                <span class="isolate inline-flex rounded-md shadow-xs">
                  <button
                    v-for="(label, idx) in DAY_LABELS"
                    :key="idx"
                    type="button"
                    @click="toggleDay(idx)"
                    :class="[
                      'relative inline-flex items-center justify-center w-11 py-2 text-sm font-semibold ring-1 ring-inset focus:z-10 transition-colors',
                      idx === 0 ? 'rounded-l-md' : '-ml-px',
                      idx === 6 ? 'rounded-r-md' : '',
                      selectedDays.includes(idx)
                        ? 'bg-primary-light text-white ring-primary-light z-10'
                        : 'bg-white text-gray-700 ring-gray-300 hover:bg-gray-50'
                    ]"
                  >
                    {{ label }}
                  </button>
                </span>
              </div>
            </div>

            <div class="flex items-center">
              <input
                type="checkbox"
                v-model="editedItem.hidden"
                class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              >
              <label class="ml-2 text-sm text-gray-700">Hidden from customers</label>
            </div>
            <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
              <p class="text-sm text-yellow-700">
                Items marked as "Hidden from customers" will not be visible on the website. Keep seasonal items hidden when not selling.
              </p>
            </div>

            <!-- Options Editor Button -->
            <div>
              <button
                type="button"
                @click="openOptionsEditor"
                class="w-full inline-flex justify-center items-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Edit Customization Options
                <span v-if="getOptionsCount(editedItem.options as string)" class="ml-2 bg-primary text-white text-xs rounded-full px-2 py-0.5">
                  {{ getOptionsCount(editedItem.options as string) }} group{{ getOptionsCount(editedItem.options as string) > 1 ? 's' : '' }}
                </span>
              </button>
            </div>
          </div>

          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              @click="saveEditedItem"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:col-start-2 sm:text-sm"
            >
              Save Changes
            </button>
            <button
              @click="closeEditModal"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Options Editor Modal -->
    <div v-if="showOptionsModal" class="fixed inset-0 z-[60] overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity" aria-hidden="true">
          <div class="absolute inset-0 bg-gray-500/75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true"></span>&#8203;

        <div class="relative z-10 inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6">
          <h3 class="text-lg font-medium leading-6 text-gray-900 mb-4">
            Customization Options
          </h3>

          <div class="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
            <div
              v-for="(group, gIdx) in editedOptions"
              :key="gIdx"
              class="border border-gray-200 rounded-lg p-4"
            >
              <div class="flex items-center gap-3 mb-3">
                <input
                  v-model="group.name"
                  type="text"
                  placeholder="Group name (e.g. Salad Dressing)"
                  class="input flex-1"
                >
                <button
                  type="button"
                  @click="removeOptionGroup(gIdx)"
                  class="text-red-500 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              </div>

              <!-- Selection Rule -->
              <div class="flex items-center gap-3 mb-3">
                <label class="text-sm text-gray-600">Selection rule:</label>
                <select
                  :value="group.selectionRule?.type || ''"
                  @change="(e: Event) => {
                    const val = (e.target as HTMLSelectElement).value
                    if (val) {
                      group.selectionRule = { type: val as 'atleast' | 'atmost' | 'exactly', count: group.selectionRule?.count || 1 }
                    } else {
                      group.selectionRule = undefined
                    }
                  }"
                  class="input !w-auto h-9 text-sm"
                >
                  <option value="">None</option>
                  <option value="atleast">At Least</option>
                  <option value="atmost">At Most</option>
                  <option value="exactly">Exactly</option>
                </select>
                <input
                  v-if="group.selectionRule?.type"
                  v-model.number="group.selectionRule!.count"
                  type="number"
                  min="1"
                  class="input !w-20 h-9 text-sm"
                >
              </div>

              <!-- Choices -->
              <div class="space-y-2 ml-2">
                <div
                  v-for="(choice, cIdx) in group.choices"
                  :key="cIdx"
                  class="flex items-center gap-2"
                >
                  <input
                    v-model="choice.name"
                    type="text"
                    placeholder="Choice name"
                    class="input flex-1 !py-1.5 text-sm"
                  >
                  <input
                    v-model.number="choice.price"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    class="input !w-24 !py-1.5 text-sm"
                  >
                  <label class="flex items-center gap-1 text-xs text-gray-500 whitespace-nowrap">
                    <input
                      v-model="choice.default"
                      type="checkbox"
                      class="h-3.5 w-3.5 rounded border-gray-300 text-primary"
                    >
                    Default
                  </label>
                  <button
                    type="button"
                    @click="removeChoice(gIdx, cIdx)"
                    class="text-red-400 hover:text-red-600 text-xs"
                  >
                    &times;
                  </button>
                </div>
                <button
                  type="button"
                  @click="addChoice(gIdx)"
                  class="text-sm text-primary hover:text-primary-dark"
                >
                  + Add Choice
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            @click="addOptionGroup"
            class="mt-4 w-full inline-flex justify-center rounded-md border border-dashed border-gray-300 shadow-sm px-4 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            + Add Option Group
          </button>

          <div class="mt-5 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              @click="saveOptions"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary-dark focus:outline-none sm:col-start-2 sm:text-sm"
            >
              Save Options
            </button>
            <button
              @click="cancelOptionsEditor"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Manage Categories & Filters Modal -->
    <div v-if="showManageModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity" aria-hidden="true" @click="showManageModal = false">
          <div class="absolute inset-0 bg-gray-500/75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true"></span>&#8203;

        <div class="relative z-10 inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <h3 class="text-lg font-medium leading-6 text-gray-900 mb-1">
            Manage Categories &amp; Filters
          </h3>
          <p class="text-xs text-gray-500 mb-6">Type a name and press Enter to create. Click the × on a tag to delete.</p>

          <div class="space-y-6">
            <!-- Categories -->
            <div>
              <label class="label">Categories</label>
              <p class="text-xs text-gray-400 mb-2">Group menu items into sections (e.g. Appetizers, Mains, Desserts).</p>
              <VueMultiselect
                :model-value="selectedCategories"
                :options="categories"
                :multiple="true"
                :taggable="true"
                tag-placeholder="Press enter to create"
                placeholder="Type to add a category..."
                track-by="id"
                label="name"
                @tag="onCategoryAdded"
                @remove="onCategoryRemoved"
                :close-on-select="false"
              />
            </div>

            <!-- Filters -->
            <div>
              <label class="label">Filters</label>
              <p class="text-xs text-gray-400 mb-2">Dietary or tag labels customers can use to narrow the menu (e.g. Vegan, Gluten-Free).</p>
              <VueMultiselect
                :model-value="selectedFilters"
                :options="filters"
                :multiple="true"
                :taggable="true"
                tag-placeholder="Press enter to create"
                placeholder="Type to add a filter..."
                track-by="id"
                label="name"
                @tag="onFilterAdded"
                @remove="onFilterRemoved"
                :close-on-select="false"
              />
            </div>
          </div>

          <div class="mt-6">
            <button
              @click="showManageModal = false"
              class="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:text-sm"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
