<template>
  <div :class="[
    'rounded-xl p-3.5 flex items-start gap-3 text-sm border',
    type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : '',
    type === 'error' ? 'bg-rose-50 text-rose-800 border-rose-200' : '',
    type === 'warning' ? 'bg-amber-50 text-amber-800 border-amber-200' : '',
    type === 'info' ? 'bg-brand-50 text-brand-800 border-brand-200' : ''
  ]">
    <component :is="icon" class="h-5 w-5 flex-shrink-0 mt-0.5" :class="[
      type === 'success' ? 'text-emerald-600' : '',
      type === 'error' ? 'text-rose-600' : '',
      type === 'warning' ? 'text-amber-600' : '',
      type === 'info' ? 'text-brand-600' : ''
    ]" />
    <div class="flex-grow">
      <p class="font-semibold" v-if="title">{{ title }}</p>
      <div :class="title ? 'mt-1 text-xs opacity-90' : ''">
        <slot></slot>
      </div>
    </div>
    <button v-if="dismissible" @click="$emit('dismiss')" class="text-current opacity-60 hover:opacity-100 transition-opacity">
      <XIcon class="h-4 w-4" />
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { CheckCircle2Icon, AlertCircleIcon, AlertTriangleIcon, InfoIcon, XIcon } from 'lucide-vue-next'

const props = defineProps({
  type: {
    type: String,
    default: 'info' // success, error, warning, info
  },
  title: {
    type: String,
    default: ''
  },
  dismissible: {
    type: Boolean,
    default: false
  }
})

defineEmits(['dismiss'])

const icon = computed(() => {
  switch (props.type) {
    case 'success': return CheckCircle2Icon
    case 'error': return AlertCircleIcon
    case 'warning': return AlertTriangleIcon
    case 'info':
    default: return InfoIcon
  }
})
</script>
