<template>
  <div class="text-slate-800" :class="inPortal ? 'space-y-6' : 'mx-auto max-w-6xl space-y-6 px-4 py-8 sm:py-10'">
    <router-link :to="auth.isAuthenticated ? '/student/courses' : '/courses'" class="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600">
      <ArrowLeftIcon class="h-4 w-4 transition-transform group-hover:-translate-x-1" /> {{ km ? 'ត្រឡប់ទៅវគ្គសិក្សា' : 'Back to courses' }}
    </router-link>

    <!-- Skeleton -->
    <div v-if="loading" class="space-y-6">
      <div class="skeleton h-64 rounded-3xl"></div>
      <div class="grid gap-6 lg:grid-cols-3"><div class="skeleton h-72 lg:col-span-2"></div><div class="skeleton h-56"></div></div>
    </div>
    <div v-else-if="error" role="alert" class="card flex flex-wrap items-center justify-between gap-3 border-rose-200 p-6">
      <p class="text-rose-700">{{ error }}</p>
      <AppButton variant="secondary" size="sm" @click="load">{{ km ? 'ព្យាយាមម្តងទៀត' : 'Try again' }}</AppButton>
    </div>

    <template v-else-if="course">
      <!-- Hero -->
      <section class="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-xl animate-fade-up">
        <img :src="course.thumbnail_url" alt="" class="absolute inset-0 h-full w-full scale-105 object-cover opacity-40 blur-[2px]" />
        <div class="absolute inset-0 bg-gradient-to-r from-brand-900/95 via-brand-800/85 to-brand-700/40"></div>
        <div class="relative grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_320px]">
          <div class="min-w-0">
            <div class="flex flex-wrap gap-2 text-xs font-semibold">
              <span class="rounded-lg bg-white/15 px-2.5 py-1 backdrop-blur">{{ course.course_code }}</span>
              <span class="rounded-lg bg-sky-400/25 px-2.5 py-1 text-sky-100 backdrop-blur">{{ categoryName }}</span>
              <span v-if="enrolled" class="rounded-lg bg-emerald-500/30 px-2.5 py-1 text-emerald-100">✓ {{ km ? 'បានចុះឈ្មោះ' : 'Enrolled' }}</span>
            </div>
            <h1 class="mt-4 text-2xl font-extrabold leading-tight sm:text-4xl">{{ course.title }}</h1>
            <p class="mt-3 max-w-2xl text-sm leading-7 text-sky-100">{{ course.description || tr('Explore the lessons in this course.', 'ស្វែងយល់មេរៀនក្នុងវគ្គនេះ។') }}</p>
            <div class="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-sky-50">
              <span class="inline-flex items-center gap-2"><BookOpenIcon class="h-4 w-4" /> {{ lessons.length }} {{ km ? 'មេរៀន' : 'lessons' }}</span>
              <span class="inline-flex items-center gap-2"><LayersIcon class="h-4 w-4" /> {{ modules.length }} {{ km ? 'ជំពូក' : 'chapters' }}</span>
              <span class="inline-flex items-center gap-2"><ClockIcon class="h-4 w-4" /> {{ formatDuration(course.duration) }}</span>
              <span v-if="course.teacher" class="inline-flex items-center gap-2"><UserIcon class="h-4 w-4" /> {{ course.teacher }}</span>
            </div>
          </div>
          <img :src="course.thumbnail_url" :alt="course.title" class="hidden aspect-video w-full rounded-2xl object-cover shadow-2xl ring-4 ring-white/10 lg:block" />
        </div>
      </section>

      <div class="grid items-start gap-6 lg:grid-cols-[1fr_320px] [&>*]:min-w-0">
        <!-- Curriculum -->
        <section class="card p-5 sm:p-6">
          <div class="mb-4 flex items-center justify-between gap-3">
            <h2 class="text-xl font-bold">{{ km ? 'មាតិកាវគ្គសិក្សា' : 'Course content' }}</h2>
            <button v-if="modules.length > 1" @click="toggleAll" class="text-xs font-semibold text-brand-600 hover:underline">{{ allOpen ? (km ? 'បិទទាំងអស់' : 'Collapse all') : (km ? 'បើកទាំងអស់' : 'Expand all') }}</button>
          </div>
          <p v-if="!lessons.length" class="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">{{ km ? 'មិនទាន់មានមេរៀន' : 'Lessons have not been added to this course yet.' }}</p>
          <div v-else class="space-y-3">
            <div v-for="(mod, m) in modules" :key="mod.title" class="overflow-hidden rounded-2xl border border-slate-200 transition-colors" :class="{ 'border-brand-200': open[m] }">
              <button @click="open[m] = !open[m]" :aria-expanded="open[m]" class="flex w-full items-center justify-between gap-3 bg-slate-50 px-4 py-3.5 text-left transition-colors hover:bg-brand-50">
                <span class="min-w-0">
                  <span class="block truncate font-semibold">{{ mod.title }}</span>
                  <span class="text-xs text-slate-500">{{ mod.lessons.length }} {{ km ? 'មេរៀន' : 'lessons' }}<template v-if="enrolled"> · {{ mod.done }}/{{ mod.lessons.length }} {{ km ? 'បានបញ្ចប់' : 'done' }}</template></span>
                </span>
                <ChevronDownIcon class="h-5 w-5 shrink-0 text-slate-400 transition-transform duration-300" :class="{ 'rotate-180 text-brand-600': open[m] }" />
              </button>
              <Transition name="collapse">
                <ul v-show="open[m]" class="divide-y divide-slate-100">
                  <li v-for="lesson in mod.lessons" :key="lesson.id">
                    <button @click="openLesson(lesson)" :disabled="isEnrolling" class="group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 disabled:opacity-60">
                      <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-110" :class="isDone(lesson) ? 'bg-emerald-50 text-emerald-600' : 'bg-brand-50 text-brand-600'">
                        <CheckIcon v-if="isDone(lesson)" class="h-4 w-4" />
                        <component v-else :is="typeIcon(lesson.content_type)" class="h-4 w-4" />
                      </span>
                      <span class="min-w-0 flex-1">
                        <span class="block truncate text-sm font-medium group-hover:text-brand-600">{{ lesson.title }}</span>
                        <span class="text-xs text-slate-400">{{ lessonTypeLabel(lesson.content_type) }}</span>
                      </span>
                      <span class="shrink-0 text-xs text-slate-500">{{ lesson.duration }}</span>
                      <ChevronRightIcon class="h-4 w-4 shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-brand-600" />
                    </button>
                  </li>
                </ul>
              </Transition>
            </div>
          </div>
        </section>

        <!-- Enrol card -->
        <aside class="card p-6 lg:sticky lg:top-6">
          <template v-if="enrolled">
            <div class="flex items-center gap-4">
              <ProgressRing :value="progressPercent" :size="72" :stroke="7" :color="progressPercent >= 100 ? '#059669' : '#0568a0'" />
              <div>
                <p class="text-sm font-semibold">{{ progressPercent >= 100 ? (km ? 'បានបញ្ចប់វគ្គ 🎉' : 'Course complete 🎉') : (km ? 'វឌ្ឍនភាពរបស់អ្នក' : 'Your progress') }}</p>
                <p class="text-xs text-slate-500">{{ completedIds.length }} / {{ lessons.length }} {{ km ? 'មេរៀន' : 'lessons' }}</p>
              </div>
            </div>
          </template>
          <template v-else>
            <p class="text-3xl font-black text-slate-900">{{ Number(course.price) > 0 ? formatCurrency(course.price) : (km ? 'ឥតគិតថ្លៃ' : 'Free') }}</p>
            <p class="mt-1 text-sm text-slate-500">{{ km ? 'ចូលរៀនពេលណាក៏បាន' : 'Learn at your own pace, on any device.' }}</p>
          </template>
          <p v-if="actionError" role="alert" class="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{{ actionError }}</p>
          <AppButton @click="handleEnroll" :loading="isEnrolling" :disabled="!lessons.length" size="lg" fullWidth class="mt-5">
            <PlayIcon class="h-4 w-4 fill-current" />
            {{ enrolled ? (progressPercent >= 100 ? (km ? 'មើលឡើងវិញ' : 'Review course') : (km ? 'បន្តការសិក្សា' : 'Continue learning')) : auth.isAuthenticated ? (km ? 'ចុះឈ្មោះ និងចាប់ផ្តើម' : 'Enroll & start learning') : (km ? 'ចូលដើម្បីចាប់ផ្តើម' : 'Sign in to start') }}
          </AppButton>
          <ul class="mt-6 space-y-2.5 text-sm text-slate-600">
            <li class="flex items-center gap-2.5"><VideoIcon class="h-4 w-4 text-brand-600" /> {{ counts.video }} {{ km ? 'វីដេអូ' : 'video lessons' }}</li>
            <li class="flex items-center gap-2.5"><FileTextIcon class="h-4 w-4 text-brand-600" /> {{ counts.reading }} {{ km ? 'មេរៀនអាន' : 'reading lessons' }}</li>
            <li v-if="counts.work" class="flex items-center gap-2.5"><ClipboardCheckIcon class="h-4 w-4 text-brand-600" /> {{ counts.work }} {{ km ? 'កិច្ចការ / តេស្ត' : 'assignments & quizzes' }}</li>
            <li class="flex items-center gap-2.5"><AwardIcon class="h-4 w-4 text-brand-600" /> {{ km ? 'វិញ្ញាបនបត្របញ្ចប់' : 'Completion record' }}</li>
          </ul>
        </aside>
      </div>
    </template>
  </div>
</template>

<script setup>
import { tr } from '@/utils/tr'
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeftIcon, BookOpenIcon, ClockIcon, LayersIcon, UserIcon, ChevronDownIcon, ChevronRightIcon, CheckIcon, PlayIcon, VideoIcon, FileTextIcon, ClipboardCheckIcon, AwardIcon, HelpCircleIcon, PaperclipIcon } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useLangStore } from '@/stores/lang'
import { useToastStore } from '@/stores/toast'
import { getCourse } from '@/services/courses'
import { getCourseLessons } from '@/services/lessons'
import { getEnrollments, enroll } from '@/services/enrollments'
import { getCourseProgress } from '@/services/progress'
import { formatDuration, formatCurrency } from '@/utils/format'
import { apiMessage } from '@/utils/errors'
import { lessonTypeLabel } from '@/utils/lessonTypes'
import AppButton from '@/components/common/AppButton.vue'
import ProgressRing from '@/components/common/ProgressRing.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const toast = useToastStore()
const km = computed(() => useLangStore().isKhmer)
const inPortal = computed(() => route.path.startsWith('/student'))

const loading = ref(true), isEnrolling = ref(false), error = ref(''), actionError = ref('')
const course = ref(null), lessons = ref([]), enrolled = ref(null), completedIds = ref([])
const open = reactive({})

const categoryName = computed(() => typeof course.value?.category === 'object' ? course.value.category?.category_name || course.value.category?.name : course.value?.category || tr('Course', 'វគ្គសិក្សា'))
const modules = computed(() => {
  const groups = []
  for (const lesson of lessons.value) {
    const title = lesson.module_title || lesson.moduleTitle || tr('Lessons', 'មេរៀន')
    let group = groups.find(g => g.title === title)
    if (!group) groups.push(group = { title, lessons: [], done: 0 })
    group.lessons.push(lesson)
    if (completedIds.value.includes(lesson.id)) group.done++
  }
  return groups
})
const allOpen = computed(() => modules.value.every((_, i) => open[i]))
const toggleAll = () => { const value = !allOpen.value; modules.value.forEach((_, i) => { open[i] = value }) }
const progressPercent = computed(() => lessons.value.length ? Math.round(completedIds.value.length / lessons.value.length * 100) : 0)
const isDone = lesson => completedIds.value.includes(lesson.id)
const counts = computed(() => ({
  video: lessons.value.filter(l => l.content_type === 'video').length,
  reading: lessons.value.filter(l => ['lesson', 'text', 'file'].includes(l.content_type)).length,
  work: lessons.value.filter(l => ['quiz', 'assignment'].includes(l.content_type)).length,
}))
const typeIcon = type => ({ video: VideoIcon, quiz: HelpCircleIcon, assignment: ClipboardCheckIcon, file: PaperclipIcon }[type] || FileTextIcon)

const load = async () => {
  loading.value = true; error.value = ''; actionError.value = ''; course.value = null; lessons.value = []; enrolled.value = null; completedIds.value = []
  try {
    const [courseResponse, lessonsResponse] = await Promise.all([getCourse(route.params.id), getCourseLessons(route.params.id)])
    course.value = courseResponse.data.data
    lessons.value = lessonsResponse.data.data || []
    // First chapter open; or the chapter with the next lesson once we know it.
    Object.keys(open).forEach(k => delete open[k]); open[0] = true
    if (auth.isAuthenticated) {
      const response = await getEnrollments()
      enrolled.value = response.data.data.find(item => String(item.id) === String(route.params.id)) || null
      if (enrolled.value) {
        completedIds.value = (await getCourseProgress(route.params.id)).data.data?.completed_lessons || []
        const nextModule = modules.value.findIndex(m => m.lessons.some(l => l.id === enrolled.value.next_lesson_id))
        if (nextModule > 0) open[nextModule] = true
      }
    }
  } catch (err) { error.value = apiMessage(err, tr('Unable to load this course.', 'មិនអាចផ្ទុកវគ្គសិក្សានេះបានទេ។')) }
  finally { loading.value = false }
}

const openLesson = async lesson => {
  if (!auth.isAuthenticated) { await router.push({ name: 'Login', query: { redirect: route.fullPath } }); return }
  if (isEnrolling.value) return
  isEnrolling.value = true; actionError.value = ''
  try {
    if (!enrolled.value) {
      await enroll(course.value.id)
      toast.success(km.value ? 'បានចុះឈ្មោះ 🎉' : 'You are enrolled 🎉', course.value.title)
    }
    await router.push(`/student/learning/${course.value.id}/${lesson.id}`)
  } catch (err) {
    actionError.value = apiMessage(err, tr('Enrollment failed. Please try again.', 'ចុះឈ្មោះមិនបាន។ សូមព្យាយាមម្តងទៀត។'))
    toast.error(km.value ? 'មិនអាចចុះឈ្មោះ' : 'Could not enroll', actionError.value)
  } finally { isEnrolling.value = false }
}
const handleEnroll = () => {
  const next = lessons.value.find(lesson => String(lesson.id) === String(enrolled.value?.next_lesson_id)) || lessons.value[0]
  if (next) return openLesson(next)
}
watch(() => route.params.id, load, { immediate: true })
</script>

<style scoped>
.collapse-enter-active, .collapse-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.collapse-enter-from, .collapse-leave-to { opacity: 0; transform: translateY(-4px); }
</style>
