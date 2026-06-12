<script setup lang="ts">
defineProps<{
  class?: string
}>()
</script>

<template>
  <span class="font-display text-inherit" :class="$props.class">SavvyCal</span>
</template>
