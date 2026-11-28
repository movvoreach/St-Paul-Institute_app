<template>
  <!-- Catalogue pages: responsive grid -->
  <div v-if="layout === 'grid'" class="stagger grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
    <CourseCard v-for="course in courses" :key="course.id" :course="course" :show-progress="showProgress" @click="$emit('select', course.id)" />
  </div>

  <!-- Dashboard / home: one scrollable row with arrows -->
  <div v-else class="group/row relative">
    <div ref="scrollRef" @scroll="updateArrows"
      class="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-1 pb-5 pt-2 [scrollbar-width:thin]">
      <div v-for="course in courses" :key="course.id" class="w-[280px] shrink-0 snap-start sm:w-[320px]">
        <CourseCard :course="course" :show-progress="showProgress" @click="$emit('select', course.id)" />
      </div>
    </div>
    <button v-show="canLeft" @click="scrollBy(-1)" type="button" aria-label="Scroll left"
      class="absolute -left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-brand-600 shadow-lg transition-all hover:scale-110 hover:bg-brand-600 hover:text-white sm:flex">
      <ChevronLeftIcon class="h-5 w-5" />
    </button>
    <button v-show="canRight" @click="scrollBy(1)" type="button" aria-label="Scroll right"
      class="absolute -right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-brand-600 shadow-lg transition-all hover:scale-110 hover:bg-brand-600 hover:text-white sm:flex">
      <ChevronRightIcon class="h-5 w-5" />
    </button>
  </div>
</template>

<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-vue-next'
import CourseCard from './CourseCard.vue'

const props = defineProps({
  courses: { type: Array, required: true },
  showProgress: { type: Boolean, default: false },
  layout: { type: String, default: 'row' }, // row | grid
})
defineEmits(['select'])

// Arrows only show when there is more to scroll to.
const scrollRef = ref(null), canLeft = ref(false), canRight = ref(false)
const updateArrows = () => {
  const el = scrollRef.value
  if (!el) return
  canLeft.value = el.scrollLeft > 8
  canRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 8
}
const scrollBy = dir => scrollRef.value?.scrollBy({ left: dir * 340, behavior: 'smooth' })
onMounted(() => nextTick(updateArrows))
watch(() => props.courses.length, () => nextTick(updateArrows))
</script>
