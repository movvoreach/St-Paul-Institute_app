<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div 
        class="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity" 
        aria-hidden="true"
        @click="$emit('close')"
      ></div>

      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

      <div class="inline-block align-bottom bg-[#0b1120] rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-white/10 glass-panel">
        <div class="px-5 pt-6 pb-5 sm:p-6">
          <div class="sm:flex sm:items-start">
            <div class="mt-1 text-center sm:mt-0 sm:text-left w-full">
              <div class="flex justify-between items-center mb-4 pb-3 border-b border-white/[0.08]">
                <h3 class="text-lg font-bold text-white tracking-tight" id="modal-title">
                  {{ title }}
                </h3>
                <button 
                  @click="$emit('close')" 
                  class="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <XIcon class="w-5 h-5" />
                </button>
              </div>
              <div class="mt-2 text-slate-300">
                <slot></slot>
              </div>
            </div>
          </div>
        </div>
        <div v-if="$slots.footer" class="bg-slate-950/60 px-5 py-3.5 sm:px-6 flex flex-row-reverse gap-3 rounded-b-2xl border-t border-white/[0.08]">
          <slot name="footer"></slot>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { XIcon } from 'lucide-vue-next'

defineProps({
  isOpen: {
    type: Boolean,
    required: true
  },
  title: {
    type: String,
    required: true
  }
})

defineEmits(['close'])
</script>
