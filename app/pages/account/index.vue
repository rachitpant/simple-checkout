<script setup lang="ts">
import { ref } from 'vue'
import { vMaska } from 'maska/vue'
import { showSuccessToast, showErrorToast } from '~/utils/toast'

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
          <p class="mt-1 text-xs text-primary">
            <NuxtLink
              to="#"
              class="hover:underline"
            >
              Change email used for account login
            </NuxtLink>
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
  </div>
</template>
