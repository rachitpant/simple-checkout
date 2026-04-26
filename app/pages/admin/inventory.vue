<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import VueMultiselect from 'vue-multiselect'
import { AlertCircle, Copy } from 'lucide-vue-next'
import { useFloating, offset, arrow, flip, shift, autoUpdate } from '@floating-ui/vue'
import { useMenuStore } from '~/stores/menuStore'
import type { MenuItem, MenuCategory, MenuFilter, MenuItemTaxGroup, MenuItemOptionGroup, MenuItemOptionChoice } from '~~/types'
import { parseOptions } from '~/utils/optionUtils'

const menuStore = useMenuStore()

// Fetch inventory using useAsyncData
await useAsyncData(
  'inventory',
  () => menuStore.fetchInventory(),
  { server: true, lazy: false }
)

// Fetch categories
const categories = ref<MenuCategory[]>([])
const fetchCategories = async () => {
  try {
    const { data } = await $fetch<{ data: MenuCategory[] }>('/api/admin/menu-categories')
    categories.value = data
  }
  catch (error) {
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
  }
  catch (error) {
    console.error('Error fetching filters:', error)
  }
}
await fetchFilters()

// Fetch tax groups
const taxGroups = ref<MenuItemTaxGroup[]>([])
const fetchTaxGroups = async () => {
  try {
    const { data } = await $fetch<{ data: MenuItemTaxGroup[] }>('/api/admin/menu-item-tax-groups')
    taxGroups.value = data
  }
  catch (error) {
    console.error('Error fetching tax groups:', error)
  }
}
await fetchTaxGroups()

// Get all items
const items = computed(() => menuStore.getAllItems)

// Group items by category
const groupedItems = computed(() => {
  const groups: Array<{ category: MenuCategory | null, items: MenuItem[] }> = []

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
  }
  catch {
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
  }
  else {
    selectedItem.value = null
    editedItem.value = {
      name: '',
      shortName: '',
      price: 0,
      image: undefined,
      available: true,
      hidden: false,
      description: '',
      categoryId: categories.value.length > 0 ? categories.value[0].id : undefined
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
    if (!editedItem.value.name
      || !editedItem.value.image
      || typeof editedItem.value.price !== 'number'
      || editedItem.value.price <= 0
      || !Number.isFinite(editedItem.value.price)) {
      errorMessage.value = 'Please fill in all fields, ensure the item has an image, and enter a valid price greater than 0.'
      return
    }

    let savedItemId: number | undefined

    if (isNewProduct.value) {
      const addedItem = await menuStore.addItem(editedItem.value as MenuItem)
      savedItemId = addedItem.id
    }
    else if (selectedItem.value && editedItem.value) {
      await menuStore.updateItem(selectedItem.value.id, editedItem.value)
      savedItemId = selectedItem.value.id
    }

    // Save filter associations
    if (savedItemId) {
      await $fetch(`/api/admin/menu-items/${savedItemId}/filters`, {
        method: 'PUT',
        body: { filterIds: editedItemFilters.value.map(f => f.id) }
      })
    }

    showEditModal.value = false
    newImageUploaded.value = false
  }
  catch (error: any) {
    errorMessage.value = error.data?.message || error.message || 'An error occurred while saving the item'
  }
  finally {
    showEditModal.value = false
    newImageUploaded.value = false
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
    }
    catch (error) {
      console.error('Error deleting image:', error)
    }
  }

  showEditModal.value = false
  newImageUploaded.value = false
}

const duplicateItem = async (item: MenuItem) => {
  const isUrlImage = !!item.image?.startsWith('http')
  const imageNote = isUrlImage ? '' : '\n\nNote: the original uses an uploaded image — you\'ll need to add a new image before saving.'
  if (!confirm(`Duplicate "${item.name}"?${imageNote}\n\nThe copy will open in the edit form ready to save.`)) return

  selectedItem.value = null
  isNewProduct.value = true
  editedItem.value = {
    name: `Copy of ${item.name}`,
    shortName: item.shortName ?? undefined,
    description: item.description ?? undefined,
    price: item.price,
    image: isUrlImage ? item.image : undefined,
    categoryId: item.categoryId ?? undefined,
    taxGroupId: item.taxGroupId ?? undefined,
    sortOrder: item.sortOrder,
    available: item.available,
    hidden: item.hidden,
    availableStartTime: item.availableStartTime ?? undefined,
    availableEndTime: item.availableEndTime ?? undefined,
    availableDays: item.availableDays ?? undefined,
    options: item.options ?? undefined
  }

  await fetchItemFilters(item.id)
  initSchedulePills()
  showEditModal.value = true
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
    }
    catch (error) {
      console.error('Error uploading file:', error)
    }
  }
}

// Availability schedule pill logic
type SchedulePill = 'always' | 'specificTime' | 'weekendsOnly' | 'specificDays'

const schedulePills: { key: SchedulePill, label: string }[] = [
  { key: 'always', label: 'Always' },
  { key: 'specificTime', label: 'Specific Time' },
  { key: 'weekendsOnly', label: 'Weekends Only' },
  { key: 'specificDays', label: 'Specific Days' }
]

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
    }
    else {
      pills.add('specificDays')
    }
    selectedDays.value = days
  }
  else {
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
      }
      else {
        selectedDays.value = []
        editedItem.value.availableDays = null
      }
    }
    else {
      // Toggling off
      selectedDays.value = []
      editedItem.value.availableDays = null
    }
  }
  else if (pill === 'specificTime') {
    if (pills.has('specificTime')) {
      pills.delete('specificTime')
      editedItem.value.availableStartTime = null
      editedItem.value.availableEndTime = null
    }
    else {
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
  }
  else {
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

const closeManageModal = () => {
  showManageModal.value = false
  taxGroupError.value = ''
  editingTaxGroup.value = null
  editTaxGroupError.value = ''
}

// Tax group management
const taxGroupError = ref('')

const selectedTaxGroups = computed({
  get: () => taxGroups.value,
  set: () => {}
})

const onTaxGroupAdded = async (newTag: string) => {
  taxGroupError.value = ''
  try {
    const { data } = await $fetch<{ data: MenuItemTaxGroup }>('/api/admin/menu-item-tax-groups', {
      method: 'POST',
      body: { name: newTag.trim() }
    })
    taxGroups.value.push(data)
  }
  catch (error: any) {
    taxGroupError.value = error?.data?.message || 'Failed to create tax group'
  }
}

const taxGroupMultiselect = ref<InstanceType<typeof VueMultiselect> | null>(null)
const editingTaxGroup = ref<MenuItemTaxGroup | null>(null)
const editTaxGroupName = ref('')
const editTaxGroupDesc = ref('')
const editTaxGroupSaving = ref(false)
const editTaxGroupError = ref('')

const openEditTaxGroup = (grp: MenuItemTaxGroup) => {
  taxGroupMultiselect.value?.deactivate()
  editingTaxGroup.value = grp
  editTaxGroupName.value = grp.name
  editTaxGroupDesc.value = grp.description ?? ''
  editTaxGroupError.value = ''
}

const saveEditTaxGroup = async () => {
  if (!editingTaxGroup.value || !editTaxGroupName.value.trim()) return
  editTaxGroupSaving.value = true
  editTaxGroupError.value = ''
  try {
    const { data } = await $fetch<{ data: MenuItemTaxGroup }>(`/api/admin/menu-item-tax-groups/${editingTaxGroup.value.id}`, {
      method: 'PUT',
      body: { name: editTaxGroupName.value.trim(), description: editTaxGroupDesc.value.trim() || null }
    })
    const idx = taxGroups.value.findIndex(g => g.id === data.id)
    if (idx !== -1) taxGroups.value[idx] = data
    editingTaxGroup.value = null
  }
  catch (error: any) {
    editTaxGroupError.value = error?.data?.message || 'Failed to save'
  }
  finally {
    editTaxGroupSaving.value = false
  }
}

const onTaxGroupRemoved = async (removed: MenuItemTaxGroup) => {
  taxGroupError.value = ''
  try {
    await $fetch(`/api/admin/menu-item-tax-groups/${removed.id}`, { method: 'DELETE' })
    taxGroups.value = taxGroups.value.filter(g => g.id !== removed.id)
  }
  catch (error: any) {
    taxGroupError.value = error?.data?.message || 'Cannot delete tax group'
    await fetchTaxGroups()
  }
}

// Categories multiselect
const selectedCategories = computed({
  get: () => categories.value,
  set: () => {} // managed via add/remove handlers
})

const onCategoryAdded = async (newTag: string) => {
  try {
    const { data } = await $fetch<{ data: MenuCategory }>('/api/admin/menu-categories', {
      method: 'POST',
      body: { name: newTag }
    })
    categories.value.push(data)
  }
  catch (error) {
    console.error('Error creating category:', error)
  }
}

const onCategoryRemoved = async (removed: MenuCategory) => {
  try {
    await $fetch(`/api/admin/menu-categories/${removed.id}`, { method: 'DELETE' })
    categories.value = categories.value.filter(c => c.id !== removed.id)
  }
  catch (error: any) {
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
      body: { name: newTag }
    })
    filters.value.push(data)
  }
  catch (error) {
    console.error('Error creating filter:', error)
  }
}

const onFilterRemoved = async (removed: MenuFilter) => {
  try {
    await $fetch(`/api/admin/menu-filters/${removed.id}`, { method: 'DELETE' })
    filters.value = filters.value.filter(f => f.id !== removed.id)
  }
  catch (error: any) {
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
  // Show add-group popover for empty state, otherwise no tour
  if (editedOptions.value.length === 0 && !tourDismissed.value) {
    nextTick(() => {
      tourStep.value = 'add-group'
    })
  }
  else {
    tourStep.value = null
  }
}

const addOptionGroup = () => {
  const isFirst = editedOptions.value.length === 0
  editedOptions.value.push({
    name: '',
    choices: [{ name: '' }, { name: '' }]
  })
  // Start tour when adding the very first group
  if (isFirst) {
    nextTick(() => setTourStep('group-name'))
  }
}

const removeOptionGroup = (index: number) => {
  editedOptions.value.splice(index, 1)
}

const addChoice = (groupIndex: number) => {
  editedOptions.value[groupIndex].choices.push({ name: '' })
}

const removeChoice = (groupIndex: number, choiceIndex: number) => {
  const group = editedOptions.value[groupIndex]
  group.choices.splice(choiceIndex, 1)
  clampSelectionCount(group)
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
        ...(c.default ? { default: true } : {})
      })),
      ...(g.selectionRule && g.selectionRule.type && g.selectionRule.count > 0
        ? { selectionRule: { type: g.selectionRule.type, count: g.selectionRule.count } }
        : {})
    }))
    .filter(g => g.choices.length > 0)

  editedItem.value.options = cleaned.length > 0 ? JSON.stringify(cleaned) : null
  showOptionsModal.value = false
  clearTourTimer()
  tourStep.value = null
}

const cancelOptionsEditor = () => {
  showOptionsModal.value = false
  clearTourTimer()
  tourStep.value = null
}

const getOptionsCount = (optionsJson?: string | null) => {
  const groups = parseOptions(optionsJson)
  return groups.length
}

// Helper functions for Required/Optional toggle UI
const isGroupRequired = (group: MenuItemOptionGroup) => {
  return group.selectionRule?.type === 'exactly' || group.selectionRule?.type === 'atleast'
}

// Count non-blank modifiers in a group
const nonBlankCount = (group: MenuItemOptionGroup) => {
  return group.choices.filter(c => c.name.trim() !== '').length
}

// Max selectable limit: n-1 for required, n for optional
const maxLimit = (group: MenuItemOptionGroup) => {
  const n = nonBlankCount(group)
  return isGroupRequired(group) ? Math.max(n - 1, 1) : n
}

const toggleGroupRequired = (group: MenuItemOptionGroup, required: boolean) => {
  if (required) {
    group.selectionRule = { type: 'exactly', count: 1 }
  }
  else {
    group.selectionRule = undefined
  }
}

const toggleRequiredType = (group: MenuItemOptionGroup) => {
  if (!group.selectionRule) return
  const newType = group.selectionRule.type === 'exactly' ? 'atleast' : 'exactly'
  const max = maxLimit(group)
  group.selectionRule = { type: newType, count: Math.min(group.selectionRule.count, max) }
}

const setSelectionCount = (group: MenuItemOptionGroup, count: number) => {
  if (!group.selectionRule) {
    // Optional mode — set atmost
    if (count === 0) {
      group.selectionRule = undefined
    }
    else {
      group.selectionRule = { type: 'atmost', count }
    }
  }
  else {
    group.selectionRule = { ...group.selectionRule, count }
  }
}

// Clamp selection count when modifiers change
const clampSelectionCount = (group: MenuItemOptionGroup) => {
  if (!group.selectionRule) return
  const max = maxLimit(group)
  if (group.selectionRule.count > max) {
    group.selectionRule = { ...group.selectionRule, count: max }
  }
}

// ----- Guided Tour Popover -----
type TourStep = 'add-group' | 'group-name' | 'modifier-name' | 'price' | 'default' | null
// 'add-group' is a standalone hint, not part of the numbered guided steps
const GUIDED_STEPS: Exclude<TourStep, 'add-group' | null>[] = ['group-name', 'modifier-name', 'price', 'default']

const tourStep = ref<TourStep>(null)
const tourDismissed = ref(false)
const tourActive = computed(() => tourStep.value !== null && !tourDismissed.value)

// Whether to show the empty-state hint on the Add Modifier Group button
const showEmptyHint = computed(() => editedOptions.value.length === 0 && !tourDismissed.value && showOptionsModal.value)

// Function refs — set via :ref="(el) => ..." to reliably capture elements
const addGroupBtnRef = ref<HTMLElement | null>(null)
const groupNameRef = ref<HTMLElement | null>(null)
const modifierNameRef = ref<HTMLElement | null>(null)
const priceRef = ref<HTMLElement | null>(null)
const defaultRef = ref<HTMLElement | null>(null)
const tourArrowRef = ref<HTMLElement | null>(null)
const floatingRef = ref<HTMLElement | null>(null)

// Computed: which element to anchor to
const tourTarget = computed(() => {
  switch (tourStep.value) {
    case 'add-group': return addGroupBtnRef.value
    case 'group-name': return groupNameRef.value
    case 'modifier-name': return modifierNameRef.value
    case 'price': return priceRef.value
    case 'default': return defaultRef.value
    default: return null
  }
})

// Floating UI setup
const floating = useFloating(tourTarget, floatingRef, {
  placement: 'top',
  middleware: [offset(10), flip(), shift({ padding: 8 }), arrow({ element: tourArrowRef })],
  whileElementsMounted: autoUpdate
})

const tourMessage = computed(() => {
  switch (tourStep.value) {
    case 'add-group': return 'Click this button to get started. We will guide you through the process.'
    case 'group-name': return 'Start by adding a modifier group — like \'Choose a Size\' or \'Add Toppings\'.'
    case 'modifier-name': return 'Now add the choices your customers can pick from.'
    case 'price': return 'Set a price for any option that costs extra. Leave blank if this choice does not cost extra.'
    case 'default': return 'Check this if you want this option pre-selected for the customer.'
    default: return ''
  }
})

const tourStepNumber = computed(() => {
  if (!tourStep.value || tourStep.value === 'add-group') return 0
  const idx = GUIDED_STEPS.indexOf(tourStep.value)
  return idx >= 0 ? idx + 1 : 0
})

const tourStepLabel = computed(() => {
  return tourStepNumber.value > 0 ? `Step ${tourStepNumber.value} of ${GUIDED_STEPS.length}` : ''
})

const arrowStyle = computed(() => {
  const arrowData = floating.middlewareData.value.arrow
  const sideMap: Record<string, string> = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' }
  const side = floating.placement.value.split('-')[0] ?? 'top'
  const staticSide = sideMap[side] ?? 'bottom'
  const style: Record<string, string> = {}
  if (arrowData?.x != null) style.left = `${arrowData.x}px`
  if (arrowData?.y != null) style.top = `${arrowData.y}px`
  style[staticSide] = '-4px'
  return style
})

const dismissTour = () => {
  clearTourTimer()
  tourDismissed.value = true
  tourStep.value = null
}

const advanceTour = () => {
  if (tourDismissed.value || !tourStep.value) return
  if (tourStep.value === 'add-group') return // add-group is not part of the guided flow
  const idx = GUIDED_STEPS.indexOf(tourStep.value)
  const next = GUIDED_STEPS[idx + 1] ?? null
  if (next) {
    tourStep.value = next
  }
  else {
    dismissTour()
  }
}

let tourTimer: ReturnType<typeof setTimeout> | null = null

const clearTourTimer = () => {
  if (tourTimer) {
    clearTimeout(tourTimer)
    tourTimer = null
  }
}

const setTourStep = (step: TourStep) => {
  if (tourDismissed.value) return
  tourStep.value = step
}

const delayedSetTourStep = (step: TourStep, ms = 3800) => {
  clearTourTimer()
  tourTimer = setTimeout(() => {
    setTourStep(step)
  }, ms)
}

// Watch first group's name to advance from 'group-name' → 'modifier-name'
watch(
  () => editedOptions.value[0]?.name ?? '',
  (newName, oldName) => {
    if (tourStep.value === 'group-name' && (!oldName || oldName === '') && newName.trim() !== '') {
      delayedSetTourStep('modifier-name')
    }
  }
)

// Watch first modifier name to advance from 'modifier-name' → 'price'
watch(
  () => editedOptions.value[0]?.choices?.[0]?.name ?? '',
  (newName, oldName) => {
    if (tourStep.value === 'modifier-name' && (!oldName || oldName === '') && newName && newName.trim() !== '') {
      delayedSetTourStep('price')
    }
  }
)

// Watch first modifier price to advance from 'price' → 'default'
watch(
  () => editedOptions.value[0]?.choices?.[0]?.price ?? undefined,
  (newPrice, oldPrice) => {
    if (tourStep.value === 'price' && (oldPrice === undefined || oldPrice === 0) && newPrice && newPrice > 0) {
      delayedSetTourStep('default')
    }
  }
)

definePageMeta({
  layout: 'dashboard'
})
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">
        Menu
      </h1>
      <div class="mt-3 sm:mt-0 flex flex-wrap gap-3">
        <button
          class="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors"
          @click="openEditModal(null)"
        >
          Add Menu Item
        </button>
        <button
          class="bg-secondary-superlight text-primary border border-primary px-4 py-2 rounded-md hover:bg-accent-light transition-colors"
          @click="showManageModal = true"
        >
          Manage Categories &amp; Filters
        </button>
        <NuxtLink
          to="/admin"
          class="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
        >
          Back to Dashboard
        </NuxtLink>
      </div>
    </div>

    <!-- Menu Items Grouped by Category -->
    <div class="space-y-8">
      <div
        v-for="group in groupedItems"
        :key="group.category?.id ?? 'uncategorized'"
      >
        <h2 class="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
          {{ group.category?.name || 'Uncategorized' }}
          <span class="text-sm font-normal text-gray-500 ml-2">({{ group.items.length }} items)</span>
        </h2>

        <div
          v-if="group.items.length === 0"
          class="text-sm text-gray-400 italic mb-4"
        >
          No items in this category.
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="item in group.items"
            :key="item.id"
            class="bg-white p-6 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg cursor-pointer"
            :class="{ 'opacity-70': !item.available }"
            @click="openEditModal(item)"
          >
            <div class="relative mb-4">
              <div class="absolute top-0 right-0 p-2 z-10">
                <span
                  v-if="!item.available"
                  class="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded"
                >Not Available</span>
                <span
                  v-else
                  class="bg-success-light text-success-dark text-xs font-medium px-2.5 py-0.5 rounded"
                >Available</span>
              </div>
              <div class="absolute top-0 left-0 p-2 z-10 group">
                <button
                  class="p-1.5 rounded-md bg-white/80 hover:bg-white text-gray-400 hover:text-primary shadow-sm transition-colors"
                  title="Duplicate item"
                  @click.stop="duplicateItem(item)"
                >
                  <Copy class="w-3.5 h-3.5" />
                </button>
              </div>
              <div
                v-if="item.hidden"
                class="h-48 w-full flex items-center justify-center bg-gray-50 rounded-md overflow-hidden"
              >
                Hidden. Won't be visible on website.
              </div>
              <div
                v-else
                class="h-48 w-full flex items-center justify-center bg-gray-50 rounded-md overflow-hidden"
              >
                <img
                  :src="item.image"
                  :alt="item.name"
                  class="max-h-full max-w-full object-contain p-4 transition-transform duration-300 hover:scale-105"
                >
              </div>
            </div>

            <div>
              <h3 class="text-lg font-medium text-gray-900">
                {{ item.name }}
              </h3>
              <p class="text-sm text-gray-600 mb-3">
                {{ item.description }}
              </p>
              <div class="flex justify-between items-center">
                <span class="text-lg font-bold text-gray-900">${{ item.price.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Item Modal -->
    <div
      v-if="showEditModal"
      class="fixed inset-0 z-50 overflow-y-auto"
    >
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div
          class="fixed inset-0 transition-opacity"
          aria-hidden="true"
        >
          <div class="absolute inset-0 bg-gray-500/75" />
        </div>

        <span
          class="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        />&#8203;

        <div class="relative z-10 inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div class="space-y-4">
            <h3 class="text-lg font-medium leading-6 text-gray-900">
              {{ isNewProduct ? 'Add Menu Item' : 'Edit Menu Item' }}
            </h3>

            <div
              v-if="errorMessage"
              class="mb-6 bg-red-50 text-red-600 p-4 rounded-lg flex items-start"
            >
              <AlertCircle class="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
              <p>{{ errorMessage }}</p>
            </div>

            <div>
              <label class="label">Name</label>
              <input
                v-model="editedItem.name"
                type="text"
                class="input"
              >
            </div>

            <div>
              <label class="label">Short Name</label>
              <input
                v-model="editedItem.shortName"
                type="text"
                class="input"
              >
            </div>

            <div>
              <label class="label">Description</label>
              <input
                v-model="editedItem.description"
                type="text"
                class="input"
              >
            </div>

            <div>
              <label class="label">Category</label>
              <select
                v-model="editedItem.categoryId"
                class="input h-11"
              >
                <option :value="undefined">
                  Uncategorized
                </option>
                <option
                  v-for="cat in categories"
                  :key="cat.id"
                  :value="cat.id"
                >
                  {{ cat.name }}
                </option>
              </select>
            </div>

            <div>
              <label class="label">Tax Group</label>
              <select
                v-model="editedItem.taxGroupId"
                class="input h-11"
              >
                <option :value="null">
                  — None —
                </option>
                <option
                  v-for="grp in taxGroups"
                  :key="grp.id"
                  :value="grp.id"
                >
                  {{ grp.name }}
                </option>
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
              <input
                v-model="editedItem.price"
                type="number"
                step="0.01"
                class="input"
              >
            </div>

            <div>
              <label class="label">Item Image</label>
              <div
                v-if="editedItem.image"
                class="mt-2 flex items-center justify-center"
              >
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
                  class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-secondary-light file:text-white hover:file:bg-primary-light/90"
                  @change="handleImageChange"
                >
              </div>
            </div>

            <div class="flex items-center">
              <input
                v-model="editedItem.available"
                type="checkbox"
                class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              >
              <label class="ml-2 text-sm text-gray-700">Available for Sale</label>
            </div>

            <!-- Availability Schedule -->
            <div
              v-show="editedItem.available"
              class="space-y-3 pl-6"
            >
              <label class="text-xs font-medium text-gray-500 uppercase tracking-wide">Availability Schedule</label>
              <span class="isolate inline-flex rounded-md shadow-xs">
                <button
                  v-for="(pill, idx) in schedulePills"
                  :key="pill.key"
                  type="button"
                  :class="[
                    'relative inline-flex items-center px-3 py-2 text-sm font-semibold ring-1 ring-inset focus:z-10 transition-colors',
                    idx === 0 ? 'rounded-l-md' : '-ml-px',
                    idx === 3 ? 'rounded-r-md' : '',
                    activePills.has(pill.key)
                      ? 'bg-primary-light text-white ring-primary-light z-10'
                      : 'bg-white text-gray-700 ring-gray-300 hover:bg-gray-50'
                  ]"
                  @click="togglePill(pill.key)"
                >
                  {{ pill.label }}
                </button>
              </span>

              <!-- Time range inputs -->
              <div
                v-if="activePills.has('specificTime')"
                class="flex items-center gap-3"
              >
                <div>
                  <label class="text-xs text-gray-500">Start</label>
                  <input
                    v-model="editedItem.availableStartTime"
                    type="time"
                    class="input !py-1.5 text-sm"
                  >
                </div>
                <span class="text-gray-400 mt-4">to</span>
                <div>
                  <label class="text-xs text-gray-500">End</label>
                  <input
                    v-model="editedItem.availableEndTime"
                    type="time"
                    class="input !py-1.5 text-sm"
                  >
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
                    :class="[
                      'relative inline-flex items-center justify-center w-11 py-2 text-sm font-semibold ring-1 ring-inset focus:z-10 transition-colors',
                      idx === 0 ? 'rounded-l-md' : '-ml-px',
                      idx === 6 ? 'rounded-r-md' : '',
                      selectedDays.includes(idx)
                        ? 'bg-primary-light text-white ring-primary-light z-10'
                        : 'bg-white text-gray-700 ring-gray-300 hover:bg-gray-50'
                    ]"
                    @click="toggleDay(idx)"
                  >
                    {{ label }}
                  </button>
                </span>
              </div>
            </div>

            <div class="flex items-center">
              <input
                v-model="editedItem.hidden"
                type="checkbox"
                class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              >
              <label class="ml-2 text-sm text-gray-700">Hidden from customers</label>
            </div>
            <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
              <p class="text-sm text-yellow-700">
                Items marked as "Hidden from customers" will not be visible on the website. Keep seasonal items hidden when not selling.
              </p>
            </div>

            <!-- Modifier Groups Button -->
            <div class="border-t pt-4">
              <button
                type="button"
                class="w-full inline-flex justify-between items-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
                @click="openOptionsEditor"
              >
                <span class="inline-flex items-center gap-2">
                  <svg
                    class="w-4 h-4 text-gray-500"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                  ><path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"
                  /></svg>
                  Modifier Groups
                </span>
                <span
                  v-if="getOptionsCount(editedItem.options as string)"
                  class="bg-primary/10 text-primary text-xs font-medium rounded-full px-2 py-0.5"
                >
                  {{ getOptionsCount(editedItem.options as string) }} group{{ getOptionsCount(editedItem.options as string) > 1 ? 's' : '' }}
                </span>
                <span
                  v-else
                  class="text-xs text-gray-400"
                >None configured</span>
              </button>
            </div>
          </div>

          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:col-start-2 sm:text-sm"
              @click="saveEditedItem"
            >
              Save Changes
            </button>
            <button
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:col-start-1 sm:text-sm"
              @click="closeEditModal"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Options Editor Modal -->
    <div
      v-if="showOptionsModal"
      class="fixed inset-0 z-[60] overflow-y-auto"
    >
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div
          class="fixed inset-0 transition-opacity"
          aria-hidden="true"
        >
          <div class="absolute inset-0 bg-gray-500/75" />
        </div>

        <span
          class="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        />&#8203;

        <div class="relative z-10 inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6">
          <div class="mb-4">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-medium leading-6 text-gray-900">
                Modifier Groups
              </h3>
              <span
                v-if="editedItem.name"
                class="text-sm text-gray-500"
              >{{ editedItem.name }}</span>
            </div>
            <p class="mt-1 text-sm text-gray-500">
              Let customers customize this item. Each group offers a set of choices (e.g. "Choose a Size" or "Add Toppings").
            </p>
          </div>

          <div class="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
            <!-- Empty State -->
            <div
              v-if="editedOptions.length === 0"
              class="text-center py-8"
            >
              <div class="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                <svg
                  class="w-6 h-6 text-gray-400"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                ><path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"
                /></svg>
              </div>
              <h4 class="text-sm font-medium text-gray-900 mb-1">
                No modifier groups yet
              </h4>
              <p class="text-sm text-gray-500 mb-2">
                Modifier groups let customers choose options like size, toppings, or sides.
              </p>
              <p class="text-xs text-gray-400">
                Example: A "Choose Size" group with Small, Medium, and Large.
              </p>
            </div>

            <div
              v-for="(group, gIdx) in editedOptions"
              :key="gIdx"
              class="border border-gray-200 rounded-lg p-4"
            >
              <!-- Group Header -->
              <div class="flex items-center gap-3 mb-3">
                <span class="text-sm font-medium text-gray-400">{{ gIdx + 1 }}.</span>
                <input
                  :ref="(el) => { if (gIdx === 0) groupNameRef = el as HTMLElement }"
                  v-model="group.name"
                  type="text"
                  placeholder="e.g. Choose a Size, Add Toppings, Pick a Side"
                  class="input flex-1"
                >
                <button
                  type="button"
                  class="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                  title="Remove this modifier group"
                  @click="removeOptionGroup(gIdx)"
                >
                  <svg
                    class="w-4 h-4"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                  ><path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                  /></svg>
                </button>
              </div>

              <!-- Required/Optional Toggle + Selection Rule -->
              <div class="flex flex-wrap items-center gap-3 mb-3 bg-gray-50 rounded-md px-3 py-2">
                <label class="inline-flex items-center gap-2 cursor-pointer">
                  <div class="relative">
                    <input
                      type="checkbox"
                      :checked="isGroupRequired(group)"
                      class="sr-only peer"
                      @change="toggleGroupRequired(group, ($event.target as HTMLInputElement).checked)"
                    >
                    <div class="w-9 h-5 bg-gray-300 peer-checked:bg-primary rounded-full transition-colors" />
                    <div class="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4" />
                  </div>
                  <span :class="isGroupRequired(group) ? 'text-sm font-medium text-gray-900' : 'text-sm text-gray-500'">
                    {{ isGroupRequired(group) ? 'Required' : 'Optional' }}
                  </span>
                </label>

                <div class="w-px h-5 bg-gray-300" />

                <!-- Optional: "Allow customer to select up to" + dropdown -->
                <div
                  v-if="!isGroupRequired(group)"
                  class="flex items-center gap-1.5 text-sm text-gray-600"
                >
                  <span class="text-xs text-gray-500 whitespace-nowrap">Allow customer to select up to</span>
                  <select
                    :value="group.selectionRule?.count || 0"
                    class="input !w-auto h-8 text-sm !py-0"
                    @change="setSelectionCount(group, parseInt(($event.target as HTMLSelectElement).value))"
                  >
                    <option :value="0">
                      no limit
                    </option>
                    <option
                      v-for="n in maxLimit(group)"
                      :key="n"
                      :value="n"
                    >
                      {{ n }}
                    </option>
                  </select>
                </div>

                <!-- Required: "Require customer to select" + toggle link + dropdown -->
                <div
                  v-else
                  class="flex items-center gap-1.5 text-sm text-gray-600"
                >
                  <span class="text-xs text-gray-500 whitespace-nowrap">Require customer to select</span>
                  <button
                    type="button"
                    class="text-xs font-medium text-primary hover:text-primary-dark underline decoration-dotted underline-offset-2 whitespace-nowrap"
                    title="Click to toggle between 'at least' and 'exactly'"
                    @click="toggleRequiredType(group)"
                  >
                    {{ group.selectionRule?.type === 'atleast' ? 'at least' : 'exactly' }}
                  </button>
                  <select
                    :value="group.selectionRule?.count || 1"
                    class="input !w-auto h-8 text-sm !py-0"
                    @change="setSelectionCount(group, parseInt(($event.target as HTMLSelectElement).value))"
                  >
                    <option
                      v-for="n in maxLimit(group)"
                      :key="n"
                      :value="n"
                    >
                      {{ n }}
                    </option>
                  </select>
                </div>
              </div>

              <!-- Modifiers (Choices) -->
              <div class="space-y-2 ml-2">
                <label class="text-xs font-medium text-gray-400 uppercase tracking-wide">Modifiers</label>
                <div
                  v-for="(choice, cIdx) in group.choices"
                  :key="cIdx"
                  class="flex items-center gap-2"
                >
                  <input
                    :ref="(el) => { if (gIdx === 0 && cIdx === 0) modifierNameRef = el as HTMLElement }"
                    v-model="choice.name"
                    type="text"
                    :placeholder="cIdx === 0 ? 'e.g. Small' : cIdx === 1 ? 'e.g. Medium' : 'Modifier name'"
                    class="input flex-1 !py-1.5 text-sm"
                    @input="clampSelectionCount(group)"
                  >
                  <div
                    :ref="(el) => { if (gIdx === 0 && cIdx === 0) priceRef = el as HTMLElement }"
                    class="relative"
                  >
                    <span class="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none">$</span>
                    <input
                      v-model.number="choice.price"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      title="Extra charge added to base price"
                      class="input !w-24 !py-1.5 text-sm !pl-6"
                    >
                  </div>
                  <label
                    :ref="(el) => { if (gIdx === 0 && cIdx === 0) defaultRef = el as HTMLElement }"
                    class="flex items-center gap-1 text-xs text-gray-500 whitespace-nowrap"
                    title="Automatically selected when customer opens this group"
                  >
                    <input
                      v-model="choice.default"
                      type="checkbox"
                      class="h-3.5 w-3.5 rounded border-gray-300 text-primary"
                    >
                    Pre-selected
                  </label>
                  <button
                    type="button"
                    class="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                    title="Remove this modifier"
                    @click="removeChoice(gIdx, cIdx)"
                  >
                    <svg
                      class="w-4 h-4"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke-width="1.5"
                      stroke="currentColor"
                    ><path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                    /></svg>
                  </button>
                </div>
                <button
                  type="button"
                  class="text-sm text-primary hover:text-primary-dark"
                  @click="addChoice(gIdx)"
                >
                  + Add Modifier
                </button>
              </div>
            </div>
          </div>

          <div class="mt-4">
            <button
              ref="addGroupBtnRef"
              type="button"
              class="w-full inline-flex justify-center items-center gap-1.5 rounded-md border border-dashed border-gray-300 shadow-sm px-4 py-2 bg-white text-sm font-medium text-gray-700 hover:border-primary hover:text-primary transition-colors"
              @click="addOptionGroup"
            >
              <svg
                class="w-4 h-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="2"
                stroke="currentColor"
              ><path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M12 4.5v15m7.5-7.5h-15"
              /></svg>
              Add Modifier Group
            </button>
            <p
              v-if="showEmptyHint"
              class="text-center text-xs text-gray-400 mt-2"
            >
              Click here to get started — you won't break anything.
            </p>
          </div>

          <div class="mt-5 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary-dark focus:outline-none sm:col-start-2 sm:text-sm"
              @click="saveOptions"
            >
              Save Modifiers
            </button>
            <button
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:col-start-1 sm:text-sm"
              @click="cancelOptionsEditor"
            >
              Cancel
            </button>
          </div>

          <!-- Guided Tour Popover -->
          <div
            v-if="tourActive"
            ref="floatingRef"
            :style="floating.floatingStyles.value"
            class="absolute z-20 w-64 bg-gray-900 text-white text-sm rounded-lg shadow-lg p-3"
          >
            <div
              ref="tourArrowRef"
              class="absolute w-2 h-2 bg-gray-900 rotate-45"
              :style="arrowStyle"
            />
            <p :class="tourStep === 'add-group' ? '' : 'mb-2'">
              {{ tourMessage }}
            </p>
            <!-- Guided steps footer (not shown for the standalone add-group hint) -->
            <div
              v-if="tourStep !== 'add-group'"
              class="flex items-center justify-between"
            >
              <span class="text-xs text-gray-400">{{ tourStepLabel }}</span>
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  class="text-xs text-gray-400 hover:text-white transition-colors"
                  @click="dismissTour"
                >
                  Skip
                </button>
                <button
                  type="button"
                  class="text-xs text-primary-light hover:text-white transition-colors font-medium"
                  @click="advanceTour"
                >
                  {{ tourStepNumber === GUIDED_STEPS.length ? 'Done' : 'Next' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Manage Categories & Filters Modal -->
    <div
      v-if="showManageModal"
      class="fixed inset-0 z-50 overflow-y-auto"
    >
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div
          class="fixed inset-0 transition-opacity"
          aria-hidden="true"
          @click="closeManageModal"
        >
          <div class="absolute inset-0 bg-gray-500/75" />
        </div>

        <span
          class="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        />&#8203;

        <div class="relative z-10 inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <h3 class="text-lg font-medium leading-6 text-gray-900 mb-1">
            Manage Categories &amp; Filters
          </h3>
          <p class="text-xs text-gray-500 mb-6">
            Type a name and press Enter to create. Click the × on a tag to delete.
          </p>

          <div class="space-y-6">
            <!-- Categories -->
            <div>
              <label class="label">Categories</label>
              <p class="text-xs text-gray-400 mb-2">
                Group menu items into sections (e.g. Appetizers, Mains, Desserts).
              </p>
              <VueMultiselect
                :model-value="selectedCategories"
                :options="categories"
                :multiple="true"
                :taggable="true"
                tag-placeholder="Press enter to create"
                placeholder="Type to add a category..."
                track-by="id"
                label="name"
                :close-on-select="false"
                @tag="onCategoryAdded"
                @remove="onCategoryRemoved"
              />
            </div>

            <!-- Filters -->
            <div>
              <label class="label">Filters</label>
              <p class="text-xs text-gray-400 mb-2">
                Dietary or tag labels customers can use to narrow the menu (e.g. Vegan, Gluten-Free).
              </p>
              <VueMultiselect
                :model-value="selectedFilters"
                :options="filters"
                :multiple="true"
                :taggable="true"
                tag-placeholder="Press enter to create"
                placeholder="Type to add a filter..."
                track-by="id"
                label="name"
                :close-on-select="false"
                @tag="onFilterAdded"
                @remove="onFilterRemoved"
              />
            </div>

            <!-- Tax Groups -->
            <div>
              <label class="label">Item Tax Groups</label>
              <p class="text-xs text-gray-400 mb-2">
                Group menu items by tax type (e.g. Alcoholic Beverages, Prepared Hot Food). Assign to items in the item editor.
              </p>
              <VueMultiselect
                ref="taxGroupMultiselect"
                :model-value="selectedTaxGroups"
                :options="taxGroups"
                :multiple="true"
                :taggable="true"
                tag-placeholder="Press enter to create"
                placeholder="Type to add a tax group..."
                track-by="id"
                label="name"
                :close-on-select="false"
                @tag="onTaxGroupAdded"
                @remove="onTaxGroupRemoved"
              >
                <template #tag="{ option, remove }">
                  <span class="multiselect__tag">
                    <span
                      class="cursor-pointer hover:underline"
                      @mousedown.stop
                      @click.stop="openEditTaxGroup(option)"
                    >{{ option.name }}</span>
                    <i
                      aria-hidden="true"
                      tabindex="1"
                      class="multiselect__tag-icon"
                      @click.stop="remove(option)"
                    />
                  </span>
                </template>
              </VueMultiselect>
              <p
                v-if="taxGroupError"
                class="text-xs text-red-600 mt-1"
              >
                {{ taxGroupError }}
              </p>

              <!-- Edit Tax Group popup -->
              <div
                v-if="editingTaxGroup"
                class="fixed inset-0 z-[60] flex items-center justify-center"
                @click.self="editingTaxGroup = null"
              >
                <div class="absolute inset-0 bg-gray-500/75" />
                <div class="relative z-10 bg-white rounded-lg shadow-xl p-6 w-full max-w-sm mx-4">
                  <h4 class="text-base font-semibold text-gray-900 mb-4">
                    Edit Tax Group
                  </h4>
                  <div class="space-y-3">
                    <div>
                      <label class="label">Name</label>
                      <input
                        v-model="editTaxGroupName"
                        type="text"
                        class="input"
                        @keydown.enter.prevent="saveEditTaxGroup"
                      >
                    </div>
                    <div>
                      <label class="label">Description <span class="text-gray-400 font-normal">(optional)</span></label>
                      <input
                        v-model="editTaxGroupDesc"
                        type="text"
                        class="input"
                        @keydown.enter.prevent="saveEditTaxGroup"
                      >
                    </div>
                    <p
                      v-if="editTaxGroupError"
                      class="text-xs text-red-600"
                    >
                      {{ editTaxGroupError }}
                    </p>
                  </div>
                  <div class="flex gap-2 mt-5">
                    <button
                      class="btn-primary flex-1"
                      :disabled="editTaxGroupSaving || !editTaxGroupName.trim()"
                      @click="saveEditTaxGroup"
                    >
                      {{ editTaxGroupSaving ? 'Saving…' : 'Save' }}
                    </button>
                    <button
                      class="flex-1 px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
                      @click="editingTaxGroup = null"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-6">
            <button
              class="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:text-sm"
              @click="closeManageModal"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
