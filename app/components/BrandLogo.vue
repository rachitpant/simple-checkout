<script setup lang="ts">
withDefaults(defineProps<{
  color?: string
}>(), { color: '#222222' })
</script>

<template>
  <svg viewBox="0 0 80 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <text x="0" y="24" font-family="Inter, system-ui, sans-serif" font-weight="300" font-size="28" letter-spacing="-1" :fill="color">Grove</text>
  </svg>
</template>
