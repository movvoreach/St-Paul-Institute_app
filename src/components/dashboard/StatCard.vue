<template>
  <div class="card card-hover group relative overflow-hidden p-5">
    <!-- soft colour glow that grows on hover -->
    <span class="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-60" :class="tone.glow"></span>
    <div class="relative flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">{{ title }}</p>
        <p class="mt-1.5 flex items-baseline gap-1.5">
          <span class="text-3xl font-black tracking-tight text-slate-900 tabular-nums">{{ displayValue }}</span>
          <span v-if="suffix" class="text-xs font-bold text-slate-500">{{ suffix }}</span>
        </p>
        <p v-if="subtitle" class="mt-1.5 text-xs font-medium text-slate-500">{{ subtitle }}</p>
      </div>
      <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" :class="tone.icon">
        <component :is="icon" class="h-5 w-5" aria-hidden="true" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps({
  title: { type: String, required: true },
  value: { type: [Number, String], required: true },
  suffix: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  icon: { type: [Object, Function], required: true },
  color: { type: String, default: 'brand' }, // brand | blue | violet | emerald | amber | rose
})

const tones = {
  brand: { icon: 'bg-brand-50 text-brand-600 ring-brand-100', glow: 'bg-brand-200' },
  cyan: { icon: 'bg-brand-50 text-brand-600 ring-brand-100', glow: 'bg-brand-200' },
  blue: { icon: 'bg-brand-50 text-brand-600 ring-brand-100', glow: 'bg-brand-200' },
  violet: { icon: 'bg-violet-50 text-violet-600 ring-violet-100', glow: 'bg-violet-200' },
  emerald: { icon: 'bg-emerald-50 text-emerald-600 ring-emerald-100', glow: 'bg-emerald-200' },
  amber: { icon: 'bg-amber-50 text-amber-600 ring-amber-100', glow: 'bg-amber-200' },
  rose: { icon: 'bg-rose-50 text-rose-600 ring-rose-100', glow: 'bg-rose-200' },
}
const tone = computed(() => tones[props.color] || tones.brand)

// Count up to the value (keeps one decimal for values like 10.5 h).
const displayValue = ref(0)
let frame
const animate = () => {
  cancelAnimationFrame(frame)
  const target = Number(props.value)
  if (!Number.isFinite(target)) { displayValue.value = props.value; return }
  const decimals = Number.isInteger(target) ? 0 : 1
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduce || target === 0) { displayValue.value = target.toFixed(decimals); return }
  const start = performance.now(), duration = 900
  const step = now => {
    const t = Math.min(1, (now - start) / duration)
    const eased = 1 - Math.pow(1 - t, 3)
    displayValue.value = (target * eased).toFixed(decimals)
    if (t < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}
onMounted(animate)
watch(() => props.value, animate)
onUnmounted(() => cancelAnimationFrame(frame))
</script>
