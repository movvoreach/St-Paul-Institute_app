<template>
  <div class="relative inline-flex items-center justify-center" :style="{ width: `${size}px`, height: `${size}px` }"
    role="progressbar" :aria-valuenow="clamped" aria-valuemin="0" aria-valuemax="100" :aria-label="label || tr('Progress', 'វឌ្ឍនភាព')">
    <svg :width="size" :height="size" class="-rotate-90">
      <circle :cx="size / 2" :cy="size / 2" :r="radius" fill="none" :style="{ stroke: track }" :stroke-width="stroke" />
      <circle :cx="size / 2" :cy="size / 2" :r="radius" fill="none" :stroke="color" :stroke-width="stroke" stroke-linecap="round"
        :stroke-dasharray="circumference" :stroke-dashoffset="offset" class="transition-[stroke-dashoffset] duration-1000 ease-out" />
    </svg>
    <div class="absolute inset-0 flex flex-col items-center justify-center">
      <slot><span class="font-black" :style="{ fontSize: `${size * 0.24}px` }">{{ clamped }}%</span></slot>
    </div>
  </div>
</template>

<script setup>
import { tr } from '@/utils/tr'
import { computed, onMounted, ref } from 'vue'

const props = defineProps({
  value: { type: Number, default: 0 },
  size: { type: Number, default: 96 },
  stroke: { type: Number, default: 9 },
  color: { type: String, default: '#0568a0' },
  track: { type: String, default: 'var(--ring-track, #e2e8f0)' },
  label: { type: String, default: '' },
})
const clamped = computed(() => Math.max(0, Math.min(100, Math.round(props.value || 0))))
const radius = computed(() => (props.size - props.stroke) / 2)
const circumference = computed(() => 2 * Math.PI * radius.value)
// Start empty, then fill — the ring "draws" itself when the page opens.
const mounted = ref(false)
onMounted(() => requestAnimationFrame(() => { mounted.value = true }))
const offset = computed(() => circumference.value * (1 - (mounted.value ? clamped.value : 0) / 100))
</script>
