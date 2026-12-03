<template>
  <div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-4">
    <button type="button" :disabled="!hasPrevious" @click="$emit('previous')"
      class="inline-flex items-center gap-1.5 rounded border border-slate-900 bg-white px-4 py-2 text-sm font-bold text-slate-900 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:border-slate-300 disabled:text-slate-400 disabled:hover:bg-white">
      <ChevronLeftIcon class="h-4 w-4" /> Previous
    </button>

    <transition name="fade" mode="out-in">
      <span v-if="isCompleted" class="inline-flex items-center gap-2 text-sm font-bold text-emerald-700">
        <CheckCircleIcon class="h-5 w-5" /> Lesson completed
      </span>
      <button v-else-if="!completionRequired" type="button" :disabled="isSaving" @click="$emit('complete')"
        class="inline-flex items-center gap-2 rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-900 transition-colors hover:bg-slate-100 disabled:opacity-60">
        <CheckIcon class="h-4 w-4" /> {{ isSaving ? 'Saving…' : 'Mark as complete' }}
      </button>
    </transition>

    <button type="button" :disabled="!hasNext" @click="$emit('next')"
      class="inline-flex items-center gap-1.5 rounded bg-brand-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300">
      Next lesson <ChevronRightIcon class="h-4 w-4" />
    </button>
  </div>
</template>

<script setup>
import { ChevronLeftIcon, ChevronRightIcon, CheckIcon, CheckCircleIcon } from 'lucide-vue-next'

defineProps({
  completionRequired: { type: Boolean, default: false },
  isSaving: { type: Boolean, default: false },
  hasPrevious: {
    type: Boolean,
    default: false
  },
  hasNext: {
    type: Boolean,
    default: false
  },
  isCompleted: {
    type: Boolean,
    default: false
  }
})

defineEmits(['previous', 'next', 'complete'])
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
