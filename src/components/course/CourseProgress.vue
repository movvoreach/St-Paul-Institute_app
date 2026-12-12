<template>
  <div class="bg-white p-4 rounded-xl border border-slate-200">
    <div class="flex justify-between items-center mb-2 text-xs">
      <span class="font-medium text-slate-600">Course Progress</span>
      <span class="font-semibold text-brand-600">{{ percentage }}%</span>
    </div>
    <div role="progressbar" aria-label="Course progress" :aria-valuenow="percentage" :aria-valuemin="0" :aria-valuemax="100" class="w-full bg-slate-100 rounded-full h-2 mb-2 overflow-hidden ">
      <div class="bg-brand-600 h-2 rounded-full transition-all duration-1000" :style="{ width: `${percentage}%` }"></div>
    </div>
    <p class="text-[11px] text-slate-500">
      {{ completed }} of {{ total }} lessons completed
    </p>
  </div>
</template>

<script setup>
defineProps({
  percentage: {
    type: Number,
    required: true
  },
  completed: {
    type: Number,
    required: true
  },
  total: {
    type: Number,
    required: true
  }
})
</script>
