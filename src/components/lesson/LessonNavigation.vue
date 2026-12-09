<template>
  <!-- Phones: status on top, Previous / Next side by side. Wider: one row with the status in the middle. -->
  <div class="mt-5 grid grid-cols-2 items-center gap-3 border-y border-slate-200 py-4 sm:flex sm:justify-between">
    <button type="button" :disabled="!hasPrevious" @click="$emit('previous')"
      class="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-white">
      <ChevronLeftIcon class="h-4 w-4" aria-hidden="true" /> {{ km ? 'មុន' : 'Previous' }}
    </button>

    <div class="order-first col-span-2 flex justify-center sm:order-none">
      <transition name="fade" mode="out-in">
        <span v-if="isCompleted" class="inline-flex items-center gap-2 text-sm font-bold text-emerald-700">
          <CheckCircleIcon class="h-5 w-5" aria-hidden="true" /> {{ km ? 'បានបញ្ចប់មេរៀន' : 'Lesson completed' }}
        </span>
        <button v-else-if="!completionRequired" type="button" :disabled="isSaving" @click="$emit('complete')"
          class="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-600 bg-white px-4 py-2 text-sm font-bold text-emerald-700 transition-colors hover:bg-emerald-50 disabled:opacity-60 sm:w-auto">
          <CheckIcon class="h-4 w-4" aria-hidden="true" /> {{ isSaving ? (km ? 'កំពុងរក្សាទុក…' : 'Saving…') : (km ? 'សម្គាល់ថាបានបញ្ចប់' : 'Mark as complete') }}
        </button>
      </transition>
    </div>

    <button type="button" :disabled="!hasNext" @click="$emit('next')"
      class="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300">
      {{ km ? 'មេរៀនបន្ទាប់' : 'Next lesson' }} <ChevronRightIcon class="h-4 w-4" aria-hidden="true" />
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ChevronLeftIcon, ChevronRightIcon, CheckIcon, CheckCircleIcon } from 'lucide-vue-next'
import { useLangStore } from '@/stores/lang'

defineProps({
  completionRequired: { type: Boolean, default: false },
  isSaving: { type: Boolean, default: false },
  hasPrevious: { type: Boolean, default: false },
  hasNext: { type: Boolean, default: false },
  isCompleted: { type: Boolean, default: false },
})
defineEmits(['previous', 'next', 'complete'])
const km = computed(() => useLangStore().isKhmer)
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
