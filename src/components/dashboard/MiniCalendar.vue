<template>
  <div>
    <div class="mb-3 flex items-center justify-between">
      <button @click="shift(-1)" class="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-600" :aria-label="tr('Previous month', 'ខែមុន')"><ChevronLeftIcon class="h-4 w-4" /></button>
      <p class="text-sm font-bold text-slate-900">{{ monthLabel }}</p>
      <button @click="shift(1)" class="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-600" :aria-label="tr('Next month', 'ខែបន្ទាប់')"><ChevronRightIcon class="h-4 w-4" /></button>
    </div>
    <div class="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400">
      <span v-for="d in weekdays" :key="d" class="py-1">{{ d }}</span>
    </div>
    <div class="grid grid-cols-7 gap-1 text-center">
      <button v-for="cell in cells" :key="cell.key" :disabled="!cell.day"
        @click="cell.day && $emit('select', selected === cell.iso ? null : cell.iso)"
        class="relative flex aspect-square items-center justify-center rounded-xl text-xs font-semibold transition-all"
        :class="[
          !cell.day ? 'invisible' : '',
          cell.iso === selected ? 'bg-brand-600 text-white shadow-[0_6px_14px_-6px_rgba(5,104,160,0.8)] scale-105'
            : cell.isToday ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200'
            : 'text-slate-600 hover:bg-slate-100 hover:scale-105',
        ]"
        :aria-label="cell.day ? `${cell.iso}${cell.events.length ? `, ${cell.events.length} ${tr('due', 'ត្រូវប្រគល់')}` : ''}` : undefined">
        {{ cell.day }}
        <span v-if="cell.events.length" class="absolute bottom-1 flex gap-0.5">
          <span v-for="(e, i) in cell.events.slice(0, 3)" :key="i" class="h-1 w-1 rounded-full"
            :class="cell.iso === selected ? 'bg-white' : e.overdue ? 'bg-rose-500' : e.type === 'quiz' ? 'bg-amber-500' : 'bg-brand-600'"></span>
        </span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { tr, dateText } from '@/utils/tr'
import { computed, ref } from 'vue'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-vue-next'

const props = defineProps({
  events: { type: Array, default: () => [] }, // [{ due_at, type, overdue }]
  selected: { type: String, default: null }, // 'YYYY-MM-DD'
  khmer: { type: Boolean, default: false },
})
defineEmits(['select'])

const iso = d => d.toLocaleDateString('en-CA')
const today = iso(new Date())
const view = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
const shift = n => { view.value = new Date(view.value.getFullYear(), view.value.getMonth() + n, 1) }

const weekdays = computed(() => props.khmer ? ['អា', 'ច', 'អ', 'ពុ', 'ព្រ', 'សុ', 'ស'] : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'])
const monthLabel = computed(() => dateText(view.value, { month: 'long', year: 'numeric' }))
const byDay = computed(() => {
  const map = {}
  for (const e of props.events) if (e.due_at) (map[iso(new Date(e.due_at))] ||= []).push(e)
  return map
})
const cells = computed(() => {
  const y = view.value.getFullYear(), m = view.value.getMonth()
  const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate()
  const out = Array.from({ length: first }, (_, i) => ({ key: `b${i}`, day: null, events: [] }))
  for (let d = 1; d <= days; d++) {
    const key = iso(new Date(y, m, d))
    out.push({ key, iso: key, day: d, isToday: key === today, events: byDay.value[key] || [] })
  }
  return out
})
</script>
