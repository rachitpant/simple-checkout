<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePageMeta({ layout: 'dashboard' })

const loading = ref(true)
const error = ref('')
const saving = ref(false)
const showAdvanced = ref(false)

// Account status
const chargesEnabled = ref(true)
const payoutsEnabled = ref(true)

// Balance
const balance = ref({ available: 0, pending: 0, currency: 'usd' })

// Business profile
const businessProfile = ref({ name: '', supportEmail: '', supportPhone: '', supportUrl: '' })
const statementDescriptor = ref('')
const showProfileModal = ref(false)
const profileForm = ref({ ...businessProfile.value, statementDescriptor: '' })

// Schedule
const schedule = ref({
  interval: 'daily' as 'daily' | 'weekly' | 'monthly' | 'manual',
  weeklyAnchor: 'monday' as string,
  monthlyAnchor: 1 as number,
  delayDays: 2 as number | 'minimum'
})
const showScheduleModal = ref(false)
const scheduleForm = ref({ ...schedule.value })

// Bank accounts
type BankAccount = { id: string, bankName: string, last4: string, routingNumber: string, currency: string, defaultForCurrency: boolean }
const bankAccounts = ref<BankAccount[]>([])
const showAddBankModal = ref(false)
const deletingBankId = ref('')
const settingDefaultBankId = ref('')
const addingBank = ref(false)
const bankForm = ref({ accountHolderName: '', routingNumber: '', accountNumber: '', accountType: 'individual' as 'individual' | 'company', setAsDefault: false })

// Payouts history
const payouts = ref<{
  id: string, amount: number, currency: string, status: string,
  method: string, type: string, automatic: boolean,
  arrivalDate: number, created: number, description: string | null,
  failureCode: string | null, failureMessage: string | null
}[]>([])
const hasMore = ref(false)
const loadingMore = ref(false)

// Manual payout
const showPayoutModal = ref(false)
const payoutAmount = ref(0)
const payoutDescription = ref('')
const payoutDestination = ref('')
const creatingPayout = ref(false)

// Stripe dashboard link
const openingDashboard = ref(false)

const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

onMounted(async () => {
  try {
    const [balanceRes, scheduleRes, payoutsRes] = await Promise.all([
      $fetch<{ data: typeof balance.value }>('/api/admin/payouts/balance'),
      $fetch<{ data: { chargesEnabled: boolean, payoutsEnabled: boolean, businessProfile: typeof businessProfile.value, statementDescriptor: string, schedule: typeof schedule.value, bankAccounts: BankAccount[] } }>('/api/admin/payouts/schedule'),
      $fetch<{ data: typeof payouts.value, hasMore: boolean }>('/api/admin/payouts')
    ])
    balance.value = balanceRes.data
    chargesEnabled.value = scheduleRes.data.chargesEnabled
    payoutsEnabled.value = scheduleRes.data.payoutsEnabled
    businessProfile.value = scheduleRes.data.businessProfile
    statementDescriptor.value = scheduleRes.data.statementDescriptor
    schedule.value = scheduleRes.data.schedule
    bankAccounts.value = scheduleRes.data.bankAccounts
    payouts.value = payoutsRes.data
    hasMore.value = payoutsRes.hasMore
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }, message?: string }
    error.value = e.data?.message || e.message || 'Failed to load payout data'
  }
  finally {
    loading.value = false
  }
})

// Stripe Express dashboard
async function openStripeDashboard() {
  openingDashboard.value = true
  try {
    const res = await $fetch<{ url: string }>('/api/admin/payouts/login-link', { method: 'POST' })
    window.open(res.url, '_blank')
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }, message?: string }
    error.value = e.data?.message || e.message || 'Failed to open Stripe dashboard'
  }
  finally {
    openingDashboard.value = false
  }
}

// Business profile
function openProfileModal() {
  profileForm.value = { ...businessProfile.value, statementDescriptor: statementDescriptor.value }
  showProfileModal.value = true
}
async function saveProfile() {
  saving.value = true
  error.value = ''
  try {
    await $fetch('/api/admin/payouts/business-profile', { method: 'PUT', body: profileForm.value })
    businessProfile.value = { ...profileForm.value }
    statementDescriptor.value = profileForm.value.statementDescriptor
    showProfileModal.value = false
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }, message?: string }
    error.value = e.data?.message || e.message || 'Failed to save profile'
  }
  finally {
    saving.value = false
  }
}

// Schedule
function openScheduleModal() {
  scheduleForm.value = { ...schedule.value }
  showScheduleModal.value = true
}
async function saveSchedule() {
  saving.value = true
  error.value = ''
  try {
    await $fetch('/api/admin/payouts/schedule', { method: 'PUT', body: scheduleForm.value })
    schedule.value = { ...scheduleForm.value }
    showScheduleModal.value = false
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }, message?: string }
    error.value = e.data?.message || e.message || 'Failed to update schedule'
  }
  finally {
    saving.value = false
  }
}

// Bank accounts
function openAddBankModal() {
  bankForm.value = { accountHolderName: '', routingNumber: '', accountNumber: '', accountType: 'individual', setAsDefault: bankAccounts.value.length === 0 }
  showAddBankModal.value = true
}
async function addBankAccount() {
  addingBank.value = true
  error.value = ''
  try {
    const res = await $fetch<{ data: BankAccount }>('/api/admin/payouts/bank-account', { method: 'POST', body: bankForm.value })
    if (bankForm.value.setAsDefault) {
      bankAccounts.value = bankAccounts.value.map(b => ({ ...b, defaultForCurrency: false }))
    }
    bankAccounts.value.push(res.data)
    showAddBankModal.value = false
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }, message?: string }
    error.value = e.data?.message || e.message || 'Failed to add bank account'
  }
  finally {
    addingBank.value = false
  }
}
async function setDefaultBank(id: string) {
  settingDefaultBankId.value = id
  try {
    await $fetch(`/api/admin/payouts/bank-account/${id}`, { method: 'PUT' })
    bankAccounts.value = bankAccounts.value.map(b => ({ ...b, defaultForCurrency: b.id === id }))
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }, message?: string }
    error.value = e.data?.message || e.message || 'Failed to set default'
  }
  finally {
    settingDefaultBankId.value = '' }
}
async function removeBank(id: string) {
  if (!confirm('Remove this bank account?')) return
  deletingBankId.value = id
  try {
    await $fetch(`/api/admin/payouts/bank-account/${id}`, { method: 'DELETE' })
    bankAccounts.value = bankAccounts.value.filter(b => b.id !== id)
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }, message?: string }
    error.value = e.data?.message || e.message || 'Failed to remove bank account'
  }
  finally {
    deletingBankId.value = ''
  }
}

// Bank logo color based on bank name
function bankColor(name: string): string {
  const colors = ['bg-blue-600', 'bg-indigo-600', 'bg-purple-600', 'bg-green-600', 'bg-red-600', 'bg-orange-500', 'bg-teal-600', 'bg-cyan-600']
  let hash = 0
  for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) & 0xffffffff
  return colors[Math.abs(hash) % colors.length]!
}
function bankInitials(name: string): string {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '??'
}

// Manual payout
function openPayoutModal() {
  payoutAmount.value = balance.value.available
  payoutDescription.value = ''
  payoutDestination.value = bankAccounts.value.find(b => b.defaultForCurrency)?.id || ''
  showPayoutModal.value = true
}
async function createPayout() {
  creatingPayout.value = true
  error.value = ''
  try {
    await $fetch('/api/admin/payouts/create', {
      method: 'POST',
      body: { amount: payoutAmount.value, description: payoutDescription.value || undefined, destination: payoutDestination.value || undefined }
    })
    showPayoutModal.value = false
    const [balanceRes, payoutsRes] = await Promise.all([
      $fetch<{ data: typeof balance.value }>('/api/admin/payouts/balance'),
      $fetch<{ data: typeof payouts.value, hasMore: boolean }>('/api/admin/payouts')
    ])
    balance.value = balanceRes.data
    payouts.value = payoutsRes.data
    hasMore.value = payoutsRes.hasMore
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }, message?: string }
    error.value = e.data?.message || e.message || 'Failed to create payout'
  }
  finally {
    creatingPayout.value = false
  }
}

async function loadMore() {
  if (!hasMore.value || loadingMore.value) return
  loadingMore.value = true
  try {
    const lastId = payouts.value[payouts.value.length - 1]?.id
    const res = await $fetch<{ data: typeof payouts.value, hasMore: boolean }>('/api/admin/payouts', { params: { startingAfter: lastId } })
    payouts.value.push(...res.data)
    hasMore.value = res.hasMore
  }
  catch { /* silently fail */ }
  finally { loadingMore.value = false }
}

function formatCurrency(amount: number) { return `$${amount.toFixed(2)}` }
function formatDate(timestamp: number) {
  return new Date(timestamp * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
function formatSchedule() {
  switch (schedule.value.interval) {
    case 'daily': return 'Daily'
    case 'weekly': return `Weekly on ${capitalize(schedule.value.weeklyAnchor)}s`
    case 'monthly': return `Monthly on the ${ordinal(schedule.value.monthlyAnchor)}`
    case 'manual': return 'Manual (on-demand only)'
    default: return schedule.value.interval
  }
}
function capitalize(s: string) { return s.charAt(0).toUpperCase() + s.slice(1) }
function ordinal(n: number) {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}
const statusClass = (status: string) => ({
  paid: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  in_transit: 'bg-blue-100 text-blue-700',
  failed: 'bg-red-100 text-red-700',
  canceled: 'bg-gray-100 text-gray-500'
}[status] || 'bg-gray-100 text-gray-600')
</script>

<template>
  <div>
    <h1 class="text-2xl font-semibold text-gray-900 mb-6">
      Payouts & Finances
    </h1>

    <div v-if="loading" class="text-center text-gray-500 py-8">Loading...</div>
    <div v-if="error" class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700 mb-4">{{ error }}</div>

    <!-- Onboarding banners -->
    <div v-if="!loading && !chargesEnabled" class="p-4 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-800 mb-4 flex items-start gap-3">
      <span class="text-lg">⚠️</span>
      <div>
        <p class="font-semibold">Payments not yet active</p>
        <p class="mt-1">Your Stripe account setup is incomplete. Complete onboarding in the Stripe dashboard to start accepting payments.</p>
      </div>
    </div>
    <div v-if="!loading && chargesEnabled && !payoutsEnabled" class="p-4 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-800 mb-4 flex items-start gap-3">
      <span class="text-lg">⚠️</span>
      <div>
        <p class="font-semibold">Payouts not yet active</p>
        <p class="mt-1">Payments are working but payouts to your bank are paused. Complete your Stripe account verification to enable payouts.</p>
      </div>
    </div>

    <template v-if="!loading">
      <!-- Balance Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div class="bg-white shadow rounded-lg p-6">
          <div class="text-sm text-gray-500">Available Balance</div>
          <div class="text-3xl font-bold text-green-700 mt-1">{{ formatCurrency(balance.available) }}</div>
          <button v-if="balance.available > 0 && payoutsEnabled" class="mt-3 text-sm text-primary hover:text-primary-dark" @click="openPayoutModal">
            Pay out now
          </button>
        </div>
        <div class="bg-white shadow rounded-lg p-6">
          <div class="text-sm text-gray-500">Pending Balance</div>
          <div class="text-3xl font-bold text-gray-900 mt-1">{{ formatCurrency(balance.pending) }}</div>
          <p class="mt-2 text-xs text-gray-400">Funds in transit (typically 2 business days)</p>
        </div>
        <div class="bg-white shadow rounded-lg p-6">
          <div class="text-sm text-gray-500">Payout Schedule</div>
          <div class="text-lg font-semibold text-gray-900 mt-1">{{ formatSchedule() }}</div>
          <button class="mt-3 text-sm text-primary hover:text-primary-dark" @click="openScheduleModal">
            Change schedule
          </button>
        </div>
      </div>

      <!-- Tax Documents -->
      <div class="bg-white shadow rounded-lg p-6 mb-6">
        <div class="flex items-start justify-between">
          <div>
            <h2 class="text-lg font-medium text-gray-900">Tax Documents</h2>
            <p class="text-sm text-gray-500 mt-1">
              Stripe files your 1099-K directly with the IRS and makes it available in your Stripe Express dashboard.
              You'll receive a copy once you exceed the reporting threshold for the tax year.
            </p>
          </div>
          <button
            class="ml-4 shrink-0 px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-dark rounded-md flex items-center gap-2 disabled:opacity-50"
            :disabled="openingDashboard"
            @click="openStripeDashboard"
          >
            <svg v-if="!openingDashboard" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            {{ openingDashboard ? 'Opening...' : 'Open Stripe Dashboard' }}
          </button>
        </div>
      </div>

      <!-- More / Advanced Settings toggle -->
      <button
        class="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 mb-4 group"
        @click="showAdvanced = !showAdvanced"
      >
        <svg
          class="w-4 h-4 transition-transform"
          :class="showAdvanced ? 'rotate-180' : ''"
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
        {{ showAdvanced ? 'Hide settings' : 'More settings' }}
      </button>

      <!-- Advanced: Business Profile + Bank Accounts -->
      <template v-if="showAdvanced">
        <!-- Business Profile -->
        <div class="bg-white shadow rounded-lg p-6 mb-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-medium text-gray-900">Business Profile</h2>
            <button class="text-sm text-primary hover:text-primary-dark" @click="openProfileModal">Edit</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p class="text-xs text-gray-500 mb-0.5">Business Name (on receipts)</p>
              <p class="text-gray-900 font-medium">{{ businessProfile.name || '—' }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500 mb-0.5">Statement Descriptor</p>
              <p class="text-gray-900 font-medium font-mono">{{ statementDescriptor || '—' }}</p>
              <p class="text-xs text-gray-400 mt-0.5">Appears on customer bank statements</p>
            </div>
            <div>
              <p class="text-xs text-gray-500 mb-0.5">Support Email</p>
              <p class="text-gray-900">{{ businessProfile.supportEmail || '—' }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500 mb-0.5">Support Phone</p>
              <p class="text-gray-900">{{ businessProfile.supportPhone || '—' }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500 mb-0.5">Support URL</p>
              <p class="text-gray-900">{{ businessProfile.supportUrl || '—' }}</p>
            </div>
          </div>
        </div>

        <!-- Bank Accounts -->
        <div class="bg-white shadow rounded-lg p-6 mb-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-medium text-gray-900">Bank Accounts</h2>
            <button class="text-sm text-primary hover:text-primary-dark" @click="openAddBankModal">+ Add account</button>
          </div>
          <div v-if="bankAccounts.length === 0" class="text-sm text-gray-500 py-2">No bank accounts added yet.</div>
          <div class="space-y-2">
            <div
              v-for="ba in bankAccounts"
              :key="ba.id"
              class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div class="flex items-center gap-3">
                <!-- Bank logo -->
                <div class="w-10 h-10 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0" :class="bankColor(ba.bankName || 'Bank')">
                  <svg class="w-5 h-5 opacity-30 absolute" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M2 10h20M12 3L2 10h20L12 3zM4 10v9m4-9v9m4-9v9m4-9v9M2 19h20" />
                  </svg>
                  <span class="relative">{{ bankInitials(ba.bankName || 'Bank') }}</span>
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-medium text-gray-900">{{ ba.bankName || 'Bank Account' }}</span>
                    <span v-if="ba.defaultForCurrency" class="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">Default</span>
                  </div>
                  <span class="text-xs text-gray-500">****{{ ba.last4 }} · {{ ba.currency.toUpperCase() }}</span>
                </div>
              </div>
              <div class="flex items-center gap-3 text-sm">
                <button
                  v-if="!ba.defaultForCurrency"
                  class="text-gray-500 hover:text-primary"
                  :disabled="settingDefaultBankId === ba.id"
                  @click="setDefaultBank(ba.id)"
                >
                  {{ settingDefaultBankId === ba.id ? 'Setting...' : 'Set default' }}
                </button>
                <button
                  v-if="!ba.defaultForCurrency"
                  class="text-red-500 hover:text-red-700"
                  :disabled="deletingBankId === ba.id"
                  @click="removeBank(ba.id)"
                >
                  {{ deletingBankId === ba.id ? 'Removing...' : 'Remove' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- Payout History -->
      <div class="bg-white shadow rounded-lg overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Payout History</h2>
        </div>
        <table class="w-full text-sm">
          <thead>
            <tr class="text-left text-gray-500 border-b border-gray-200">
              <th class="px-6 py-3">Date</th>
              <th class="px-6 py-3 text-right">Amount</th>
              <th class="px-6 py-3">Status</th>
              <th class="px-6 py-3">Arrival</th>
              <th class="px-6 py-3">Type</th>
              <th class="px-6 py-3">Description</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="payout in payouts" :key="payout.id" class="border-b border-gray-100">
              <td class="px-6 py-3 text-gray-900">{{ formatDate(payout.created) }}</td>
              <td class="px-6 py-3 text-right font-medium text-gray-900">{{ formatCurrency(payout.amount) }}</td>
              <td class="px-6 py-3">
                <span class="text-xs px-2 py-0.5 rounded-full" :class="statusClass(payout.status)">{{ payout.status }}</span>
              </td>
              <td class="px-6 py-3 text-gray-600">{{ formatDate(payout.arrivalDate) }}</td>
              <td class="px-6 py-3 text-gray-500">{{ payout.automatic ? 'Auto' : 'Manual' }}</td>
              <td class="px-6 py-3 text-gray-500">
                {{ payout.description || '-' }}
                <div v-if="payout.failureMessage" class="text-xs text-red-600 mt-0.5">{{ payout.failureMessage }}</div>
              </td>
            </tr>
            <tr v-if="payouts.length === 0">
              <td colspan="6" class="px-6 py-8 text-center text-gray-500">No payouts yet</td>
            </tr>
          </tbody>
        </table>
        <div v-if="hasMore" class="px-6 py-3 border-t text-center">
          <button class="text-sm text-primary hover:text-primary-dark" :disabled="loadingMore" @click="loadMore">
            {{ loadingMore ? 'Loading...' : 'Load more' }}
          </button>
        </div>
      </div>
    </template>

    <!-- Business Profile Modal -->
    <div v-if="showProfileModal" class="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full z-50">
      <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-5/12 shadow-lg rounded-md bg-white">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Business Profile</h3>
        <form class="space-y-4" @submit.prevent="saveProfile">
          <div>
            <label class="label">Business Name <span class="text-gray-400 font-normal">(shown on receipts)</span></label>
            <input v-model="profileForm.name" type="text" class="input" placeholder="Mario's Pizza" />
          </div>
          <div>
            <label class="label">Statement Descriptor <span class="text-gray-400 font-normal">(5–22 chars)</span></label>
            <input v-model="profileForm.statementDescriptor" type="text" maxlength="22" class="input font-mono uppercase" placeholder="MARIOS PIZZA" />
            <p class="mt-1 text-xs text-gray-400">Appears on customer bank statements. Letters, numbers, spaces and hyphens only.</p>
          </div>
          <div>
            <label class="label">Support Email</label>
            <input v-model="profileForm.supportEmail" type="email" class="input" placeholder="support@mariospizza.com" />
          </div>
          <div>
            <label class="label">Support Phone</label>
            <input v-model="profileForm.supportPhone" type="tel" class="input" placeholder="+1 555 000 0000" />
          </div>
          <div>
            <label class="label">Support URL</label>
            <input v-model="profileForm.supportUrl" type="url" class="input" placeholder="https://mariospizza.com" />
          </div>
          <div v-if="error" class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">{{ error }}</div>
          <div class="flex justify-end space-x-3 pt-4">
            <button type="button" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50" @click="showProfileModal = false">Cancel</button>
            <button type="submit" :disabled="saving" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark disabled:opacity-50">
              {{ saving ? 'Saving...' : 'Save Profile' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Add Bank Account Modal -->
    <div v-if="showAddBankModal" class="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full z-50">
      <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-5/12 shadow-lg rounded-md bg-white">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Add Bank Account</h3>
        <form class="space-y-4" @submit.prevent="addBankAccount">
          <div>
            <label class="label">Account Holder Name</label>
            <input v-model="bankForm.accountHolderName" type="text" required class="input" placeholder="Mario Rossi" />
          </div>
          <div>
            <label class="label">Account Holder Type</label>
            <select v-model="bankForm.accountType" class="input h-11">
              <option value="individual">Individual</option>
              <option value="company">Company</option>
            </select>
          </div>
          <div>
            <label class="label">Routing Number</label>
            <input v-model="bankForm.routingNumber" type="text" required maxlength="9" minlength="9" class="input font-mono" placeholder="110000000" />
          </div>
          <div>
            <label class="label">Account Number</label>
            <input v-model="bankForm.accountNumber" type="text" required class="input font-mono" placeholder="000123456789" />
          </div>
          <div class="flex items-center gap-2">
            <input id="setDefault" v-model="bankForm.setAsDefault" type="checkbox" class="rounded" />
            <label for="setDefault" class="text-sm text-gray-700">Set as default payout account</label>
          </div>
          <div v-if="error" class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">{{ error }}</div>
          <div class="flex justify-end space-x-3 pt-4">
            <button type="button" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50" @click="showAddBankModal = false">Cancel</button>
            <button type="submit" :disabled="addingBank" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark disabled:opacity-50">
              {{ addingBank ? 'Adding...' : 'Add Account' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Schedule Modal -->
    <div v-if="showScheduleModal" class="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full z-50">
      <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-1/3 shadow-lg rounded-md bg-white">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Payout Schedule</h3>
        <form class="space-y-4" @submit.prevent="saveSchedule">
          <div>
            <label class="label">Frequency</label>
            <select v-model="scheduleForm.interval" class="input h-11">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="manual">Manual (on-demand only)</option>
            </select>
          </div>
          <div v-if="scheduleForm.interval === 'weekly'">
            <label class="label">Day of Week</label>
            <select v-model="scheduleForm.weeklyAnchor" class="input h-11">
              <option v-for="day in weekdays" :key="day" :value="day">{{ capitalize(day) }}</option>
            </select>
          </div>
          <div v-if="scheduleForm.interval === 'monthly'">
            <label class="label">Day of Month</label>
            <input v-model.number="scheduleForm.monthlyAnchor" type="number" min="1" max="31" class="input" />
            <p class="mt-1 text-xs text-gray-500">For months with fewer days, payout happens on the last day.</p>
          </div>
          <div v-if="error" class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">{{ error }}</div>
          <div class="flex justify-end space-x-3 pt-4">
            <button type="button" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50" @click="showScheduleModal = false">Cancel</button>
            <button type="submit" :disabled="saving" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark disabled:opacity-50">
              {{ saving ? 'Saving...' : 'Update Schedule' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Manual Payout Modal -->
    <div v-if="showPayoutModal" class="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full z-50">
      <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-1/3 shadow-lg rounded-md bg-white">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Create Manual Payout</h3>
        <form class="space-y-4" @submit.prevent="createPayout">
          <div>
            <label class="label">Amount ($)</label>
            <input v-model.number="payoutAmount" type="number" min="0.01" :max="balance.available" step="0.01" required class="input" />
            <p class="mt-1 text-xs text-gray-500">Available: {{ formatCurrency(balance.available) }}</p>
          </div>
          <div v-if="bankAccounts.length > 1">
            <label class="label">Destination</label>
            <select v-model="payoutDestination" class="input h-11">
              <option v-for="ba in bankAccounts" :key="ba.id" :value="ba.id">
                {{ ba.bankName || 'Bank' }} ****{{ ba.last4 }}{{ ba.defaultForCurrency ? ' (default)' : '' }}
              </option>
            </select>
          </div>
          <div>
            <label class="label">Description (optional)</label>
            <input v-model="payoutDescription" type="text" placeholder="e.g., Weekly payout" class="input" />
          </div>
          <div v-if="error" class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">{{ error }}</div>
          <div class="flex justify-end space-x-3 pt-4">
            <button type="button" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50" @click="showPayoutModal = false">Cancel</button>
            <button type="submit" :disabled="creatingPayout || payoutAmount <= 0 || payoutAmount > balance.available" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark disabled:opacity-50">
              {{ creatingPayout ? 'Processing...' : `Pay out ${formatCurrency(payoutAmount)}` }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
