<template>
  <div class="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-50 to-white p-4">
    <AppButton 
      variant="secondary"
      size="sm"
      :disabled="!hasPrevious"
      @click="$emit('previous')"
      :icon="ChevronLeftIcon"
    >
      Previous Lesson
    </AppButton>
    
    <div class="flex items-center gap-2">
      <!-- Animated completion state -->
      <transition name="fade" mode="out-in">
        <button
          v-if="isCompleted"
          disabled
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-50 text-emerald-700 border border-emerald-500/30 transition-all cursor-default"
        >
          <CheckCircleIcon class="w-4 h-4 text-emerald-600" />
          <span>Lesson completed</span>
        </button>

        <AppButton 
          v-else-if="!completionRequired"
          :loading="isSaving"
          variant="success"
          size="sm"
          @click="$emit('complete')"
        >
          <CheckIcon class="w-4 h-4 mr-1.5" />
          <span>Mark as Complete</span>
        </AppButton>
      </transition>
    </div>

    <AppButton 
      variant="secondary"
      size="sm"
      :disabled="!hasNext"
      @click="$emit('next')"
    >
      <span>Next Lesson</span>
      <ChevronRightIcon class="w-4 h-4 ml-1.5" />
    </AppButton>
  </div>
</template>

<script setup>
import { ChevronLeftIcon, ChevronRightIcon, CheckIcon, CheckCircleIcon } from 'lucide-vue-next'
import AppButton from '../common/AppButton.vue'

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
