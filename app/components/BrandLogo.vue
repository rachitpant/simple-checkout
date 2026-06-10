<template>
  <svg :width="width" :height="height" viewBox="0 0 152 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <text x="0" y="26" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="24" letter-spacing="-0.5" :fill="color">NEON</text>
    <text x="72" y="26" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="24" letter-spacing="-0.5" :fill="accentColor">STACK</text>
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  width?: number | string;
  height?: number | string;
  color?: string;
  accentColor?: string;
}>(), {
  width: 152,
  height: 36,
  color: '#0a0a0a',
  accentColor: '#ff5c00',
});
</script>
