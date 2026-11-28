<template>
  <div class="flex flex-wrap items-center gap-5">
    <div class="relative shrink-0" :style="{ width: `${size}px`, height: `${size}px` }">
      <svg :width="size" :height="size" class="-rotate-90" role="img" :aria-label="ariaLabel">
        <circle :cx="c" :cy="c" :r="r" fill="none" style="stroke: var(--ring-track, #f1f5f9)" :stroke-width="stroke" />
        <circle v-for="(seg, i) in segments" :key="seg.label" :cx="c" :cy="c" :r="r" fill="none" :stroke="seg.color" :stroke-width="hover === i ? stroke + 4 : stroke"
          :stroke-dasharray="`${mounted ? seg.length : 0} ${circ}`" :stroke-dashoffset="-seg.offset"
          class="cursor-pointer transition-all duration-700 ease-out" :style="{ opacity: hover === null || hover === i ? 1 : 0.35 }"
          @mouseenter="hover = i" @mouseleave="hover = null" />
      </svg>
      <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span class="text-2xl font-black text-slate-900 tabular-nums">{{ hover === null ? centerValue : items[hover].value }}</span>
        <span class="max-w-[80%] truncate text-[11px] font-medium text-slate-500">{{ hover === null ? centerLabel : items[hover].label }}</span>
      </div>
    </div>
    <ul class="min-w-0 flex-1 space-y-2">
      <li v-for="(item, i) in items" :key="item.label" @mouseenter="hover = i" @mouseleave="hover = null"
        class="flex cursor-default items-center gap-2 rounded-lg px-2 py-1 text-sm transition-colors" :class="{ 'bg-slate-50': hover === i }">
        <span class="h-2.5 w-2.5 shrink-0 rounded-full" :style="{ background: item.color }"></span>
        <span class="flex-1 truncate text-slate-600">{{ item.label }}</span>
        <span class="font-bold text-slate-900 tabular-nums">{{ item.value }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'

const props = defineProps({
  items: { type: Array, required: true }, // [{ label, value, color }]
  size: { type: Number, default: 132 },
  stroke: { type: Number, default: 16 },
  centerValue: { type: [String, Number], default: '' },
  centerLabel: { type: String, default: '' },
})
const hover = ref(null)
const c = computed(() => props.size / 2)
const r = computed(() => (props.size - props.stroke - 6) / 2)
const circ = computed(() => 2 * Math.PI * r.value)
const total = computed(() => props.items.reduce((sum, i) => sum + i.value, 0) || 1)
const segments = computed(() => {
  let offset = 0
  return props.items.map(item => {
    const length = item.value / total.value * circ.value
    const seg = { ...item, length: Math.max(0, length - (item.value ? 2 : 0)), offset }
    offset += length
    return seg
  })
})
const ariaLabel = computed(() => props.items.map(i => `${i.label}: ${i.value}`).join(', '))
const mounted = ref(false)
onMounted(() => requestAnimationFrame(() => { mounted.value = true }))
</script>
