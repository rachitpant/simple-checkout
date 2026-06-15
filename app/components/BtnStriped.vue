<script setup lang="ts">
defineProps<{
  to?: string
  type?: 'button' | 'submit'
}>()
</script>

<template>
  <NuxtLink v-if="to" :to="to" class="striped-btn group/btn">
    <span class="striped-btn-text"><slot /></span>
    <div class="striped-btn-bg">
      <div class="striped-btn-bar">
        <div class="striped-btn-bar-fill striped-btn-bar-fill--left" />
      </div>
      <div class="striped-btn-bar">
        <div class="striped-btn-bar-fill striped-btn-bar-fill--right" />
      </div>
      <div class="striped-btn-bar">
        <div class="striped-btn-bar-fill striped-btn-bar-fill--left" />
      </div>
      <div class="striped-btn-bar">
        <div class="striped-btn-bar-fill striped-btn-bar-fill--right" />
      </div>
    </div>
  </NuxtLink>
  <button v-else :type="type || 'button'" class="striped-btn group/btn">
    <span class="striped-btn-text"><slot /></span>
    <div class="striped-btn-bg">
      <div class="striped-btn-bar">
        <div class="striped-btn-bar-fill striped-btn-bar-fill--left" />
      </div>
      <div class="striped-btn-bar">
        <div class="striped-btn-bar-fill striped-btn-bar-fill--right" />
      </div>
      <div class="striped-btn-bar">
        <div class="striped-btn-bar-fill striped-btn-bar-fill--left" />
      </div>
      <div class="striped-btn-bar">
        <div class="striped-btn-bar-fill striped-btn-bar-fill--right" />
      </div>
    </div>
  </button>
</template>

<style scoped>
.striped-btn {
  position: relative;
  display: inline-flex;
  padding: 15px 26px;
  border-radius: 4px;
  overflow: visible;
  cursor: pointer;
  text-decoration: none;
}

.striped-btn-text {
  position: relative;
  z-index: 10;
  font-size: 16px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: -0.01em;
  color: #FFF9E0;
  white-space: nowrap;
}

.striped-btn-bg {
  position: absolute;
  inset: 0;
  z-index: -1;
  display: flex;
  flex-direction: column;
  pointer-events: none;
}

.striped-btn-bar {
  flex: 1;
  background: #C94430;
  border-radius: 100px;
  overflow: hidden;
  position: relative;
}

.striped-btn-bar-fill {
  position: absolute;
  inset: 0;
  background: #070707;
  border-radius: 100px;
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.striped-btn-bar-fill--left {
  transform: translate(-100%, 100%);
}

.striped-btn-bar-fill--right {
  transform: translate(100%, -100%);
}

.striped-btn:hover .striped-btn-bar-fill--left,
.striped-btn:hover .striped-btn-bar-fill--right {
  transform: translate(0, 0);
}
</style>
