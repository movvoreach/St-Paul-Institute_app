<template>
  <span class="inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-xs font-semibold" :class="style.cls">{{ tr(style.label) }}</span>
</template>

<script setup>
import { tr } from '@/utils/tr'
import { computed } from 'vue'

// States from the API: homework todo/overdue/submitted/late/graded, quiz todo/tried/passed.
const props = defineProps({ state: { type: String, default: 'todo' } })
const styles = {
  todo: { label: ['To do', 'ត្រូវធ្វើ'], cls: 'bg-brand-50 text-brand-700 border-brand-200' },
  overdue: { label: ['Overdue', 'ហួសកំណត់'], cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  submitted: { label: ['Submitted', 'បានប្រគល់'], cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  late: { label: ['Submitted late', 'ប្រគល់យឺត'], cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  graded: { label: ['Graded', 'បានដាក់ពិន្ទុ'], cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  tried: { label: ['Try again', 'ធ្វើម្តងទៀត'], cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  passed: { label: ['Passed', 'ជាប់'], cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
}
const style = computed(() => styles[props.state] || styles.todo)
</script>
