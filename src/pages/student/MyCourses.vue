<template>
  <div class="mx-auto max-w-[1400px] space-y-6 text-slate-800">
    <!-- Same welcome panel as the dashboard: title, search, then the status filter along the bottom -->
    <section class="portal-hero animate-fade-up overflow-hidden rounded-2xl text-white">
      <div class="flex flex-col gap-5 p-5 sm:p-8 md:flex-row md:items-center md:justify-between">
        <div class="min-w-0">
          <h1 class="text-2xl font-bold leading-snug sm:text-3xl">{{ tr('My learning', 'ការសិក្សារបស់ខ្ញុំ') }}</h1>
          <p class="mt-1 text-sm leading-relaxed text-sky-100">{{ tr('Open a course to carry on with its next lesson.', 'បើកវគ្គណាមួយ ដើម្បីរៀនមេរៀនបន្ទាប់។') }}</p>
        </div>
        <label class="search relative block w-full shrink-0 md:w-80">
          <span class="sr-only">{{ tr('Search my courses', 'ស្វែងរកវគ្គរបស់ខ្ញុំ') }}</span>
          <SearchIcon class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
          <input v-model="searchQuery" type="search" :placeholder="tr('Course, code or teacher', 'ឈ្មោះវគ្គ លេខកូដ ឬគ្រូ')" class="h-12 w-full rounded-lg pl-10 pr-3 text-sm" />
        </label>
      </div>

      <div class="grid grid-cols-2 border-t border-white/15 sm:grid-cols-4" role="group" :aria-label="tr('Filter by status', 'ត្រងតាមស្ថានភាព')">
        <button v-for="tab in tabs" :key="tab.key" type="button" :aria-pressed="status === tab.key" class="tab flex flex-col px-5 py-4 text-left transition-colors hover:bg-white/10 sm:px-8" @click="status = tab.key">
          <span class="text-xl font-bold tabular-nums sm:text-2xl">{{ student.isLoading && !student.courses.length ? '–' : tab.count }}</span>
          <span class="text-xs text-sky-100">{{ tab.label }}</span>
        </button>
      </div>
    </section>

    <div v-if="categories.length > 2" class="flex gap-2 overflow-x-auto pb-1" role="group" :aria-label="tr('Filter by category', 'ត្រងតាមប្រភេទ')">
      <button v-for="cat in categories" :key="cat" type="button" :aria-pressed="category === cat"
        class="min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors"
        :class="category === cat ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:text-brand-700'"
        @click="category = cat">{{ cat === 'All' ? tr('All categories', 'គ្រប់ប្រភេទ') : cat }}</button>
    </div>

    <div v-if="student.isLoading && !student.courses.length" class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      <div v-for="i in 3" :key="i" class="skeleton h-96"></div>
    </div>

    <div v-else-if="student.error" class="card flex flex-wrap items-center justify-between gap-3 border-rose-200 p-5" role="alert">
      <p class="text-rose-700">{{ student.error }}</p>
      <AppButton variant="secondary" size="sm" @click="student.load">{{ tr('Try again', 'ព្យាយាមម្តងទៀត') }}</AppButton>
    </div>

    <EmptyState v-else-if="!student.courses.length"
      :title="tr('No courses yet', 'មិនទាន់មានវគ្គសិក្សា')"
      :description="tr('Courses appear here after the school enrols you.', 'វគ្គនឹងបង្ហាញនៅទីនេះ ក្រោយពេលសាលាចុះឈ្មោះឲ្យអ្នក។')" />

    <EmptyState v-else-if="!visible.length"
      :title="tr('No courses found', 'រកមិនឃើញវគ្គសិក្សា')"
      :description="tr('No course matches this search and filter.', 'គ្មានវគ្គណាត្រូវនឹងការស្វែងរក និងតម្រងនេះទេ។')"
      :actionText="tr('Show all courses', 'បង្ហាញវគ្គទាំងអស់')" @action="clearFilters" />

    <div v-else class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      <article v-for="course in visible" :key="course.id" class="card card-hover group flex min-w-0 flex-col overflow-hidden">
        <button type="button" class="relative block aspect-[2/1] w-full overflow-hidden" tabindex="-1" aria-hidden="true" @click="open(course)">
          <img :src="course.thumbnail_url || fallbackCourseImage" alt="" loading="lazy" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" @error="$event.target.src = fallbackCourseImage" />
        </button>
        <div class="flex flex-1 flex-col p-5">
          <p class="truncate text-xs text-slate-500">{{ [course.course_code, categoryName(course)].filter(Boolean).join(' · ') }}</p>
          <h2 class="mt-1 line-clamp-2 text-base font-bold leading-snug text-slate-900">{{ course.title }}</h2>
          <p v-if="course.teacher" class="mt-1 truncate text-sm text-slate-500">{{ course.teacher }}</p>

          <div class="mt-auto pt-4">
            <div class="flex items-center justify-between gap-3 text-xs">
              <span class="font-semibold" :class="course.status === 'completed' ? 'text-emerald-700' : 'text-slate-700'">{{ statusLabel[course.status] }}</span>
              <span class="tabular-nums text-slate-500">{{ course.completed_count || 0 }}/{{ course.total_lessons || 0 }} {{ tr('lessons', 'មេរៀន') }}</span>
            </div>
            <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" :aria-label="tr('Course progress', 'វឌ្ឍនភាពវគ្គសិក្សា')" :aria-valuenow="Math.round(course.progress)" aria-valuemin="0" aria-valuemax="100">
              <div class="h-full rounded-full" :class="course.status === 'completed' ? 'bg-emerald-600' : 'bg-brand-600'" :style="{ width: `${course.progress}%` }"></div>
            </div>
            <p class="mt-3 truncate text-sm text-slate-600">
              <template v-if="course.status !== 'completed' && course.next_lesson_title">{{ tr('Next:', 'បន្ទាប់៖') }} {{ course.next_lesson_title }}</template>&nbsp;
            </p>
            <div class="mt-3 flex items-center gap-2">
              <button v-if="course.next_lesson_id" type="button" class="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-bold text-white transition-colors hover:bg-brand-700" :aria-label="`${actionLabel[course.status]}: ${course.title}`" @click="open(course)">
                <PlayIcon class="h-4 w-4 fill-current" aria-hidden="true" /> {{ actionLabel[course.status] }}
              </button>
              <router-link :to="`/student/courses/${course.id}`" class="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-200 hover:text-brand-700" :class="{ 'flex-1': !course.next_lesson_id }" :aria-label="`${tr('Details', 'ព័ត៌មាន')}: ${course.title}`">{{ tr('Details', 'ព័ត៌មាន') }}</router-link>
            </div>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PlayIcon, SearchIcon } from 'lucide-vue-next'
import { useStudentStore } from '@/stores/student'
import { tr } from '@/utils/tr'
import { courseStatus, fallbackCourseImage, sortCourses } from '@/utils/courses'
import AppButton from '@/components/common/AppButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const router = useRouter()
const route = useRoute()
const student = useStudentStore()

const status = ref('all')
const category = ref('All')
const searchQuery = ref(route.query.q || '')
// The header search can send a new word while this page is already open.
watch(() => route.query.q, q => { searchQuery.value = q || '' })

const statusLabel = computed(() => ({ started: tr('In progress', 'កំពុងសិក្សា'), new: tr('Not started', 'មិនទាន់ចាប់ផ្តើម'), completed: tr('Completed', 'បានបញ្ចប់') }))
const actionLabel = computed(() => ({ started: tr('Continue', 'បន្តរៀន'), new: tr('Start', 'ចាប់ផ្តើម'), completed: tr('Review', 'មើលឡើងវិញ') }))

const categoryName = course => (typeof course.category === 'object' ? course.category?.category_name || course.category?.name : course.category) || tr('Uncategorized', 'គ្មានប្រភេទ')
const courses = computed(() => sortCourses(student.courses).map(course => ({ ...course, status: courseStatus(course) })))
const categories = computed(() => ['All', ...new Set(courses.value.map(categoryName))])
const tabs = computed(() => [
  { key: 'all', label: tr('All courses', 'វគ្គទាំងអស់'), count: courses.value.length },
  ...['started', 'new', 'completed'].map(key => ({ key, label: statusLabel.value[key], count: courses.value.filter(c => c.status === key).length })),
])
const visible = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  return courses.value.filter(course =>
    (status.value === 'all' || course.status === status.value)
    && (category.value === 'All' || categoryName(course) === category.value)
    && [course.title, course.course_code, course.teacher, course.description].join(' ').toLowerCase().includes(query))
})

const open = course => student.openCourse(course.id, router)
const clearFilters = () => { status.value = 'all'; category.value = 'All'; searchQuery.value = '' }
onMounted(() => student.load())
</script>

<style scoped>
.search { color: #526274; }
.search input { background: #fff; color: #10233a; }
.search input::placeholder { color: #64748b; }
.dark .search, .dark .search input::placeholder { color: #94a3b8; }
.search input:focus { outline: 3px solid #f6b93b; outline-offset: 0; }
.tab { border-bottom: 3px solid transparent; }
.tab + .tab { border-left: 1px solid rgb(255 255 255 / .15); }
.tab[aria-pressed="true"] { border-bottom-color: #f6b93b; background: rgb(255 255 255 / .1); }
.tab:focus-visible { outline: 2px solid #fff; outline-offset: -4px; }
@media (max-width: 639.98px) {
  .tab:nth-child(3) { border-left: 0; }
  .tab:nth-child(n+3) { border-top: 1px solid rgb(255 255 255 / .15); }
}
</style>
