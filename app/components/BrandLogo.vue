<template>
  <svg :width="width" :height="height" viewBox="0 0 160 32" xmlns="http://www.w3.org/2000/svg" aria-label="Salt & Pine">
    <g :fill="color">
      <!-- Pine tree silhouette -->
      <polygon points="13,2 9,11 17,11" />
      <polygon points="13,7 7,17 19,17" />
      <polygon points="13,12 4,24 22,24" />
      <rect x="11.5" y="24" width="3" height="5" />
      <!-- Wordmark -->
      <text
        x="30"
        y="22"
        font-family="'Roboto Mono', monospace"
        font-size="13"
        font-weight="500"
        letter-spacing="1.5"
      >SALT &amp; PINE</text>
    </g>
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  width?: number | string
  height?: number | string
  color?: string
}>(), {
  width: 160,
  height: 32,
  color: '#000000'
})
</script>
