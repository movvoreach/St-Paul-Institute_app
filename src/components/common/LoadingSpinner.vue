<template>
  <div class="flex flex-col items-center justify-center gap-4 p-8" role="status" aria-live="polite">
    <LoadingDots :size="Math.max(8, Math.round(size / 3))" :label="text || tr('Loading', 'កំពុងផ្ទុក')" />
    <p v-if="text" class="text-sm font-medium text-slate-500">{{ text }}</p>
  </div>
</template>

<script setup>
import { tr } from '@/utils/tr'
import LoadingDots from './LoadingDots.vue'

defineProps({
  text: { type: String, default: 'Loading…' },
  size: { type: Number, default: 36 },
})
</script>
