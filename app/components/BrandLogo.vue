<script setup lang="ts">
const props = withDefaults(defineProps<{
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}>(), {
  variant: 'light',
  size: 'md'
});

const sizeClasses = {
  sm: 'text-lg',
  md: 'text-2xl',
  lg: 'text-4xl',
  xl: 'text-6xl'
};
</script>

<template>
  <NuxtLink to="/" class="inline-block">
    <span
      class="font-heading tracking-wide"
      :class="[
        variant === 'dark' ? 'text-black' : 'text-white',
        sizeClasses[size]
      ]"
    >
      JUCIER
    </span>
  </NuxtLink>
</template>
