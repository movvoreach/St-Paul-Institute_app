<template>
  <div class="w-full">
    <div v-if="showLabel || showValue" class="flex justify-between items-center mb-1.5 text-xs font-medium">
      <span v-if="showLabel" class="text-slate-500">{{ label || tr('Progress', 'វឌ្ឍនភាព') }}</span>
      <span v-if="showValue" class="font-bold text-brand-600 tabular-nums">{{ displayPercentage }}%</span>
    </div>
    
    <div 
      class="w-full bg-slate-100 rounded-full overflow-hidden relative"
      :class="heightClass"
      role="progressbar" :aria-valuenow="displayPercentage" aria-valuemin="0" aria-valuemax="100" :aria-label="label || tr('Progress', 'វឌ្ឍនភាព')"
    >
      <div 
        class="h-full rounded-full transition-all duration-1000 ease-out relative"
        :class="[
          gradientClass,
          animated ? 'shadow-[0_0_10px_rgba(5,104,160,0.35)]' : ''
        ]"
        :style="{ width: `${widthPercentage}%` }"
      >
        <!-- Subtle moving light effect across progress bar -->
        <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-60"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { tr } from '@/utils/tr'
import { ref, computed, onMounted, watch } from 'vue'

const props = defineProps({
  value: {
    type: Number,
    default: 0
  },
  max: {
    type: Number,
    default: 100
  },
  label: {
    type: String,
    default: ''
  },
  showLabel: {
    type: Boolean,
    default: false
  },
  showValue: {
    type: Boolean,
    default: false
  },
  height: {
    type: String,
    default: 'md' // xs (4px), sm (6px), md (8px), lg (12px)
  },
  variant: {
    type: String,
    default: 'cyan' // cyan, blue, violet, emerald
  },
  animated: {
    type: Boolean,
    default: true
  }
})

const widthPercentage = ref(0)

const percentage = computed(() => {
  if (props.max <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((props.value / props.max) * 100)))
})

const displayPercentage = computed(() => percentage.value)

const heightClass = computed(() => {
  switch (props.height) {
    case 'xs': return 'h-1'
    case 'sm': return 'h-1.5'
    case 'lg': return 'h-3'
    case 'md':
    default: return 'h-2'
  }
})

const gradientClass = computed(() => {
  switch (props.variant) {
    case 'blue':
      return 'bg-brand-600'
    case 'violet':
      return 'bg-brand-800'
    case 'emerald':
      return 'bg-emerald-600'
    case 'cyan':
    default:
      return 'bg-brand-600'
  }
})

onMounted(() => {
  // Start from 0 and animate to value
  setTimeout(() => {
    widthPercentage.value = percentage.value
  }, 100)
})

watch(() => props.value, () => {
  widthPercentage.value = percentage.value
})
</script>
