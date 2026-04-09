<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useCouponStore } from '~/stores/couponStore'
import type { Coupon, DiscountType } from '~~/types'

definePageMeta({
  layout: 'dashboard'
})

const couponStore = useCouponStore()

// Filters
const statusFilter = ref<'all' | 'active' | 'inactive' | 'expired'>('all')
const searchQuery = ref('')

// Modal states
const showCreateModal = ref(false)
const showEditModal = ref(false)
const createError = ref('')
const selectedCoupon = ref<Coupon | null>(null)

// Form data for creating new coupon
const newCoupon = ref({
  code: '',
  discountType: 'percentage' as DiscountType,
  percentageDiscount: undefined as number | undefined,
  maxDiscountAmount: undefined as number | undefined,
  flatDiscountAmount: undefined as number | undefined,
  minimumAmount: undefined as number | undefined,
  validUntil: '',
  isActive: true,
  usageLimit: undefined as number | undefined
})

// Form data for editing coupon
const editCoupon = ref({
  validUntil: '',
  isActive: true
})

// Helper function to format date for datetime-local input
const formatDateForInput = (dateValue: string | Date | null | undefined): string => {
  if (!dateValue) return ''

  try {
    const date = dateValue instanceof Date ? dateValue : new Date(dateValue)
    // Format for datetime-local input (YYYY-MM-DDTHH:mm)
    return date.toISOString().slice(0, 16)
  }
  catch {
    return ''
  }
}

// Computed filtered coupons
const filteredCoupons = computed(() => {
  let coupons = couponStore.getAllCoupons

  // Filter by status
  if (statusFilter.value === 'active') {
    coupons = coupons.filter(coupon => coupon.isActive && !couponStore.isCouponExpired(coupon))
  }
  else if (statusFilter.value === 'inactive') {
    coupons = coupons.filter(coupon => !coupon.isActive)
  }
  else if (statusFilter.value === 'expired') {
    coupons = coupons.filter(coupon => couponStore.isCouponExpired(coupon))
  }

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    coupons = coupons.filter(coupon =>
      coupon.code.toLowerCase().includes(query)
    )
  }

  return coupons
})

const hasExpiredOrInactive = computed(() => {
  return filteredCoupons.value.some(c => !c.isActive || couponStore.isCouponExpired(c))
})

// Reset create form
const resetCreateForm = () => {
  newCoupon.value = {
    code: '',
    discountType: 'percentage',
    percentageDiscount: undefined,
    maxDiscountAmount: undefined,
    flatDiscountAmount: undefined,
    minimumAmount: undefined,
    validUntil: '',
    isActive: true,
    usageLimit: undefined
  }
}

// Open create modal
const openCreateModal = () => {
  resetCreateForm()
  showCreateModal.value = true
}

// Create coupon
const createCoupon = async () => {
  createError.value = ''
  try {
    const couponData = {
      ...newCoupon.value,
      // Convert empty string to undefined for validUntil
      validUntil: newCoupon.value.validUntil || undefined
    }

    await couponStore.createCoupon(couponData)
    showCreateModal.value = false
    resetCreateForm()
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    createError.value = err.data?.message || err.message || 'Failed to create coupon'
  }
}

// Open edit modal
const openEditModal = (coupon: Coupon) => {
  selectedCoupon.value = coupon
  editCoupon.value = {
    validUntil: formatDateForInput(coupon.validUntil),
    isActive: coupon.isActive
  }
  showEditModal.value = true
}

// Update coupon
const updateCoupon = async () => {
  if (!selectedCoupon.value) return

  try {
    const updateData = {
      ...editCoupon.value,
      // Convert empty string to undefined for validUntil
      validUntil: editCoupon.value.validUntil || undefined
    }

    await couponStore.updateCoupon(selectedCoupon.value.id, updateData)
    showEditModal.value = false
    selectedCoupon.value = null
  }
  catch (error) {
    console.error('Failed to update coupon:', error)
  }
}

// Get status badge class
const getStatusBadgeClass = (coupon: Coupon) => {
  if (couponStore.isCouponExpired(coupon)) {
    return 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800'
  }
  else if (coupon.isActive) {
    return 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success-light text-success-dark'
  }
  else {
    return 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800'
  }
}

// Get status text
const getStatusText = (coupon: Coupon) => {
  if (couponStore.isCouponExpired(coupon)) {
    return 'Expired'
  }
  else if (coupon.isActive) {
    return 'Active'
  }
  else {
    return 'Inactive'
  }
}

// Get usage percentage
const getUsagePercentage = (coupon: Coupon) => {
  if (!coupon.usageLimit) return 0
  return Math.min((coupon.usageCount / coupon.usageLimit) * 100, 100)
}

// Load coupons on mount
onMounted(() => {
  couponStore.fetchCoupons()
})
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">
        Coupons
      </h1>
      <div class="mt-3 sm:mt-0 space-x-4">
        <button
          class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          @click="openCreateModal"
        >
          Create Coupon
        </button>
        <NuxtLink
          to="/admin"
          class="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
        >
          Back to Dashboard
        </NuxtLink>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white shadow rounded-lg p-6 mb-6">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              All Coupons
            </option>
            <option value="active">
              Active
            </option>
            <option value="inactive">
              Inactive
            </option>
            <option value="expired">
              Expired
            </option>
          </select>
        </div>

        <div>
          <label
            for="searchCoupon"
            class="label"
          >Search</label>
          <input
            id="searchCoupon"
            v-model="searchQuery"
            type="text"
            placeholder="Search by coupon code"
            class="input"
          >
        </div>
      </div>
    </div>

    <!-- Reuse tip -->
    <div
      v-if="hasExpiredOrInactive"
      class="mb-4 p-3 bg-secondary-superlight border border-secondary-light rounded-md text-sm text-secondary-dark"
    >
      You can reactivate expired or inactive coupons by editing them — update the expiry date and mark as active instead of creating new ones.
    </div>

    <!-- Coupons Table -->
    <div class="bg-white shadow rounded-lg overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Code
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Discount
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Min Amount
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Usage
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Valid Until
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
            <tr
              v-for="coupon in filteredCoupons"
              :key="coupon.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded inline-block">
                  {{ coupon.code }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">
                  {{ couponStore.getDiscountDisplay(coupon) }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">
                  {{ coupon.minimumAmount ? `$${coupon.minimumAmount.toFixed(2)}` : 'None' }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">
                  {{ coupon.usageCount }}{{ coupon.usageLimit ? `/${coupon.usageLimit}` : '' }}
                  <div
                    v-if="coupon.usageLimit"
                    class="w-full bg-gray-200 rounded-full h-2 mt-1"
                  >
                    <div
                      class="bg-primary h-2 rounded-full"
                      :style="{ width: `${getUsagePercentage(coupon)}%` }"
                    />
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">
                  {{ coupon.validUntil ? couponStore.formatDate(coupon.validUntil) : 'No expiry' }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="getStatusBadgeClass(coupon)">
                  {{ getStatusText(coupon) }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button
                  class="text-primary hover:text-primary-dark mr-3"
                  @click="openEditModal(coupon)"
                >
                  Edit
                </button>
              </td>
            </tr>
            <tr v-if="filteredCoupons.length === 0">
              <td
                colspan="7"
                class="px-6 py-4 text-center text-gray-500"
              >
                <div v-if="couponStore.loading">
                  Loading coupons...
                </div>
                <div v-else>
                  No coupons found
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create Coupon Modal -->
    <div
      v-if="showCreateModal"
      class="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full z-50"
    >
      <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div class="mt-3">
          <h3 class="text-lg font-medium text-gray-900 mb-4">
            Create New Coupon
          </h3>

          <form
            class="space-y-4"
            @submit.prevent="createCoupon"
          >
            <!-- Coupon Code -->
            <div>
              <label class="label">Coupon Code</label>
              <input
                v-model="newCoupon.code"
                type="text"
                required
                placeholder="e.g., SAVE20"
                class="input uppercase"
                @input="newCoupon.code = newCoupon.code.toUpperCase()"
              >
            </div>

            <!-- Discount Type -->
            <div>
              <label class="label">Discount Type</label>
              <select
                v-model="newCoupon.discountType"
                class="input h-11"
              >
                <option value="percentage">
                  Percentage
                </option>
                <option value="flat">
                  Flat Amount
                </option>
              </select>
            </div>

            <!-- Percentage Discount -->
            <div
              v-if="newCoupon.discountType === 'percentage'"
              class="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div>
                <label class="label">Percentage Discount (%)</label>
                <input
                  v-model.number="newCoupon.percentageDiscount"
                  type="number"
                  min="1"
                  max="100"
                  required
                  placeholder="20"
                  class="input"
                >
              </div>
              <div>
                <label class="label">Max Discount Amount ($)</label>
                <input
                  v-model.number="newCoupon.maxDiscountAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="50.00"
                  class="input"
                >
                <p class="mt-1 text-sm text-gray-500">
                  Leave empty for no maximum discount limit
                </p>
              </div>
            </div>

            <!-- Flat Discount -->
            <div v-if="newCoupon.discountType === 'flat'">
              <label class="label">Flat Discount Amount ($)</label>
              <input
                v-model.number="newCoupon.flatDiscountAmount"
                type="number"
                min="0"
                step="0.01"
                required
                placeholder="10.00"
                class="input"
              >
            </div>

            <!-- Minimum Amount -->
            <div>
              <label class="label">Minimum Order Amount ($)</label>
              <input
                v-model.number="newCoupon.minimumAmount"
                type="number"
                min="0"
                step="0.01"
                placeholder="25.00"
                class="input"
              >
              <p class="mt-1 text-sm text-gray-500">
                Leave empty for no minimum order requirement
              </p>
            </div>

            <!-- Usage Limit -->
            <div>
              <label class="label">Usage Limit</label>
              <input
                v-model.number="newCoupon.usageLimit"
                type="number"
                min="1"
                placeholder="100"
                class="input"
              >
              <p class="mt-1 text-sm text-gray-500">
                Leave empty for unlimited usage
              </p>
            </div>

            <!-- Valid Until -->
            <div>
              <label class="label">Valid Until</label>
              <div class="flex items-center mb-2">
                <input
                  id="create-no-expiry"
                  type="checkbox"
                  :checked="!newCoupon.validUntil"
                  class="focus:ring-primary h-4 w-4 text-primary border-gray-300 rounded"
                  @change="newCoupon.validUntil = ($event.target as HTMLInputElement).checked ? '' : new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)"
                >
                <label
                  for="create-no-expiry"
                  class="ml-2 block text-sm text-gray-500"
                >No expiry date</label>
              </div>
              <input
                v-if="newCoupon.validUntil"
                v-model="newCoupon.validUntil"
                type="datetime-local"
                class="input"
              >
            </div>

            <!-- Is Active -->
            <div class="flex items-center">
              <input
                v-model="newCoupon.isActive"
                type="checkbox"
                class="focus:ring-primary h-4 w-4 text-primary border-gray-300 rounded"
              >
              <label class="ml-2 block text-sm text-gray-900">
                Active (coupon can be used immediately)
              </label>
            </div>

            <!-- Error Message -->
            <div
              v-if="createError"
              class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700"
            >
              {{ createError }}
            </div>

            <!-- Modal Actions -->
            <div class="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                @click="showCreateModal = false"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="couponStore.loading"
                class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
              >
                {{ couponStore.loading ? 'Creating...' : 'Create Coupon' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Edit Coupon Modal -->
    <div
      v-if="showEditModal && selectedCoupon"
      class="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full z-50"
    >
      <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
        <div class="mt-3">
          <h3 class="text-lg font-medium text-gray-900 mb-4">
            Edit Coupon: {{ selectedCoupon.code }}
          </h3>

          <form
            class="space-y-4"
            @submit.prevent="updateCoupon"
          >
            <!-- Coupon Details (Read-only) -->
            <div class="bg-gray-50 p-4 rounded-md">
              <h4 class="text-sm font-medium text-gray-700 mb-2">
                Coupon Details
              </h4>
              <div class="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span class="text-gray-500">Code:</span>
                  <span class="ml-2 font-mono">{{ selectedCoupon.code }}</span>
                </div>
                <div>
                  <span class="text-gray-500">Discount:</span>
                  <span class="ml-2">{{ couponStore.getDiscountDisplay(selectedCoupon) }}</span>
                </div>
                <div>
                  <span class="text-gray-500">Usage:</span>
                  <span class="ml-2">{{ selectedCoupon.usageCount }}{{ selectedCoupon.usageLimit ? `/${selectedCoupon.usageLimit}` : '' }}</span>
                </div>
                <div>
                  <span class="text-gray-500">Min Amount:</span>
                  <span class="ml-2">{{ selectedCoupon.minimumAmount ? `$${selectedCoupon.minimumAmount.toFixed(2)}` : 'None' }}</span>
                </div>
              </div>
            </div>

            <!-- Valid Until -->
            <div>
              <label class="label">Valid Until</label>
              <div class="flex items-center mb-2">
                <input
                  id="edit-no-expiry"
                  type="checkbox"
                  :checked="!editCoupon.validUntil"
                  class="focus:ring-primary h-4 w-4 text-primary border-gray-300 rounded"
                  @change="editCoupon.validUntil = ($event.target as HTMLInputElement).checked ? '' : new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)"
                >
                <label
                  for="edit-no-expiry"
                  class="ml-2 block text-sm text-gray-500"
                >No expiry date</label>
              </div>
              <input
                v-if="editCoupon.validUntil"
                v-model="editCoupon.validUntil"
                type="datetime-local"
                class="input"
              >
            </div>

            <!-- Is Active -->
            <div class="flex items-center">
              <input
                v-model="editCoupon.isActive"
                type="checkbox"
                class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              >
              <label class="ml-2 text-sm text-gray-700">
                Active (coupon can be used)
              </label>
            </div>

            <!-- Modal Actions -->
            <div class="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                @click="showEditModal = false"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="couponStore.loading"
                class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
              >
                {{ couponStore.loading ? 'Updating...' : 'Update Coupon' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
