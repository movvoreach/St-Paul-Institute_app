<template>
  <article
    class="card card-hover group flex h-full cursor-pointer flex-col overflow-hidden"
    tabindex="0" role="link" :aria-label="title" @keyup.space.prevent="$emit('click')"
    @click="$emit('click')" @keyup.enter="$emit('click')"
  >
    <!-- Thumbnail (16:9) -->
    <div class="relative aspect-video w-full overflow-hidden bg-slate-900">
      <img :src="imageSrc" @error="hasImageError = true" loading="lazy" alt=""
        class="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03] group-hover:brightness-75" />

      <span class="absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-900 opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
        <PlayIcon class="ml-0.5 h-5 w-5 fill-current" />
      </span>

      <span v-if="showProgress && progress >= 100" class="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white">
        <CheckIcon class="h-3 w-3" /> {{ km ? 'បានបញ្ចប់' : 'Completed' }}
      </span>
    </div>

    <!-- Body -->
    <div class="flex flex-1 flex-col px-4 pb-4 pt-3">
      <h3 class="line-clamp-2 text-[15px] font-bold leading-snug text-slate-900 group-hover:text-brand-700">{{ title }}</h3>
      <p v-if="instructor" class="mt-1 truncate text-xs text-slate-500">{{ instructor }}</p>

      <div class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
        <span v-if="course.course_code" class="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-bold text-amber-800">{{ course.course_code }}</span>
        <span v-if="category" class="truncate">{{ category }}</span>
      </div>

      <p class="mt-1.5 text-xs text-slate-500">
        {{ lessonCount }} {{ km ? 'មេរៀន' : lessonCount === 1 ? 'lesson' : 'lessons' }}
        <template v-if="course.duration"> · {{ formatDuration(course.duration) }}</template>
        <template v-if="!showProgress && isFree"> · <b class="text-slate-900">{{ km ? 'ឥតគិតថ្លៃ' : 'Free' }}</b></template>
      </p>

      <!-- Progress -->
      <div v-if="showProgress" class="mt-auto pt-3">
        <div class="h-1.5 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" :aria-valuenow="progress" aria-valuemin="0" aria-valuemax="100" :aria-label="tr('Course progress', 'វឌ្ឍនភាពវគ្គសិក្សា')">
          <div class="h-full rounded-full transition-all duration-700" :class="progress >= 100 ? 'bg-emerald-600' : 'bg-brand-600'" :style="{ width: `${progress}%` }"></div>
        </div>
        <div class="mt-1.5 flex items-center justify-between text-xs">
          <span class="text-slate-500">{{ progress > 0 ? `${progress}% ${km ? 'បានបញ្ចប់' : 'complete'}` : (km ? 'មិនទាន់ចាប់ផ្តើម' : 'Not started') }}</span>
          <span class="font-bold text-brand-600 opacity-0 transition-opacity group-hover:opacity-100">
            {{ km ? (progress >= 100 ? 'មើលឡើងវិញ' : progress > 0 ? 'បន្ត' : 'ចាប់ផ្តើម') : (progress >= 100 ? 'Review' : progress > 0 ? 'Continue' : 'Start') }} →
          </span>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup>
import { tr } from '@/utils/tr'
import { computed, ref, watch } from 'vue'
import { PlayIcon, CheckIcon } from 'lucide-vue-next'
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

const title = computed(() => props.course.title || props.course.course_name || tr('Course', 'វគ្គសិក្សា'))
const category = computed(() => typeof props.course.category === 'object' ? props.course.category?.category_name || props.course.category?.name || '' : props.course.category || '')
const progress = computed(() => Math.round(Number(props.course.progress || 0)))
const isFree = computed(() => props.course.price !== undefined && Number(props.course.price) === 0)
const lessonCount = computed(() => props.course.total_lessons ?? props.course.lessonsCount ?? props.course.lessons?.length ?? 0)
const instructor = computed(() => props.course.teacher || props.course.instructor || '')

// API courses carry `thumbnail_url`; fall back to a local picture for the category if it fails to load.
const hasImageError = ref(false)
const thumbnail = computed(() => props.course.thumbnail_url || props.course.image_url || props.course.thumbnail || '')
watch(thumbnail, () => { hasImageError.value = false })
const imageSrc = computed(() => (!hasImageError.value && thumbnail.value) ? thumbnail.value : fallbackImages[category.value] || '/images/photo-1517694712202-14dd9538aa97.jpg')
</script>
