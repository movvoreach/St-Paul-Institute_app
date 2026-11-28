<template>
  <article
    class="card card-hover group flex h-full cursor-pointer flex-col overflow-hidden"
    tabindex="0" role="link" :aria-label="title"
    @click="$emit('click')" @keyup.enter="$emit('click')"
  >
    <!-- Cover -->
    <div class="relative h-44 w-full overflow-hidden bg-slate-900">
      <img :src="imageSrc" @error="hasImageError = true" loading="lazy" :alt="title"
        class="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
      <div class="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-900/10 to-transparent transition-opacity duration-300 group-hover:opacity-90"></div>

      <div class="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <span v-if="course.course_code" class="rounded-lg bg-white/95 px-2 py-1 text-[11px] font-black tracking-wide text-brand-700 shadow-sm">{{ course.course_code }}</span>
        <span v-if="category" class="truncate rounded-lg bg-slate-900/60 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur">{{ category }}</span>
      </div>

      <!-- Hover: play / open badge -->
      <span class="absolute inset-0 m-auto flex h-12 w-12 scale-75 items-center justify-center rounded-full bg-white text-brand-600 opacity-0 shadow-xl transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
        <PlayIcon class="ml-0.5 h-5 w-5 fill-current" />
      </span>

      <span v-if="showProgress && progress >= 100" class="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white shadow">
        <CheckIcon class="h-3.5 w-3.5" /> {{ km ? 'បានបញ្ចប់' : 'Completed' }}
      </span>
      <span v-else-if="isFree" class="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-emerald-700">{{ km ? 'ឥតគិតថ្លៃ' : 'Free' }}</span>
    </div>

    <!-- Body -->
    <div class="flex flex-1 flex-col p-5">
      <h3 class="line-clamp-2 text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-brand-600">{{ title }}</h3>
      <p class="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-500">{{ course.description || (km ? 'គ្មានការពិពណ៌នា' : 'No description yet.') }}</p>

      <div v-if="instructor" class="mt-4 flex items-center gap-2">
        <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-[11px] font-bold text-white">{{ instructor.charAt(0) }}</span>
        <span class="truncate text-xs font-semibold text-slate-700">{{ instructor }}</span>
      </div>

      <div class="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span class="inline-flex items-center gap-1.5 font-semibold text-slate-700"><BookOpenIcon class="h-4 w-4 text-brand-600" /> {{ lessonCount }} {{ km ? 'មេរៀន' : lessonCount === 1 ? 'lesson' : 'lessons' }}</span>
        <span class="inline-flex items-center gap-1.5"><ClockIcon class="h-4 w-4 text-slate-400" /> {{ formatDuration(course.duration) }}</span>
      </div>

      <div v-if="showProgress" class="mt-4">
        <ProgressBar :value="progress" showLabel showValue label="Course progress" height="sm" :variant="progress >= 100 ? 'emerald' : 'cyan'" />
      </div>

      <span class="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600">
        {{ km ? (showProgress ? (progress >= 100 ? 'មើលឡើងវិញ' : progress > 0 ? 'បន្តការសិក្សា' : 'ចាប់ផ្តើម') : 'មើលវគ្គសិក្សា')
              : (showProgress ? (progress >= 100 ? 'Review course' : progress > 0 ? 'Continue' : 'Start learning') : 'View course') }}
        <ArrowRightIcon class="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
      </span>
    </div>
  </article>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { BookOpenIcon, ClockIcon, ArrowRightIcon, PlayIcon, CheckIcon } from 'lucide-vue-next'
import ProgressBar from '@/components/common/ProgressBar.vue'
import { formatDuration } from '@/utils/format'
import { useLangStore } from '@/stores/lang'

const props = defineProps({
  showProgress: { type: Boolean, default: false },
  course: { type: Object, required: true },
})
defineEmits(['click'])
const langStore = useLangStore()
const km = computed(() => langStore.isKhmer)

const fallbackImages = {
  'DevOps & Architecture': '/images/photo-1618401471353-b98afee0b2eb.jpg',
  'Mobile Development': '/images/photo-1512941937669-90a1b58e7e9c.jpg',
  'Web Development': '/images/photo-1555066931-4365d14bab8c.jpg',
  'UI/UX & Design': '/images/photo-1581291518633-83b4ebd1d83e.jpg',
  'Networking & Cloud': '/images/photo-1558494949-ef010cbdcc31.jpg',
  'Computer Science': '/images/photo-1517694712202-14dd9538aa97.jpg',
  'Database Systems': '/images/photo-1544383835-bda2bc66a55d.jpg',
}

const title = computed(() => props.course.title || props.course.course_name || 'Course')
const category = computed(() => typeof props.course.category === 'object' ? props.course.category?.category_name || props.course.category?.name || '' : props.course.category || '')
const progress = computed(() => Number(props.course.progress || 0))
const isFree = computed(() => props.course.price !== undefined && Number(props.course.price) === 0)
const lessonCount = computed(() => props.course.total_lessons ?? props.course.lessonsCount ?? props.course.lessons?.length ?? 0)
const instructor = computed(() => props.course.teacher || props.course.instructor || '')

// API courses carry `thumbnail_url`; fall back to a local picture for the category if it fails to load.
const hasImageError = ref(false)
const thumbnail = computed(() => props.course.thumbnail_url || props.course.image_url || props.course.thumbnail || '')
watch(thumbnail, () => { hasImageError.value = false })
const imageSrc = computed(() => (!hasImageError.value && thumbnail.value) ? thumbnail.value : fallbackImages[category.value] || '/images/photo-1517694712202-14dd9538aa97.jpg')
</script>
