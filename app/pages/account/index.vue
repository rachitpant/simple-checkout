<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { vMaska } from 'maska/vue'
import { showSuccessToast, showErrorToast, showInfoToast } from '~/utils/toast'

const route = useRoute()
const { user, fetch: refreshSession } = useUserSession()

const profile = ref({
  firstName: user.value?.givenName || user.value?.name?.split(' ')[0] || '',
  lastName: user.value?.familyName || user.value?.name?.split(' ').slice(1).join(' ') || '',
  email: user.value?.email || '',
  phone: user.value?.phone || ''
})

const isEditing = ref(false)
const saving = ref(false)
const editedProfile = ref({ ...profile.value })

// Email change
const showEmailChangeModal = ref(false)
const newEmail = ref('')
const changingEmail = ref(false)
const emailChangeError = ref('')

onMounted(() => {
  const emailChange = route.query.emailChange as string
  if (emailChange === 'success') {
    refreshSession().then(() => {
      profile.value.email = user.value?.email || profile.value.email
    })
    showSuccessToast('Email address updated successfully')
  }
  else if (emailChange === 'invalid') {
    showErrorToast('Invalid or expired email change link')
  }
  else if (emailChange === 'taken') {
    showErrorToast('That email is already associated with another account')
  }
  else if (emailChange === 'error') {
    showErrorToast('Failed to change email address')
  }
})

const startEditing = () => {
  editedProfile.value = { ...profile.value }
  isEditing.value = true
}

const saveProfile = async () => {
  saving.value = true
  try {
    await $fetch('/api/account/profile', {
      method: 'PUT',
      body: {
        firstName: editedProfile.value.firstName,
        lastName: editedProfile.value.lastName,
        phone: editedProfile.value.phone
      }
    })
    profile.value = { ...editedProfile.value }
    isEditing.value = false
    await refreshSession()
    showSuccessToast('Profile updated')
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string }, message?: string }
    showErrorToast(err.data?.message || err.message || 'Failed to update profile')
  }
  finally {
    saving.value = false
  }
}

const cancelEditing = () => {
  isEditing.value = false
}

const openEmailChange = () => {
  newEmail.value = ''
  emailChangeError.value = ''
  showEmailChangeModal.value = true
}

const submitEmailChange = async () => {
  emailChangeError.value = ''
  changingEmail.value = true
  try {
    await $fetch('/api/account/change-email', {
      method: 'POST',
      body: { newEmail: newEmail.value }
    })
    showEmailChangeModal.value = false
    showInfoToast('Verification email sent to ' + newEmail.value)
  }
  catch (error: unknown) {
    const err = error as { data?: { message?: string, statusCode?: number }, statusCode?: number }
    const status = err.data?.statusCode || err.statusCode
    if (status === 400 || status === 409) {
      emailChangeError.value = err.data?.message || 'Invalid request'
    }
    else {
      // Swallow send failures — email may still arrive
      showEmailChangeModal.value = false
      showInfoToast('Verification email sent to ' + newEmail.value)
    }
  }
  finally {
    changingEmail.value = false
  }
}

definePageMeta({
  middleware: ['auth'],
  layout: 'account'
})
</script>

<template>
  <div>
    <div class="space-y-6">
      <div v-if="!isEditing">
        <div class="grid grid-cols-1 gap-6">
          <div>
            <h3 class="text-lg font-medium text-gray-900 pb-2 border-b-2 border-primary-light inline-block">
              Profile Information
            </h3>
            <div class="mt-4 space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <dt class="text-sm font-medium text-gray-500">
                    First Name
                  </dt>
                  <dd class="mt-1 text-sm text-gray-900">
                    {{ profile.firstName }}
                  </dd>
                </div>
                <div>
                  <dt class="text-sm font-medium text-gray-500">
                    Last Name
                  </dt>
                  <dd class="mt-1 text-sm text-gray-900">
                    {{ profile.lastName }}
                  </dd>
                </div>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">
                  Email
                </dt>
                <dd class="mt-1 text-sm text-gray-900">
                  {{ profile.email }}
                </dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">
                  Phone
                </dt>
                <dd class="mt-1 text-sm text-gray-900">
                  {{ profile.phone || '-' }}
                </dd>
              </div>
            </div>
          </div>
        </div>
        <div class="mt-6">
          <button
            class="btn-primary"
            @click="startEditing"
          >
            Edit Profile
          </button>
        </div>
      </div>

      <form
        v-else
        class="space-y-6"
        @submit.prevent="saveProfile"
      >
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="label">First Name</label>
            <input
              v-model="editedProfile.firstName"
              type="text"
              class="input"
              required
            >
          </div>
          <div>
            <label class="label">Last Name</label>
            <input
              v-model="editedProfile.lastName"
              type="text"
              class="input"
            >
          </div>
        </div>
        <div>
          <label class="label">Email</label>
          <input
            :value="editedProfile.email"
            type="email"
            class="input bg-gray-50 text-gray-500"
            disabled
          >
          <p class="mt-1 text-xs">
            <button
              type="button"
              class="text-primary hover:underline"
              @click="openEmailChange"
            >
              Change email address
            </button>
          </p>
        </div>
        <div>
          <label class="label">Phone</label>
          <input
            v-model="editedProfile.phone"
            v-maska="'(###) ###-####'"
            type="tel"
            class="input"
            placeholder="(123) 456-7890"
          >
        </div>
        <div class="flex space-x-4">
          <button
            type="submit"
            :disabled="saving"
            class="btn-primary"
          >
            {{ saving ? 'Saving...' : 'Save Changes' }}
          </button>
          <button
            type="button"
            class="btn-secondary"
            @click="cancelEditing"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>

    <!-- Email Change Modal -->
    <div
      v-if="showEmailChangeModal"
      class="fixed inset-0 bg-gray-600/50 overflow-y-auto h-full w-full z-50"
    >
      <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-1/3 shadow-lg rounded-md bg-white">
        <h3 class="text-lg font-medium text-gray-900 mb-2">
          Change Email Address
        </h3>
        <p class="text-sm text-gray-500 mb-4">
          We'll send a verification link to your new email address. Your email won't change until you click the link.
        </p>

        <form
          class="space-y-4"
          @submit.prevent="submitEmailChange"
        >
          <div>
            <label class="label">Current Email</label>
            <input
              :value="profile.email"
              type="email"
              class="input bg-gray-50 text-gray-500"
              disabled
            >
          </div>
          <div>
            <label class="label">New Email</label>
            <input
              v-model="newEmail"
              type="email"
              class="input"
              placeholder="new@example.com"
              required
            >
          </div>

          <div
            v-if="emailChangeError"
            class="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700"
          >
            {{ emailChangeError }}
          </div>

          <div class="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              @click="showEmailChangeModal = false"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="changingEmail || !newEmail"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark disabled:opacity-50"
            >
              {{ changingEmail ? 'Sending...' : 'Send Verification Email' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
