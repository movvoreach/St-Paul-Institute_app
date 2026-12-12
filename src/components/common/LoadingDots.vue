<template>
  <span class="loading-dots inline-flex items-center" :style="{ gap: `${size * 0.6}px` }" role="status" :aria-label="label">
    <span v-for="i in 3" :key="i" class="dot rounded-full bg-brand-600" :style="{ width: `${size}px`, height: `${size}px`, animationDelay: `${(i - 1) * 0.16}s` }"></span>
  </span>
</template>

<script setup>
defineProps({
  size: { type: Number, default: 12 },
  label: { type: String, default: 'Loading' },
})
</script>

<style scoped>
.dot { animation: dot-bounce 1.1s ease-in-out infinite both; }
@keyframes dot-bounce {
  0%, 80%, 100% { transform: translateY(0) scale(0.85); opacity: 0.45; }
  40% { transform: translateY(-60%) scale(1); opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .dot { animation: dot-fade 1.1s ease-in-out infinite both; }
  @keyframes dot-fade { 0%, 80%, 100% { opacity: 0.35; } 40% { opacity: 1; } }
}
</style>
