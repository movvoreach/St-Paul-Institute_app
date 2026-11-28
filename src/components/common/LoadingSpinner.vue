<template>
  <div class="flex flex-col items-center justify-center gap-3 p-8" role="status" aria-live="polite">
    <span class="relative inline-flex" :style="{ width: `${size}px`, height: `${size}px` }">
      <span class="absolute inset-0 rounded-full border-[3px] border-brand-100"></span>
      <span class="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-brand-600"></span>
    </span>
    <p v-if="text" class="text-sm font-medium text-slate-500">{{ text }}</p>
  </div>
</template>

<script setup>
defineProps({
  text: { type: String, default: 'Loading…' },
  size: { type: Number, default: 36 },
})
</script>
