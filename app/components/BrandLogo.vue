<template>
  <NuxtLink to="/" class="block">
    <img src="/images/gallery/logo.svg" alt="Bistora" class="h-7" :class="props.class" />
  </NuxtLink>
</template>

<script setup lang="ts">
const props = defineProps<{
  class?: string
}>()
</script>
