<script setup lang="ts">
import { UserPlus, Loader, AlertCircle, CheckCircle, Trash2, Pencil, X } from 'lucide-vue-next'
import type { AdminPermissions, AdminRole } from '~~/types'
import { ROLE_LABELS, DEFAULT_SUB_ADMIN_PERMISSIONS } from '~~/types'

definePageMeta({ layout: 'dashboard' })

interface TeamMember {
  id: number
  email: string
  name: string
  isSuperAdmin: boolean
  isSubAdmin: boolean
  isCpa: boolean
  emailVerified: boolean
  localAccountEmailVerified: boolean
  createdAt: number
  permissions: AdminPermissions | null
  posAdmin?: boolean
}

const loading = ref(true)
const saving = ref(false)
const error = ref('')
const success = ref('')
const members = ref<TeamMember[]>([])

// Invite form
const showInviteForm = ref(false)
const inviteEmail = ref('')
const inviteName = ref('')
const inviteRole = ref<'super_admin' | 'sub_admin' | 'cpa'>('sub_admin')
const invitePermissions = ref<AdminPermissions>({ ...DEFAULT_SUB_ADMIN_PERMISSIONS })

// Edit modal
const editingMember = ref<TeamMember | null>(null)
const editRole = ref<AdminRole>('sub_admin')
const editPermissions = ref<AdminPermissions>({ ...DEFAULT_SUB_ADMIN_PERMISSIONS })

const permissionLabels: { key: keyof AdminPermissions, label: string, description: string, warning?: string }[] = [
  { key: 'menuEditing', label: 'Menu Editing', description: 'Full access to menu management. Tab hidden without this.' },
  { key: 'customers', label: 'Customers', description: 'View customer profiles and order history.' },
  { key: 'orderEdit', label: 'Order Edit', description: 'Edit and cancel orders.', warning: 'Turning this off also hides the Edit Order and Cancel buttons.' },
  { key: 'orderRefund', label: 'Order Refund', description: 'Issue refunds. Also controls access to Transactions tab.', warning: 'Disabling this also removes Transactions tab access.' },
  { key: 'coupons', label: 'Coupons', description: 'Create and manage discount coupons.' },
  { key: 'taxRates', label: 'Tax Rates', description: 'View and edit tax categories. Tab hidden without this.' },
  { key: 'tips', label: 'Tips & Service Charges', description: 'Configure tip modes and rates. Tab hidden without this.' }
]

function roleOf(m: TeamMember): AdminRole {
  if (m.isSuperAdmin) return 'super_admin'
  if (m.isSubAdmin) return 'sub_admin'
  return 'cpa'
}

function isVerified(m: TeamMember) {
  return m.emailVerified || m.localAccountEmailVerified
}

async function fetchMembers() {
  loading.value = true
  try {
    const res = await $fetch<{ data: TeamMember[] }>('/api/admin/team')
    members.value = res.data
  }
  catch (e: any) {
    error.value = e?.data?.message || 'Failed to load team members.'
  }
  finally {
    loading.value = false
  }
}

async function submitInvite() {
  saving.value = true
  error.value = ''
  success.value = ''
  try {
    await $fetch('/api/admin/team/invite', {
      method: 'POST',
      body: {
        email: inviteEmail.value,
        name: inviteName.value,
        role: inviteRole.value,
        permissions: inviteRole.value === 'sub_admin' ? invitePermissions.value : undefined
      }
    })
    success.value = `Invite sent to ${inviteEmail.value}.`
    inviteEmail.value = ''
    inviteName.value = ''
    inviteRole.value = 'sub_admin'
    invitePermissions.value = { ...DEFAULT_SUB_ADMIN_PERMISSIONS }
    showInviteForm.value = false
    await fetchMembers()
  }
  catch (e: any) {
    error.value = e?.data?.message || 'Failed to send invite.'
  }
  finally {
    saving.value = false
  }
}

function openEdit(m: TeamMember) {
  editingMember.value = m
  editRole.value = roleOf(m)
  editPermissions.value = m.permissions
    ? { ...m.permissions }
    : { ...DEFAULT_SUB_ADMIN_PERMISSIONS }
}

async function submitEdit() {
  if (!editingMember.value) return
  // Demoting a Full Admin who uses the POS deletes their POS admin account
  // outright (never a silent downgrade) — make sure that's understood.
  if (editingMember.value.isSuperAdmin && editingMember.value.posAdmin && editRole.value !== 'super_admin') {
    const ok = confirm(
      `${editingMember.value.name} is a POS Admin User. Changing their role from Full Admin will DELETE their POS account and PIN — they will no longer be able to sign in on the restaurant iPad. Continue?`
    )
    if (!ok) return
  }
  saving.value = true
  error.value = ''
  success.value = ''
  try {
    await $fetch(`/api/admin/team/${editingMember.value.id}`, {
      method: 'PUT',
      body: {
        role: editRole.value,
        permissions: editRole.value === 'sub_admin' ? editPermissions.value : undefined
      }
    })
    success.value = 'Team member updated.'
    editingMember.value = null
    await fetchMembers()
  }
  catch (e: any) {
    error.value = e?.data?.message || 'Failed to update.'
  }
  finally {
    saving.value = false
  }
}

async function resendInvite(m: TeamMember) {
  try {
    await $fetch(`/api/admin/team/${m.id}/resend-invite`, { method: 'POST' })
    success.value = `Invite resent to ${m.email}.`
  }
  catch (e: any) {
    error.value = e?.data?.message || 'Failed to resend invite.'
  }
}

async function removeMember(m: TeamMember) {
  const posWarning = m.posAdmin
    ? `\n\n${m.name} is also a POS Admin User — removing them deletes their POS account and PIN, and they will no longer be able to sign in on the restaurant iPad.`
    : ''
  if (!confirm(`Remove ${m.name} (${m.email}) from the team?${posWarning}`)) return
  saving.value = true
  error.value = ''
  try {
    await $fetch(`/api/admin/team/${m.id}`, { method: 'DELETE' })
    success.value = `${m.name} removed from the team.`
    await fetchMembers()
  }
  catch (e: any) {
    error.value = e?.data?.message || 'Failed to remove member.'
  }
  finally {
    saving.value = false
  }
}

async function cancelInvite(m: TeamMember) {
  if (!confirm(`Cancel invitation for ${m.name} (${m.email})?`)) return
  try {
    await $fetch(`/api/admin/team/${m.id}/cancel-invite`, { method: 'POST' })
    success.value = `Invitation cancelled for ${m.name}.`
    await fetchMembers()
  }
  catch (e: any) {
    error.value = e?.data?.message || 'Failed to cancel invitation.'
  }
}

onMounted(fetchMembers)
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">
          Team
        </h1>
        <p class="text-sm text-gray-500 mt-1">
          Manage who has access to your admin dashboard and what they can do.
        </p>
      </div>
      <button
        class="mt-3 sm:mt-0 inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary-dark transition-colors"
        @click="showInviteForm = !showInviteForm"
      >
        <UserPlus class="w-4 h-4" />
        Invite Member
      </button>
    </div>

    <!-- Alerts -->
    <div v-if="error" class="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-2">
      <AlertCircle class="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
      <p class="text-red-800 text-sm">{{ error }}</p>
    </div>
    <div v-if="success" class="mb-4 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-2">
      <CheckCircle class="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
      <p class="text-green-800 text-sm">{{ success }}</p>
    </div>

    <!-- Invite Form -->
    <div v-if="showInviteForm" class="bg-white shadow rounded-lg p-6 mb-6">
      <h2 class="text-lg font-medium text-gray-900 mb-4">
        Invite New Team Member
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label class="label">Name</label>
          <input v-model="inviteName" type="text" class="input" placeholder="Jane Smith">
        </div>
        <div>
          <label class="label">Email</label>
          <input v-model="inviteEmail" type="email" class="input" placeholder="jane@example.com">
        </div>
        <div>
          <label class="label">Role</label>
          <select v-model="inviteRole" class="input h-11">
            <option value="super_admin">Full Admin</option>
            <option value="sub_admin">Team Member</option>
            <option value="cpa">External CPA</option>
          </select>
        </div>
      </div>

      <!-- Sub-admin permissions -->
      <div v-if="inviteRole === 'sub_admin'" class="border border-amber-200 bg-amber-50 rounded-lg p-4 mb-4">
        <p class="text-sm font-medium text-amber-800 mb-3">
          Permissions — Team members have order edit and refund enabled by default. Review before sending.
        </p>
        <div class="space-y-3">
          <div v-for="perm in permissionLabels" :key="perm.key" class="flex items-start gap-3">
            <input
              :id="`invite-${perm.key}`"
              v-model="invitePermissions[perm.key]"
              type="checkbox"
              class="h-4 w-4 text-primary mt-0.5 rounded border-gray-300"
            >
            <label :for="`invite-${perm.key}`" class="cursor-pointer">
              <span class="text-sm font-medium text-gray-800">{{ perm.label }}</span>
              <span class="block text-xs text-gray-500">{{ perm.description }}</span>
              <span v-if="perm.warning && invitePermissions[perm.key] === false" class="block text-xs text-amber-700 font-medium mt-0.5">⚠ {{ perm.warning }}</span>
            </label>
          </div>
        </div>
      </div>

      <!-- Full Admin info -->
      <div v-else-if="inviteRole === 'super_admin'" class="border border-purple-200 bg-purple-50 rounded-lg p-4 mb-4">
        <p class="text-sm text-purple-800">
          <strong>Full Admin</strong> has unrestricted access to all features including settings, payouts, and team management.
        </p>
      </div>

      <!-- CPA info -->
      <div v-else class="border border-blue-200 bg-blue-50 rounded-lg p-4 mb-4">
        <p class="text-sm text-blue-800">
          <strong>External CPA</strong> access includes: Tax Rates, Tips & Service Charges, Annual Tax Report, and read-only order history. No access to customer data, coupons, settings, or payouts.
        </p>
      </div>

      <div class="flex gap-3">
        <button
          :disabled="saving || !inviteEmail || !inviteName"
          class="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary-dark disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          @click="submitInvite"
        >
          <Loader v-if="saving" class="w-4 h-4 animate-spin" />
          Send Invite
        </button>
        <button
          class="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
          @click="showInviteForm = false"
        >
          Cancel
        </button>
      </div>
    </div>

    <!-- Member List -->
    <div v-if="loading" class="flex justify-center py-12">
      <Loader class="w-8 h-8 animate-spin text-primary" />
    </div>

    <div v-else class="bg-white shadow rounded-lg divide-y divide-gray-100">
      <div
        v-for="m in members"
        :key="m.id"
        class="flex items-center justify-between px-6 py-4"
      >
        <div class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm shrink-0">
            {{ m.name.charAt(0).toUpperCase() }}
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="font-medium text-gray-900">{{ m.name }}</span>
              <span
                class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                :class="{
                  'bg-purple-100 text-purple-800': m.isSuperAdmin,
                  'bg-blue-100 text-blue-800': m.isSubAdmin,
                  'bg-teal-100 text-teal-800': m.isCpa
                }"
              >
                {{ ROLE_LABELS[roleOf(m)] }}
              </span>
              <span
                v-if="m.posAdmin"
                class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800"
                title="Has a POS admin account on the restaurant iPad"
              >
                POS Admin User
              </span>
              <span
                v-if="!isVerified(m)"
                class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"
              >
                Invite Pending
                <button
                  class="underline hover:no-underline font-medium"
                  title="Resend invite email"
                  @click.stop="resendInvite(m)"
                >Resend</button>
              </span>
            </div>
            <span class="text-sm text-gray-500">{{ m.email }}</span>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            class="p-1.5 text-gray-400 hover:text-primary hover:bg-gray-100 rounded transition-colors"
            title="Edit"
            @click="openEdit(m)"
          >
            <Pencil class="w-4 h-4" />
          </button>
          <button
            v-if="!isVerified(m)"
            class="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Cancel invitation"
            @click="cancelInvite(m)"
          >
            <X class="w-4 h-4" />
          </button>
          <button
            v-else
            class="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Remove"
            @click="removeMember(m)"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </div>

      <div v-if="members.length === 0" class="px-6 py-10 text-center text-gray-500 text-sm">
        No team members yet. Invite someone to get started.
      </div>
    </div>

    <!-- Edit Modal -->
    <div v-if="editingMember" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="editingMember = null" />
      <div class="relative bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">
          Edit {{ editingMember.name }}
        </h2>

        <div class="mb-4">
          <label class="label">Role</label>
          <select v-model="editRole" class="input h-11">
            <option value="super_admin">Full Admin</option>
            <option value="sub_admin">Team Member</option>
            <option value="cpa">External CPA</option>
          </select>
        </div>

        <div v-if="editRole === 'sub_admin'" class="border border-amber-200 bg-amber-50 rounded-lg p-4 mb-4">
          <p class="text-sm font-medium text-amber-800 mb-3">
            Permissions
          </p>
          <div class="space-y-3">
            <div v-for="perm in permissionLabels" :key="perm.key" class="flex items-start gap-3">
              <input
                :id="`edit-${perm.key}`"
                v-model="editPermissions[perm.key]"
                type="checkbox"
                class="h-4 w-4 text-primary mt-0.5 rounded border-gray-300"
              >
              <label :for="`edit-${perm.key}`" class="cursor-pointer">
                <span class="text-sm font-medium text-gray-800">{{ perm.label }}</span>
                <span class="block text-xs text-gray-500">{{ perm.description }}</span>
                <span v-if="perm.warning && editPermissions[perm.key] === false" class="block text-xs text-amber-700 font-medium mt-0.5">⚠ {{ perm.warning }}</span>
              </label>
            </div>
          </div>
        </div>

        <div v-else-if="editRole === 'super_admin'" class="border border-purple-200 bg-purple-50 rounded-lg p-4 mb-4">
          <p class="text-sm text-purple-800">
            <strong>Full Admin</strong> has unrestricted access to all features including settings, payouts, and team management.
          </p>
        </div>

        <div v-else class="border border-blue-200 bg-blue-50 rounded-lg p-4 mb-4">
          <p class="text-sm text-blue-800">
            <strong>External CPA</strong> access includes: Tax Rates, Tips, Annual Tax Report, and read-only orders. No customer data, coupons, settings, or payouts.
          </p>
        </div>

        <div class="flex gap-3">
          <button
            :disabled="saving"
            class="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary-dark disabled:bg-gray-300 transition-colors"
            @click="submitEdit"
          >
            <Loader v-if="saving" class="w-4 h-4 animate-spin" />
            Save Changes
          </button>
          <button
            class="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
            @click="editingMember = null"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
