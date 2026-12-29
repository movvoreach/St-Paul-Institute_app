<template>
  <!-- Catalogue pages: responsive grid -->
  <div v-if="layout === 'grid'" class="stagger grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    <CourseCard v-for="course in courses" :key="course.id" :course="course" :show-progress="showProgress" @click="$emit('select', course.id)" />
  </div>

  <!-- Dashboard / home: one scrollable row with arrows -->
  <div v-else class="group/row relative">
    <div ref="scrollRef" @scroll="updateArrows"
      class="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-1 pb-5 pt-2 [scrollbar-width:thin]">
      <div v-for="course in courses" :key="course.id" class="w-[250px] shrink-0 snap-start sm:w-[270px]">
        <CourseCard :course="course" :show-progress="showProgress" @click="$emit('select', course.id)" />
      </div>
    </div>
    <button v-show="canLeft" @click="scrollBy(-1)" type="button" :aria-label="tr('Scroll left', 'រំកិលទៅឆ្វេង')"
      class="absolute -left-3 top-[30%] z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-slate-900 text-white shadow-lg transition-all hover:bg-slate-700 sm:flex">
      <ChevronLeftIcon class="h-5 w-5" />
    </button>
    <button v-show="canRight" @click="scrollBy(1)" type="button" :aria-label="tr('Scroll right', 'រំកិលទៅស្តាំ')"
      class="absolute -right-3 top-[30%] z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-slate-900 text-white shadow-lg transition-all hover:bg-slate-700 sm:flex">
      <ChevronRightIcon class="h-5 w-5" />
    </button>
  </div>
</template>

<script setup>
import { tr } from '@/utils/tr'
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
