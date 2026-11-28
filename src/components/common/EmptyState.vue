<template>
  <div class="card flex flex-col items-center justify-center px-6 py-14 text-center animate-fade-up">
    <div class="relative mb-5">
      <span class="absolute inset-0 -z-10 scale-150 rounded-full bg-brand-100/60 blur-xl"></span>
      <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-white text-brand-600 shadow-sm ring-1 ring-brand-100 animate-pop">
        <component :is="icon" class="h-8 w-8" aria-hidden="true" />
      </div>
    </div>
    <h3 class="mb-1.5 text-lg font-bold text-slate-800">{{ title }}</h3>
    <p class="mb-6 max-w-sm text-sm text-slate-500">{{ description }}</p>
    <slot name="action">
      <AppButton v-if="actionText" @click="$emit('action')" :icon="actionIcon">{{ actionText }}</AppButton>
    </slot>
  </div>
</template>

<script setup>
import { InboxIcon } from 'lucide-vue-next'
import AppButton from './AppButton.vue'

defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: [Object, Function], default: () => InboxIcon },
  actionText: { type: String, default: '' },
  actionIcon: { type: [Object, Function], default: null },
})
defineEmits(['action'])
</script>
