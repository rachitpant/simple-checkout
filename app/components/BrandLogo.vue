<template>
  <div class="flex items-center gap-2" :style="{ fontSize: `${logoSize}px` }">
    <!-- Ember flame icon -->
    <svg :width="iconSize" :height="iconSize" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 2C12 2 5 8 5 14C5 18.4 8.1 22 12 22C15.9 22 19 18.4 19 14C19 8 12 2 12 2Z"
        :fill="color"
        opacity="0.9"
      />
      <path
        d="M12 9C12 9 9 12 9 15C9 16.7 10.3 18 12 18C13.7 18 15 16.7 15 15C15 12 12 9 12 9Z"
        fill="white"
        opacity="0.45"
      />
    </svg>
    <span
      class="font-semibold tracking-tight"
      :style="{ color, fontSize: `${logoSize}px`, fontFamily: 'Generalsans, Inter Tight, system-ui, sans-serif' }"
    >
      Ember &amp; Grain
    </span>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  width?: number | string;
  height?: number | string;
  color?: string;
  accentColor?: string;
}>(), {
  width: 38,
  height: 24,
  color: '#1a1a17',
  accentColor: '#365001',
});

const iconSize = typeof props.width === 'number' ? props.width * 0.6 : 24;
const logoSize = typeof props.height === 'number' ? props.height * 0.8 : 18;
</script>
