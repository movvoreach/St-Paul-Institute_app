<template>
  <div>
    <div class="flex h-36 items-end gap-2 sm:gap-3" role="img" :aria-label="summaryLabel">
      <div v-for="(d, i) in days" :key="d.date" class="group relative flex h-full flex-1 flex-col items-center justify-end gap-2">
        <!-- tooltip -->
        <span class="pointer-events-none absolute -top-1 z-10 -translate-y-full whitespace-nowrap rounded-lg bg-slate-900 px-2 py-1 text-[11px] font-semibold text-white opacity-0 shadow-lg transition-all duration-200 group-hover:-translate-y-[115%] group-hover:opacity-100">
          {{ d.count }} {{ tr(d.count === 1 ? 'activity' : 'activities', 'សកម្មភាព') }}
        </span>
        <div class="relative w-full max-w-10 flex-1">
          <div class="absolute inset-x-0 bottom-0 rounded-lg transition-all duration-700 ease-out group-hover:brightness-110"
            :class="d.isToday ? 'bg-brand-600' : d.count ? 'bg-brand-200 group-hover:bg-brand-400' : 'bg-slate-100'"
            :style="{ height: mounted ? `${Math.max(d.count ? 10 : 4, d.count / max * 100)}%` : '4%', transitionDelay: `${i * 60}ms` }"></div>
        </div>
        <span class="text-[11px] font-semibold" :class="d.isToday ? 'text-brand-600' : 'text-slate-400'">{{ d.label }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { tr } from '@/utils/tr'
import { computed, onMounted, ref } from 'vue'

const props = defineProps({
  week: { type: Array, default: () => [] }, // [{ day, date, count }]
  khmer: { type: Boolean, default: false },
})
const kmDays = { Sun: 'អា', Mon: 'ច', Tue: 'អ', Wed: 'ពុ', Thu: 'ព្រ', Fri: 'សុ', Sat: 'ស' }
const today = new Date().toLocaleDateString('en-CA')
const days = computed(() => props.week.map(d => ({ ...d, label: props.khmer ? kmDays[d.day] || d.day : d.day, isToday: d.date === today })))
const max = computed(() => Math.max(4, ...props.week.map(d => d.count)))
const summaryLabel = computed(() => `${tr('Activity this week:', 'សកម្មភាពសប្តាហ៍នេះ៖')} ${props.week.map(d => `${d.day} ${d.count}`).join(', ')}`)
const mounted = ref(false)
onMounted(() => requestAnimationFrame(() => { mounted.value = true }))
</script>
