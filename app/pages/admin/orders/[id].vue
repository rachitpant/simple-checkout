<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { CancelOrderResponse, Refund, OrderWithItems } from '~~/types'
import { useCustomerStore } from '~/stores/customerStore'
import { showInfoToast } from '~/utils/toast'
import { useAdminPermissions } from '~/composables/useAdminPermissions'

const route = useRoute()
const router = useRouter()
const orderId = parseInt(route.params.id as string)
const menuStore = useMenuStore()
const customerStore = useCustomerStore()
// Fetch in onMounted so admin cookie is available (avoids 401 on SSR)
onMounted(() => {
  menuStore.fetchInventory().catch(() => {})
  customerStore.fetchCustomers().catch(() => {})
})

const order = ref<OrderWithItems | null>(null)
const orderLoading = ref(true)

const goBack = () => {
  if (window.history.length > 1) router.back()
  else navigateTo('/admin/orders')
}

const showTaxDetails = ref(route.query.showTaxDetails === 'true')

interface TaxDetail { categoryId: number, categoryName: string, rate: number, taxableAmount: number, taxAmount: number }

function parseTaxJson(json: string | null | undefined): TaxDetail[] {
  if (!json) return []
  try {
    return JSON.parse(json)
  }
  catch {
    return []
  }
}

const parsedTaxDetails = computed<TaxDetail[]>(() => parseTaxJson(order.value?.taxDetails))
const parsedTipTaxDetails = computed<TaxDetail[]>(() => parseTaxJson(order.value?.tipTaxDetails))
const parsedServiceChargeTaxDetails = computed<TaxDetail[]>(() => parseTaxJson(order.value?.serviceChargeTaxDetails))

const allTaxDetails = computed(() => [
  ...parsedTaxDetails.value,
  ...parsedTipTaxDetails.value.map(t => ({ ...t, categoryName: `${t.categoryName} (on tip)` })),
  ...parsedServiceChargeTaxDetails.value.map(t => ({ ...t, categoryName: `${t.categoryName} (on service charge)` }))
])

const totalTaxDisplay = computed(() => {
  if (!order.value) return 0
  return (order.value.taxAmount || 0) + (order.value.serviceChargeTaxAmount || 0) + (order.value.tipTaxAmount || 0)
})

const customer = computed(() => {
  if (!order.value || !order.value.userId) return null
  return customerStore.getCustomerById(order.value.userId)
})

// Refunds
const refunds = ref<Refund[]>([])
const refundsLoading = ref(false)
const refundAmount = ref<number>(0)
const refundFullBalance = ref(true)
const refundReason = ref<string>('')

const totalOrderRefunds = computed(() => refunds.value.reduce((sum, r) => sum + r.amount, 0))
const hasRefunds = computed(() => refunds.value.length > 0)

// The amount actually charged. orderTotal used to equal the original charge, but
// a POS edit can reduce orderTotal below what was collected (amount_collected
// snapshots the original charge). collectedTotal is that true charged amount;
// fall back to orderTotal when nothing was collected (e.g. unpaid onsite).
const chargedAmount = computed(() => {
  const collected = order.value?.payment?.collectedTotal ?? 0
  return collected > 0 ? collected : (order.value?.orderTotal ?? 0)
})

const remainingBalance = computed(() => {
  if (!order.value) return 0
  return chargedAmount.value - totalOrderRefunds.value
})

const fetchRefunds = async () => {
  if (!order.value) return
  try {
    refundsLoading.value = true
    refunds.value = await $fetch<Refund[]>(`/api/admin/orders/${order.value.id}/refunds`)
  }
  catch (error) {
    console.error('Error fetching refunds:', error)
  }
  finally {
    refundsLoading.value = false
  }
}

// Confirm modal
const isConfirmModalOpen = ref(false)
const actionType = ref<'complete' | 'cancel' | 'refund' | null>(null)

const calledCustomer = ref(false)
const isProcessingAction = ref(false)

const openConfirmModal = (action: 'complete' | 'cancel' | 'refund') => {
  actionType.value = action
  calledCustomer.value = false
  if (action === 'refund') {
    refundFullBalance.value = true
    refundAmount.value = remainingBalance.value
    refundReason.value = ''
  }
  isConfirmModalOpen.value = true
}

watch(refundFullBalance, (newValue) => {
  refundAmount.value = newValue ? remainingBalance.value : 0
})

const closeConfirmModal = () => {
  isConfirmModalOpen.value = false
  actionType.value = null
}

const processAction = async () => {
  if (!order.value || !actionType.value) return
  isProcessingAction.value = true
  try {
    let newStatus: 'preparing' | 'ready' | 'completed' | 'cancelled' | 'refunded' | 'partly-refunded'
    switch (actionType.value) {
      case 'complete':
        await $fetch(`/api/admin/orders/${order.value.id}/fulfill`, { method: 'POST' })
        newStatus = 'completed'
        break
      case 'cancel': {
        const cancelResponse = await $fetch<CancelOrderResponse>(`/api/admin/orders/${order.value.id}/cancel`, { method: 'POST' })
        newStatus = 'cancelled'
        if (cancelResponse.refundProcessed && cancelResponse.refundAmount > 0) {
          showInfoToast(`Order cancelled and refunded $${cancelResponse.refundAmount.toFixed(2)}`)
          await fetchRefunds()
        }
        else {
          showInfoToast('Order cancelled successfully.')
        }
        break
      }
      case 'refund': {
        await $fetch(`/api/admin/orders/${order.value.id}/refund`, {
          method: 'POST',
          body: { amount: refundAmount.value, reason: refundReason.value || 'Manual refund by admin' }
        })
        const totalAfterRefund = totalOrderRefunds.value + refundAmount.value
        newStatus = totalAfterRefund >= order.value.orderTotal ? 'refunded' : 'partly-refunded'
        showInfoToast(`Refund of $${refundAmount.value.toFixed(2)} processed successfully`)
        await fetchRefunds()
        break
      }
      default:
        return
    }
    order.value.status = newStatus
  }
  catch (error) {
    console.error('Error processing action:', error)
  }
  finally {
    isProcessingAction.value = false
  }
  closeConfirmModal()
}

const getActionText = computed(() => {
  switch (actionType.value) {
    case 'complete': return 'fulfill this order'
    case 'cancel': return 'cancel this order'
    case 'refund': return 'issue a refund for this order'
    default: return ''
  }
})

const canPrepare = computed(() => order.value?.status === 'pending')
const canReady = computed(() => order.value?.status === 'preparing')
const { canEditOrder, canRefundOrder, isCpa } = useAdminPermissions()
const canFulfill = computed(() => ['pending', 'preparing', 'ready'].includes(order.value?.status || ''))
const canCancel = computed(() => canEditOrder.value && !['cancelled', 'completed'].includes(order.value?.status || ''))
const canRefund = computed(() => canRefundOrder.value && (order.value?.status !== 'cancelled' || remainingBalance.value !== 0))
const canEdit = computed(() => canEditOrder.value && !['cancelled', 'refunded'].includes(order.value?.status || ''))

const markPreparing = async () => {
  if (!order.value) return
  await $fetch(`/api/admin/orders/${order.value.id}/fulfill`, { method: 'POST', body: { status: 'preparing' } })
  order.value.status = 'preparing'
}

const markReady = async () => {
  if (!order.value) return
  await $fetch(`/api/admin/orders/${order.value.id}/fulfill`, { method: 'POST', body: { status: 'ready' } })
  order.value.status = 'ready'
}

// Edit order modal
interface EditItem { id: number, menuItemId: number, name: string, price: number, currentQty: number, newQty: number }
const isEditModalOpen = ref(false)
const editItems = ref<EditItem[]>([])
const editReason = ref<'kitchen' | 'customer'>('kitchen')
const editNote = ref('')
const isSubmittingEdit = ref(false)

const openEditModal = () => {
  if (!order.value) return
  editItems.value = order.value.items.map(item => ({
    id: item.id,
    menuItemId: item.menuItemId,
    name: menuStore.getItemById(item.menuItemId)?.name || `Item ${item.menuItemId}`,
    price: item.price,
    currentQty: item.quantity,
    newQty: item.quantity
  }))
  editReason.value = 'kitchen'
  editNote.value = ''
  isEditModalOpen.value = true
}

const closeEditModal = () => {
  isEditModalOpen.value = false
}

const editHasChanges = computed(() => editItems.value.some(i => i.newQty !== i.currentQty))

const submitEdit = async () => {
  if (!order.value || !editHasChanges.value) return
  isSubmittingEdit.value = true
  try {
    const changedItems = editItems.value
      .filter(i => i.newQty !== i.currentQty)
      .map(i => ({ orderItemId: i.id, newQuantity: i.newQty }))

    const result = await $fetch<{ refundAmount: number, newTotal: number }>(`/api/admin/orders/${order.value.id}/edit`, {
      method: 'POST',
      body: { reason: editReason.value, note: editNote.value, items: changedItems }
    })

    showInfoToast(result.refundAmount > 0
      ? `Order updated. Refund of $${result.refundAmount.toFixed(2)} issued.`
      : 'Order updated successfully.')

    // Reload full order data
    const { data } = await $fetch<{ data: OrderWithItems }>(`/api/admin/orders/${orderId}`)
    order.value = data
    await fetchRefunds()
    closeEditModal()
  }
  catch (error) {
    console.error('Error editing order:', error)
    const e = error as { data?: { message?: string }, message?: string }
    showInfoToast(e?.data?.message || e?.message || 'Failed to update order')
  }
  finally {
    isSubmittingEdit.value = false
  }
}

const getStatusBadgeClass = computed(() => {
  switch (order.value?.status) {
    case 'pending': return 'bg-yellow-100 text-yellow-800'
    case 'preparing': return 'bg-secondary-superlight text-secondary-dark'
    case 'ready': return 'bg-success-light text-success-dark'
    case 'completed': return 'bg-success-light text-success-dark'
    case 'cancelled': return 'bg-red-100 text-red-800'
    case 'refunded': return 'bg-red-100 text-red-800'
    case 'partly-refunded': return 'bg-orange-100 text-orange-800'
    default: return 'bg-gray-100 text-gray-800'
  }
})

const formattedPickupTime = computed(() => {
  if (!order.value?.pickupTime) return null
  return new Date(order.value.pickupTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
})

function formatOrderDate(timestamp: number | Date | string): string {
  try {
    let date: Date
    if (typeof timestamp === 'number') date = new Date(timestamp < 1e12 ? timestamp * 1000 : timestamp)
    else if (typeof timestamp === 'string') date = new Date(timestamp)
    else date = timestamp
    const datePart = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    const timePart = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    return `${datePart} at ${timePart}`
  }
  catch { return 'Invalid date' }
}

onMounted(async () => {
  try {
    const { data } = await $fetch<{ data: OrderWithItems }>(`/api/admin/orders/${orderId}`)
    order.value = data
    await fetchRefunds()
  }
  catch (err) {
    console.error('Failed to load order:', err)
  }
  finally {
    orderLoading.value = false
  }
})

definePageMeta({ layout: 'dashboard' })
</script>

<template>
  <div v-if="order">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <div>
        <div class="flex items-center mb-1">
          <h1 class="text-2xl font-bold text-gray-900 mr-3">
            Order #{{ order.displayOrderId || order.id }}
          </h1>
          <span :class="['px-2 inline-flex text-xs leading-5 font-semibold rounded-full', getStatusBadgeClass]">
            {{ order.status.charAt(0).toUpperCase() + order.status.slice(1) }}
          </span>
        </div>
        <p class="text-gray-500">
          {{ formatOrderDate(order.createdAt) }}
        </p>
      </div>

      <div class="mt-4 sm:mt-0 flex flex-wrap gap-2">
        <template v-if="!isCpa">
        <button
          v-if="canPrepare"
          class="bg-secondary text-white px-4 py-2 rounded-md hover:bg-secondary-dark transition-colors"
          @click="markPreparing"
        >
          Start Preparing
        </button>
        <button
          v-if="canReady"
          class="bg-success text-white px-4 py-2 rounded-md hover:bg-success-dark transition-colors"
          @click="markReady"
        >
          Mark Ready
        </button>
        <button
          v-if="canFulfill"
          class="bg-success-dark text-white px-4 py-2 rounded-md hover:bg-green-800 transition-colors"
          @click="openConfirmModal('complete')"
        >
          Complete Order
        </button>
        <button
          v-if="canEdit"
          class="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
          @click="openEditModal"
        >
          Edit Order
        </button>
        <button
          v-if="canCancel"
          class="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
          @click="openConfirmModal('cancel')"
        >
          Cancel Order
        </button>
        <button
          v-if="canRefund"
          class="bg-yellow-600 text-white px-4 py-2 rounded-md hover:bg-yellow-700 transition-colors"
          @click="openConfirmModal('refund')"
        >
          Issue Refund
        </button>
        </template>
        <button
          class="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
          @click="goBack"
        >
          Back
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      <!-- Order Summary -->
      <div class="bg-white shadow rounded-lg p-6 md:col-span-2">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Order Summary
        </h2>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <template
                v-for="item in order.items"
                :key="item.id"
              >
                <tr class="hover:bg-gray-50">
                  <td class="px-4 py-4">
                    <div class="flex items-center">
                      <div class="h-10 w-10 flex-shrink-0 mr-3">
                        <img
                          :src="item.image"
                          :alt="menuStore.getItemById(item.menuItemId)?.name"
                          class="h-10 w-10 object-contain"
                        >
                      </div>
                      <div>
                        <div class="text-sm font-medium text-gray-900">
                          {{ menuStore.getItemById(item.menuItemId)?.name }}
                        </div>
                        <template v-if="item.selectedOptions">
                          <div
                            v-for="opt in (typeof item.selectedOptions === 'string' ? JSON.parse(item.selectedOptions) : item.selectedOptions)"
                            :key="opt.groupName"
                            class="text-xs text-gray-500 mt-0.5"
                          >
                            <span class="font-medium">{{ opt.groupName }}:</span>
                            {{ opt.choices.map((c: any) => c.name + (c.price > 0 ? ` (+$${c.price.toFixed(2)})` : '')).join(', ') }}
                          </div>
                        </template>
                        <div
                          v-if="item.specialInstructions"
                          class="text-xs text-blue-600 italic mt-0.5"
                        >
                          {{ item.specialInstructions }}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">
                      ${{ item.price.toFixed(2) }}
                    </div>
                  </td>
                  <td class="px-4 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">
                      {{ item.quantity }}
                    </div>
                  </td>
                  <td class="px-4 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">
                      ${{ (item.price * item.quantity).toFixed(2) }}
                    </div>
                  </td>
                </tr>
                <tr
                  v-if="showTaxDetails && item.taxDetails && item.taxDetails !== 'null'"
                  class="bg-gray-50"
                >
                  <td
                    colspan="4"
                    class="px-4 py-1 text-xs text-gray-500"
                  >
                    <span
                      v-for="(tax, ti) in (typeof item.taxDetails === 'string' ? JSON.parse(item.taxDetails) : [])"
                      :key="ti"
                      class="mr-3"
                    >
                      {{ tax.categoryName }} ({{ (Math.round(tax.rate * 10000) / 100).toFixed(2) }}%): ${{ tax.taxAmount.toFixed(2) }}
                    </span>
                  </td>
                </tr>
              </template>
            </tbody>
            <tfoot>
              <!-- Subtotal row — always shown so the math is legible -->
              <tr class="border-t border-gray-200">
                <td colspan="3" class="px-4 py-2 text-right text-sm text-gray-500">
                  Subtotal:
                </td>
                <td class="px-4 py-2 text-sm text-gray-700">
                  ${{ (order.originalAmount ?? order.orderTotal).toFixed(2) }}
                </td>
              </tr>
              <!-- Coupon discount -->
              <template v-if="order.couponDiscountAmount && order.couponDiscountAmount > 0">
                <tr>
                  <td colspan="3" class="px-4 py-2 text-right text-sm text-gray-500">
                    Discount ({{ order.couponCode?.toUpperCase() }}):
                  </td>
                  <td class="px-4 py-2 text-sm text-green-700">
                    -${{ Number(order.couponDiscountAmount).toFixed(2) }}
                  </td>
                </tr>
              </template>
              <!-- Admin / edit discount -->
              <tr v-if="order.adminDiscount && order.adminDiscount > 0">
                <td colspan="3" class="px-4 py-2 text-right text-sm text-gray-500">
                  Other discount(s):
                </td>
                <td class="px-4 py-2 text-sm text-green-700">
                  -${{ order.adminDiscount.toFixed(2) }}
                </td>
              </tr>
              <!-- Tax -->
              <tr v-if="totalTaxDisplay > 0">
                <td colspan="3" class="px-4 py-2 text-right text-sm text-gray-500">
                  Tax:
                  <button
                    v-if="allTaxDetails.length > 0"
                    class="text-xs text-primary hover:text-primary-dark ml-1"
                    @click="showTaxDetails = !showTaxDetails"
                  >
                    {{ showTaxDetails ? 'hide details' : 'show details' }}
                  </button>
                </td>
                <td class="px-4 py-2 text-sm text-gray-700">
                  ${{ totalTaxDisplay.toFixed(2) }}
                </td>
              </tr>
              <template v-if="showTaxDetails && allTaxDetails.length > 0">
                <tr
                  v-for="tax in allTaxDetails"
                  :key="tax.categoryId + tax.categoryName"
                >
                  <td colspan="3" class="px-4 py-1 text-right text-xs text-gray-400">
                    {{ tax.categoryName }} ({{ (Math.round(tax.rate * 10000) / 100).toFixed(2) }}%)
                  </td>
                  <td class="px-4 py-1 text-xs text-gray-500">
                    ${{ tax.taxAmount.toFixed(2) }}
                  </td>
                </tr>
              </template>
              <!-- Service charge -->
              <tr v-if="order.serviceChargeAmount && order.serviceChargeAmount > 0">
                <td colspan="3" class="px-4 py-2 text-right text-sm text-gray-500">
                  Service Charge:
                </td>
                <td class="px-4 py-2 text-sm text-gray-700">
                  ${{ order.serviceChargeAmount.toFixed(2) }}
                </td>
              </tr>
              <!-- Tip -->
              <tr v-if="order.tipAmount && order.tipAmount > 0">
                <td colspan="3" class="px-4 py-2 text-right text-sm text-gray-500">
                  {{ order.isEdited ? 'Tip (adjusted proportionally)' : order.serviceChargeAmount && order.serviceChargeAmount > 0 ? 'Tip' : 'Tip / Gratuity' }}:
                </td>
                <td class="px-4 py-2 text-sm text-gray-700">
                  ${{ order.tipAmount.toFixed(2) }}
                </td>
              </tr>
              <!-- "Total" for a live order; "Originally Charged" once refunds
                   exist — which must be the amount actually collected, not
                   orderTotal (a POS edit can reduce orderTotal below the charge). -->
              <tr class="border-t-2 border-gray-300">
                <td colspan="3" class="px-4 py-3 text-right font-semibold text-gray-900">
                  {{ hasRefunds ? 'Originally Charged:' : 'Total:' }}
                </td>
                <td class="px-4 py-3 font-semibold text-gray-900">
                  ${{ (hasRefunds ? chargedAmount : order.orderTotal).toFixed(2) }}{{ order.orderTotal === 0.5 ? ' (min)' : '' }}
                </td>
              </tr>
              <!-- Payment breakdown — shows what was actually collected vs. the
                   current total. A POS add-on to a paid online order leaves a
                   balance due; a counter payment closes it out. Only rendered
                   when the split is meaningful (add-on balance or counter pay). -->
              <template v-if="order.payment?.hasAddOnBalance || order.payment?.hasRefundOwed || (order.payment?.posPayments?.length ?? 0) > 0">
                <tr v-if="order.payment && order.payment.paidOnline > 0" class="bg-green-50">
                  <td colspan="3" class="px-4 py-2 text-right text-sm text-gray-500">
                    Paid online:
                  </td>
                  <td class="px-4 py-2 text-sm text-green-700">
                    ${{ order.payment.paidOnline.toFixed(2) }}
                  </td>
                </tr>
                <tr v-if="order.payment && order.payment.paidAtCounter > 0" class="bg-green-50">
                  <td colspan="3" class="px-4 py-2 text-right text-sm text-gray-500">
                    Paid at counter:
                  </td>
                  <td class="px-4 py-2 text-sm text-green-700">
                    ${{ order.payment.paidAtCounter.toFixed(2) }}
                  </td>
                </tr>
                <tr v-if="order.payment?.hasAddOnBalance" class="bg-amber-50 border-t border-amber-200">
                  <td colspan="3" class="px-4 py-3 text-right font-semibold text-amber-800">
                    Balance Due:
                  </td>
                  <td class="px-4 py-3 font-bold text-amber-800 text-base">
                    ${{ order.payment.balanceDue.toFixed(2) }}
                  </td>
                </tr>
                <tr v-else-if="order.payment?.hasRefundOwed" class="bg-red-50 border-t border-red-200">
                  <td colspan="3" class="px-4 py-3 text-right font-semibold text-red-800">
                    Refund due (over-collected):
                  </td>
                  <td class="px-4 py-3 font-bold text-red-700 text-base">
                    -${{ order.payment.refundOwed.toFixed(2) }}
                  </td>
                </tr>
                <tr v-else-if="order.payment?.fullyPaid" class="bg-green-50 border-t border-green-200">
                  <td colspan="3" class="px-4 py-3 text-right font-semibold text-green-800">
                    Paid in full
                  </td>
                  <td class="px-4 py-3 font-semibold text-green-800">
                    ${{ order.payment.collectedTotal.toFixed(2) }}
                  </td>
                </tr>
              </template>
              <!-- Refunds section — visually separated -->
              <template v-if="hasRefunds">
                <tr class="bg-red-50">
                  <td colspan="3" class="px-4 py-2 text-right text-sm text-red-700">
                    Refunded:
                  </td>
                  <td class="px-4 py-2 text-sm font-medium text-red-600">
                    -${{ totalOrderRefunds.toFixed(2) }}
                  </td>
                </tr>
                <tr class="bg-red-50 border-t border-red-200">
                  <td colspan="3" class="px-4 py-3 text-right font-semibold text-gray-900">
                    Net kept by restaurant:
                  </td>
                  <td class="px-4 py-3 font-bold text-gray-900 text-base">
                    ${{ (chargedAmount - totalOrderRefunds).toFixed(2) }}
                  </td>
                </tr>
              </template>
            </tfoot>
          </table>
        </div>
      </div>

      <!-- Right column: Customer + Payment Processor -->
      <div class="flex flex-col gap-6">
      <!-- Customer Information -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Customer Information
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Order Contact -->
          <div>
            <h3 class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Order Contact
            </h3>
            <p class="text-sm text-gray-900">
              {{ order.name }}
            </p>
            <template v-if="!isCpa">
              <p class="text-sm text-gray-600">
                {{ order.email }}
              </p>
              <p class="text-sm text-gray-600">
                {{ order.phoneNumber || '-' }}
              </p>
              <p
                v-if="formattedPickupTime"
                class="text-sm text-gray-900 font-medium mt-6"
              >
                Pickup &#128339;: {{ formattedPickupTime }}
              </p>
            </template>
          </div>

          <!-- Account Profile (only if registered and differs) -->
          <div v-if="!isCpa && customer && order.userId">
            <h3 class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Account Profile
            </h3>
            <p class="text-sm text-gray-900">
              <NuxtLink
                :to="`/admin/customers/${order.userId}`"
                class="text-primary hover:text-primary-dark"
              >
                {{ customer.name }}
              </NuxtLink>
            </p>
            <p class="text-sm text-gray-600">
              {{ customer.email }}
            </p>
            <p class="text-sm text-gray-600">
              {{ customer.phone || '-' }}
            </p>
          </div>
        </div>
      </div>

      <!-- Payment Processor Fees -->
      <div
        v-if="order.stripeFee != null || order.stripeChargeId"
        class="bg-white shadow rounded-lg p-6"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Payment Processing
        </h2>
        <div class="space-y-2 text-sm">
          <div
            v-if="order.stripeFee != null"
            class="flex justify-between"
          >
            <span class="text-gray-500">Processor Fee</span>
            <span class="font-medium text-gray-900">-${{ order.stripeFee.toFixed(2) }}</span>
          </div>
          <div
            v-if="order.stripeFee != null"
            class="flex justify-between border-t border-gray-200 pt-2"
          >
            <span class="text-gray-500">Net after fees</span>
            <span class="font-semibold text-gray-900">${{ (remainingBalance - (order.stripeFee || 0)).toFixed(2) }}</span>
          </div>
          <div
            v-if="order.stripeChargeId"
            class="text-xs text-gray-400 pt-1"
          >
            Charge: {{ order.stripeChargeId }}
          </div>
        </div>
      </div>
      </div><!-- end right column -->
    </div>

    <!-- Refund History Section -->
    <div
      v-if="hasRefunds"
      class="bg-white shadow rounded-lg p-6 mb-6"
    >
      <h2 class="text-lg font-semibold text-gray-900 mb-4">
        Refund History
      </h2>
      <div
        v-if="refundsLoading"
        class="text-center py-4"
      >
        <p class="text-gray-500">
          Loading refunds...
        </p>
      </div>
      <div
        v-else-if="refunds && refunds.length === 0"
        class="text-center py-4"
      >
        <p class="text-gray-500">
          No refunds found for this order.
        </p>
      </div>
      <div
        v-else
        class="space-y-4"
      >
        <div
          v-for="refund in refunds"
          :key="refund.id"
          class="border border-gray-200 rounded-lg p-4 bg-gray-50"
        >
          <div class="flex justify-between items-start mb-2">
            <div>
              <h3 class="text-sm font-medium text-gray-900">
                Refund #{{ refund.id }}
              </h3>
              <p class="text-xs text-gray-500">
                {{ new Date(refund.refundInitiatedOn).toLocaleDateString() }} at {{ new Date(refund.refundInitiatedOn).toLocaleTimeString() }}
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p class="text-gray-600">
                <span class="font-medium">Amount:</span>
                ${{ typeof refund.amount === 'number' ? refund.amount.toFixed(2) : refund.amount }}
              </p>
              <p class="text-gray-600">
                <span class="font-medium">Type:</span>
                <span :class="{
                  'text-indigo-700': refund.source === 'edit',
                  'text-yellow-700': refund.source === 'manual',
                  'text-red-700': refund.source === 'cancel'
                }">
                  {{ refund.source === 'edit' ? 'Order edit' : refund.source === 'cancel' ? 'Cancellation' : refund.source === 'manual' ? 'Manual' : '—' }}
                </span>
              </p>
              <p class="text-gray-600">
                <span class="font-medium">ARN:</span>
                {{ refund.arn || 'Pending' }}
              </p>
            </div>
            <div>
              <p
                v-if="refund.reason"
                class="text-gray-600"
              >
                <span class="font-medium">Reason:</span>
                {{ refund.reason }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <div
      v-if="isConfirmModalOpen"
      class="fixed z-50 inset-0 overflow-y-auto"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
    >
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div
          class="fixed inset-0 bg-gray-500/75 transition-opacity"
          aria-hidden="true"
        />
        <span
          class="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        >&#8203;</span>
        <div class="relative z-10 inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3
                  id="modal-title"
                  class="text-lg leading-6 font-medium text-gray-900"
                >
                  Confirm Action
                </h3>

                <!-- Cancel Action Content -->
                <div
                  v-if="actionType === 'cancel'"
                  class="mt-2"
                >
                  <p class="text-sm text-gray-500 mb-3">
                    Are you sure you want to cancel this order?
                  </p>
                  <!-- Call customer nudge -->
                  <div class="bg-blue-50 border border-blue-200 rounded-md p-3 mb-3">
                    <div class="flex">
                      <svg
                        class="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                      </svg>
                      <p class="ml-3 text-sm text-blue-800">
                        <strong>Call the customer before cancelling.</strong>
                        {{ order?.phoneNumber ? `Their number is ${order.phoneNumber}.` : '' }}
                        Let them know their order is being cancelled and a refund is on the way.
                      </p>
                    </div>
                  </div>
                  <!-- Refund warning -->
                  <div class="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-3">
                    <div class="flex">
                      <svg
                        class="h-5 w-5 text-yellow-400 flex-shrink-0 mt-0.5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fill-rule="evenodd"
                          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                          clip-rule="evenodd"
                        />
                      </svg>
                      <p class="ml-3 text-sm text-yellow-700">
                        <strong>All remaining balance will be refunded.</strong><br>
                        Refund amount: ${{ remainingBalance.toFixed(2) }}
                      </p>
                    </div>
                  </div>
                  <!-- Confirmation checkbox -->
                  <label class="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      v-model="calledCustomer"
                      type="checkbox"
                      class="h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
                    >
                    <span class="text-sm text-gray-700">I have called the customer</span>
                  </label>
                </div>

                <!-- Refund Action Content -->
                <div
                  v-else-if="actionType === 'refund'"
                  class="mt-2"
                >
                  <p class="text-sm text-gray-500 mb-4">
                    Issue a refund for this order:
                  </p>

                  <!-- Nudge for in-progress orders -->
                  <div
                    v-if="order && ['pending', 'preparing'].includes(order.status)"
                    class="bg-amber-50 border border-amber-200 rounded-md p-3 mb-4"
                  >
                    <div class="flex">
                      <svg class="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                      </svg>
                      <p class="ml-3 text-sm text-amber-800">
                        This order is still <strong>{{ order.status }}</strong>. Consider cancelling the order instead of issuing a partial refund on an in-progress order.
                      </p>
                    </div>
                  </div>

                  <!-- Show existing refunds if any -->
                  <div
                    v-if="hasRefunds"
                    class="bg-secondary/10 border border-secondary/30 rounded-md p-3 mb-4"
                  >
                    <div class="flex">
                      <div class="flex-shrink-0">
                        <svg
                          class="h-5 w-5 text-secondary"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fill-rule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                            clip-rule="evenodd"
                          />
                        </svg>
                      </div>
                      <div class="ml-3">
                        <p class="text-sm text-secondary-dark">
                          Total refunds of <strong>${{ totalOrderRefunds.toFixed(2) }}</strong> were already issued for this order.
                        </p>
                      </div>
                    </div>
                  </div>

                  <!-- Refund options -->
                  <div class="space-y-4">
                    <div>
                      <label class="flex items-center">
                        <input
                          v-model="refundFullBalance"
                          type="radio"
                          :value="true"
                          name="refundType"
                          class="h-4 w-4 text-primary focus:ring-primary border-gray-300"
                        >
                        <span class="ml-2 text-sm text-gray-700">
                          Refund full remaining balance (${{ remainingBalance.toFixed(2) }})
                        </span>
                      </label>
                    </div>

                    <div>
                      <label class="flex items-center">
                        <input
                          v-model="refundFullBalance"
                          type="radio"
                          :value="false"
                          name="refundType"
                          class="h-4 w-4 text-primary focus:ring-primary border-gray-300"
                        >
                        <span class="ml-2 text-sm text-gray-700">
                          Refund specific amount
                        </span>
                      </label>
                    </div>

                    <!-- Custom amount input -->
                    <div
                      v-if="!refundFullBalance"
                      class="ml-6"
                    >
                      <label
                        for="refundAmount"
                        class="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Refund Amount
                      </label>
                      <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span class="text-gray-500 sm:text-sm">$</span>
                        </div>
                        <input
                          id="refundAmount"
                          v-model.number="refundAmount"
                          type="number"
                          step="0.01"
                          :max="remainingBalance"
                          min="0.01"
                          class="block w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                          placeholder="0.00"
                        >
                      </div>
                      <p class="mt-1 text-xs text-gray-500">
                        Maximum refundable: ${{ remainingBalance.toFixed(2) }}
                      </p>
                    </div>

                    <!-- Refund reason input -->
                    <div>
                      <label
                        for="refundReason"
                        class="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Reason for refund (optional)
                      </label>
                      <textarea
                        id="refundReason"
                        v-model="refundReason"
                        rows="3"
                        class="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        placeholder="Enter reason for refund..."
                      />
                      <p class="mt-1 text-xs text-gray-500">
                        This will be recorded with the refund for future reference
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Default Action Content (for complete) -->
                <div
                  v-else
                  class="mt-2"
                >
                  <p class="text-sm text-gray-500">
                    Are you sure you want to {{ getActionText }}?
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              :disabled="isProcessingAction || (actionType === 'cancel' && !calledCustomer) || (actionType === 'refund' && (!refundFullBalance && (refundAmount <= 0 || refundAmount > remainingBalance)))"
              :class="[
                'w-full inline-flex justify-center items-center gap-2 rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm',
                (isProcessingAction || (actionType === 'cancel' && !calledCustomer) || (actionType === 'refund' && (!refundFullBalance && (refundAmount <= 0 || refundAmount > remainingBalance))))
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-primary hover:bg-primary-dark focus:ring-primary'
              ]"
              @click="processAction"
            >
              <svg
                v-if="isProcessingAction"
                class="animate-spin h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                />
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              {{ isProcessingAction ? (actionType === 'cancel' ? 'Cancelling…' : 'Processing…') : 'Confirm' }}
            </button>
            <button
              type="button"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              @click="closeConfirmModal"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div
    v-else
    class="text-center py-12"
  >
    <p class="text-xl text-gray-600">
      Order not found.
    </p>
    <button
      class="mt-4 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors"
      @click="goBack"
    >
      Back
    </button>
  </div>

  <!-- Edit Order Modal -->
  <div
    v-if="isEditModalOpen"
    class="fixed z-50 inset-0 overflow-y-auto"
    role="dialog"
    aria-modal="true"
  >
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500/75 transition-opacity" aria-hidden="true" />
      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
      <div class="relative z-10 inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-xl sm:w-full">
        <div class="bg-white px-4 pt-5 pb-4 sm:p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-1">
            Edit Order
          </h3>
          <p class="text-sm text-gray-500 mb-4">
            You can only reduce item quantities. Removed or reduced items will trigger a refund.
          </p>

          <!-- Call-customer nudge -->
          <div class="bg-blue-50 border border-blue-200 rounded-md p-3 mb-3">
            <div class="flex">
              <svg class="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
              </svg>
              <p class="ml-3 text-sm text-blue-800">
                <strong>Consider calling the customer first.</strong> Sending an unexpected order change email may cause confusion — a quick heads-up goes a long way.
              </p>
            </div>
          </div>
          <div class="bg-gray-50 border border-gray-200 rounded-md p-3 mb-5 text-sm text-gray-600">
            Use your existing POS to increase quantity or add additional items — this editor can only reduce quantities.
          </div>

          <!-- Items -->
          <div class="space-y-3 mb-5">
            <div
              v-for="item in editItems"
              :key="item.id"
              class="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-3"
            >
              <div class="flex-1 min-w-0 mr-4">
                <p class="text-sm font-medium text-gray-900 truncate">
                  {{ item.name }}
                </p>
                <p class="text-xs text-gray-500">
                  ${{ item.price.toFixed(2) }} each &middot; current qty: {{ item.currentQty }}
                </p>
              </div>
              <div class="flex items-center gap-2">
                <label :for="`qty-${item.id}`" class="text-sm text-gray-500 whitespace-nowrap">New qty:</label>
                <input
                  :id="`qty-${item.id}`"
                  v-model.number="item.newQty"
                  type="number"
                  :min="0"
                  :max="item.currentQty"
                  class="w-16 text-center border border-gray-300 rounded-md py-1 px-2 text-sm focus:outline-none focus:ring-primary focus:border-primary"
                  :class="item.newQty < item.currentQty ? 'border-orange-400 bg-orange-50' : ''"
                >
              </div>
            </div>
          </div>

          <!-- Reason -->
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-1">Reason for change</label>
            <select
              v-model="editReason"
              class="input h-11"
            >
              <option value="kitchen">Kitchen unavailability</option>
              <option value="customer">Customer requested</option>
            </select>
          </div>

          <!-- Note -->
          <div class="mb-2">
            <label class="block text-sm font-medium text-gray-700 mb-1">Note (optional)</label>
            <textarea
              v-model="editNote"
              rows="2"
              class="block w-full border border-gray-300 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-primary focus:border-primary"
              placeholder="e.g. Ran out of salmon today"
            />
          </div>
        </div>

        <div class="bg-gray-50 px-4 py-3 sm:px-6">
          <p class="text-xs text-gray-500 mb-3">
            Taxes, tips, and service fees will be adjusted proportionally, and an automatic refund for the difference will be issued.
          </p>
          <div class="sm:flex sm:flex-row-reverse gap-2">
          <button
            type="button"
            :disabled="!editHasChanges || isSubmittingEdit"
            :class="[
              'w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none sm:w-auto sm:text-sm',
              !editHasChanges || isSubmittingEdit ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
            ]"
            @click="submitEdit"
          >
            {{ isSubmittingEdit ? 'Saving…' : 'Save Changes' }}
          </button>
          <button
            type="button"
            class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:w-auto sm:text-sm"
            @click="closeEditModal"
          >
            Cancel
          </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
