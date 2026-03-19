<script setup lang="ts">
import { ref } from 'vue'
import type { Image } from '~~/types'

definePageMeta({
  layout: 'dashboard'
})

const showEditModal = ref(false)
const selectedImage = ref<Image | null>(null)
const newCaption = ref('')

// Fetch images from the API
const { data: images, refresh: refreshImages } = await useAsyncData('gallery-images', () =>
  $fetch<Image[]>('/api/images/list-images', {
    query: { prefix: 'gallery' }
  })
)

// Function to refresh images
const fetchImages = async () => {
  await refreshImages()
}

const upload = useUpload('/api/images/upload', { method: 'PUT' })

async function onFileSelect(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files && input.files.length > 0) {
    try {
      const uploadedFiles = await upload(input)
      console.log('Files uploaded successfully:', uploadedFiles)
      await fetchImages()
    }
    catch (error) {
      console.error('Error uploading files:', error)
    }
  }
}

// Delete image
const deleteImage = async (url: string) => {
  try {
    await $fetch('/api/images/delete', {
      method: 'DELETE',
      body: { url }
    })
    await fetchImages()
  }
  catch (error) {
    console.error('Error deleting image:', error)
  }
}

// Edit image caption
const editImage = (image: Image) => {
  selectedImage.value = image
  newCaption.value = image.caption
  showEditModal.value = true
}

// Save edited caption
const saveEditedCaption = async () => {
  if (selectedImage.value) {
    try {
      await $fetch('/api/images/update-caption', {
        method: 'PUT',
        body: {
          url: selectedImage.value.url,
          caption: newCaption.value
        }
      })
      await fetchImages()
    }
    catch (error) {
      console.error('Error updating caption:', error)
    }
  }
  showEditModal.value = false
  selectedImage.value = null
  newCaption.value = ''
}
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">
        Restaurant Gallery
      </h1>
      <div class="mt-3 sm:mt-0">
        <label class="btn-primary cursor-pointer">
          Add Images
          <input
            type="file"
            multiple
            accept="image/jpeg, image/png"
            class="hidden"
            @change="onFileSelect"
          >
        </label>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="image in images"
        :key="image.url"
        class="card overflow-hidden"
      >
        <div class="relative aspect-video group">
          <img
            :src="image.url"
            :alt="image.caption"
            class="absolute inset-0 w-full h-full object-cover"
          >
          <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
            <button
              class="p-2 bg-white rounded-full text-gray-700 hover:text-primary"
              @click="editImage(image)"
            >
              Edit
            </button>
            <button
              class="p-2 bg-white rounded-full text-gray-700 hover:text-danger"
              @click="deleteImage(image.url)"
            >
              Delete
            </button>
          </div>
        </div>
        <div class="p-4">
          <p class="text-sm text-gray-600">
            {{ image.caption || 'No caption' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Edit Modal -->
    <div
      v-if="showEditModal"
      class="fixed inset-0 z-50 overflow-y-auto"
    >
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity">
          <div class="absolute inset-0 bg-gray-500 opacity-75" />
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" />&#8203;

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div>
            <h3 class="text-lg font-medium leading-6 text-gray-900 mb-4">
              Edit Caption
            </h3>

            <div class="space-y-4">
              <div class="aspect-video">
                <img
                  :src="selectedImage?.url"
                  :alt="selectedImage?.caption"
                  class="w-full h-full object-cover rounded"
                >
              </div>

              <div>
                <label class="label">Caption</label>
                <input
                  v-model="newCaption"
                  type="text"
                  class="input"
                  placeholder="Describe this image..."
                >
              </div>
            </div>
          </div>

          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:col-start-2 sm:text-sm"
              @click="saveEditedCaption"
            >
              Save Changes
            </button>
            <button
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:col-start-1 sm:text-sm"
              @click="() => { showEditModal = false; selectedImage = null; newCaption = '' }"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
