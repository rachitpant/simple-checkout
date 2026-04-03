<script setup lang="ts">
import { ref } from 'vue'

const { user } = useUserSession()

const profile = ref({
  firstName: user.value?.name.split(' ')[0] || '',
  lastName: user.value?.name.split(' ')[1] || '',
  email: user.value?.email || '',
  phone: user.value?.phone || ''
})

const isEditing = ref(false)
const editedProfile = ref({ ...profile.value })

const startEditing = () => {
  editedProfile.value = { ...profile.value }
  isEditing.value = true
}

const saveProfile = () => {
  profile.value = { ...editedProfile.value }
  isEditing.value = false
  // TODO: Implement API call to update user profile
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
                  {{ profile.phone }}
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
              required
            >
          </div>
        </div>
        <div>
          <label class="label">Email</label>
          <input
            v-model="editedProfile.email"
            type="email"
            class="input"
            required
          >
        </div>
        <div>
          <label class="label">Phone</label>
          <input
            v-model="editedProfile.phone"
            type="tel"
            class="input"
            required
          >
        </div>
        <div class="flex space-x-4">
          <button
            type="submit"
            class="btn-primary"
          >
            Save Changes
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
