<template>
  <div :class="[
    'rounded-xl p-4 flex items-start gap-3 text-sm backdrop-blur-md transition-all font-sans',
    type === 'success' ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30' : '',
    type === 'error' ? 'bg-rose-500/10 text-rose-300 border border-rose-500/30' : '',
    type === 'warning' ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30' : '',
    type === 'info' ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30' : ''
  ]">
    <component :is="icon" class="h-5 w-5 flex-shrink-0 mt-0.5" :class="[
      type === 'success' ? 'text-emerald-400' : '',
      type === 'error' ? 'text-rose-400' : '',
      type === 'warning' ? 'text-amber-400' : '',
      type === 'info' ? 'text-cyan-400' : ''
    ]" />
    <div class="flex-grow">
      <p class="font-bold tracking-tight" v-if="title">{{ title }}</p>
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
