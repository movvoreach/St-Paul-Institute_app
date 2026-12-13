<template>
  <div class="text-slate-800">
    <!-- Dark course bar -->
    <section class="mb-6 overflow-hidden rounded-2xl border border-[#14275f] bg-[#0c1e5b] px-4 text-white shadow-[0_12px_30px_-22px_rgba(12,30,91,.65)] sm:px-5">
      <div class="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 py-3">
        <router-link :to="`/student/courses/${courseId}`" class="flex min-w-0 flex-1 items-center gap-3 hover:text-slate-200" :title="activeCourseTitle">
          <ArrowLeft class="h-5 w-5 shrink-0" aria-hidden="true" />
          <span class="truncate text-base font-bold">{{ activeCourseTitle }}</span>
          <span v-if="courseStore.currentCourse?.course_code" class="hidden shrink-0 text-sm text-slate-400 sm:inline">{{ courseStore.currentCourse.course_code }}</span>
        </router-link>
        <div v-if="activeLesson" class="flex items-center gap-2 sm:gap-3">
          <span class="flex items-center gap-2 text-sm">
            <ProgressRing :value="learningStore.courseProgressPercentage" :size="34" :stroke="3" color="#ffffff" track="rgba(255,255,255,0.25)" label="Course progress">
              <TrophyIcon class="h-3.5 w-3.5" />
            </ProgressRing>
            <span class="hidden sm:inline">{{ learningStore.courseProgressPercentage }}% · {{ currentIndex + 1 }}/{{ allLessons.length }}</span>
          </span>
          <button @click="ui.setFocus(!ui.focusMode)" :aria-pressed="ui.focusMode" title="Focus mode (F)"
            class="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/25 px-3 py-1.5 text-sm font-semibold transition-colors hover:border-white/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            <component :is="ui.focusMode ? Minimize2 : Maximize2" class="h-4 w-4" /> <span class="hidden sm:inline">{{ ui.focusMode ? 'Exit focus' : 'Focus' }}</span>
          </button>
        </div>
      </div>
    </section>

    <div v-if="learningStore.isLoading" class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div class="space-y-4"><div class="skeleton aspect-video w-full rounded-none"></div><div class="skeleton h-6 w-2/3"></div><div class="skeleton h-4 w-1/2"></div></div>
      <div class="skeleton hidden h-96 xl:block"></div>
    </div>
    <div v-if="learningStore.error" role="alert" class="rounded-lg border border-rose-200 bg-white p-4 text-rose-700">{{ learningStore.error }} <button v-if="!activeLesson" @click="learningStore.loadCourse(courseId, route.params.lessonId)" class="ml-2 underline">Try again</button></div>

    <div v-if="activeLesson && !learningStore.isLoading" class="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <article class="min-w-0">
        <!-- Video stage -->
        <div ref="videoBlock" v-if="lessonVideoUrl">
          <VideoPlayer :key="activeLesson.id" :src="lessonVideoUrl" :title="activeLesson.title" @progress="trackWatch" />
        </div>

        <!-- Lesson heading -->
        <header class="mb-5 mt-6 flex flex-wrap items-start justify-between gap-4">
          <div class="min-w-0">
            <p class="text-xs font-bold uppercase tracking-wide text-brand-600">{{ activeLesson.module_title || activeLesson.moduleTitle || (km ? 'មេរៀន' : 'Lesson') }}</p>
            <h1 class="mt-1 text-2xl font-bold leading-tight text-slate-900">{{ activeLesson.title }}</h1>
            <p class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
              <span class="inline-flex items-center gap-1.5"><Tag class="h-4 w-4" aria-hidden="true" /> {{ typeLabel }}</span>
              <span v-if="activeLesson.duration_minutes" class="inline-flex items-center gap-1.5"><Clock class="h-4 w-4" aria-hidden="true" /> {{ activeLesson.duration_minutes }} {{ km ? 'នាទី' : 'min' }}</span>
              <span v-if="isCurrentCompleted" class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700"><CheckIcon class="h-3.5 w-3.5" aria-hidden="true" /> {{ km ? 'បានបញ្ចប់' : 'Completed' }}</span>
            </p>
          </div>
        </header>

        <!-- Quiz / assignment lessons -->
        <div ref="workBlock" v-if="['quiz', 'assignment'].includes(activeLesson.content_type)" class="mt-5">
          <CourseWork :courseId="courseId" :type="activeLesson.content_type" @satisfied="workReady = true" />
        </div>

        <LessonNavigation :completionRequired="automatic" :hasPrevious="hasPrevious" :hasNext="hasNext" :isCompleted="isCurrentCompleted"
          :isSaving="learningStore.isCompleting" @previous="goToPrevious" @next="goToNext" @complete="toggleComplete">
          <span v-if="learningStore.isCompleting">{{ km ? 'កំពុងរក្សាទុក…' : 'Saving…' }}</span>
          <button v-else-if="ready" class="underline" @click="toggleComplete">{{ km ? 'រក្សាទុកម្ដងទៀត' : 'Retry saving' }}</button>
          <template v-else-if="videoRequired">
            <span>{{ km ? 'បានមើល' : 'Watched' }} {{ Math.floor(watched) }}% · {{ km ? 'ត្រូវមើល 90%' : '90% required' }}</span>
            <progress class="mx-auto mt-1 block h-2 w-44 accent-blue-600" :value="watched" max="100" :aria-label="km ? 'បានមើល' : 'Watched'"></progress>
          </template>
          <span v-else-if="activeLesson.content_type === 'quiz'">{{ km ? 'ជាប់តេស្តទាំងអស់ក្នុងវគ្គ' : 'Pass all course quizzes' }}</span>
          <span v-else>{{ km ? 'ប្រគល់កិច្ចការទាំងអស់ក្នុងវគ្គ' : 'Submit all course assignments' }}</span>
        </LessonNavigation>

        <div ref="contentBlock" class="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,.025),0_12px_28px_-24px_rgba(15,23,42,.3)] sm:p-6">
          <LessonContent v-model:active-tab="activeTab" :lesson="activeLesson" />
        </div>

        <p class="mt-6 hidden text-[11px] text-slate-400 sm:block">Shortcuts: <kbd class="kbd">N</kbd> next · <kbd class="kbd">P</kbd> previous · <span v-if="!automatic && !isCurrentCompleted"><kbd class="kbd">M</kbd> mark complete ·</span> <kbd class="kbd">F</kbd> focus mode</p>
      </article>

      <!-- Course content -->
      <aside aria-label="Course curriculum" class="flex min-w-0 flex-col gap-4 xl:sticky xl:top-0 xl:max-h-[calc(100vh-9rem)] xl:overflow-y-auto">

        <LessonSidebar :lessons="allLessons" :currentLessonId="activeLesson?.id" :completedLessons="completedList"  :activePart="activePart" @select="selectContent" />
        <FilteredCourseList />
      </aside>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, onMounted, onUnmounted, watch } from 'vue'
import { ArrowLeft, Tag, Clock, TrophyIcon, Maximize2, Minimize2, CheckIcon } from 'lucide-vue-next'
import { useLangStore } from '@/stores/lang'
import ProgressRing from '@/components/common/ProgressRing.vue'
import { useUiStore } from '@/stores/ui'
import { useRoute, useRouter } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import { useLearningStore } from '@/stores/learning'
import { useToastStore } from '@/stores/toast'
import CourseWork from '@/components/lesson/CourseWork.vue'
import VideoPlayer from '@/components/lesson/VideoPlayer.vue'
import LessonSidebar from '@/components/lesson/LessonSidebar.vue'
import FilteredCourseList from '@/components/lesson/FilteredCourseList.vue'
import LessonContent from '@/components/lesson/LessonContent.vue'
import LessonNavigation from '@/components/lesson/LessonNavigation.vue'
const route = useRoute()
const ui = useUiStore()
const router = useRouter()
const courseStore = useCourseStore()
const learningStore = useLearningStore()
const courseId = computed(() => route.params.courseId)
const activeCourseTitle = computed(() => courseStore.currentCourse?.title || 'Course')
const activeLesson = computed(() => learningStore.currentLesson)
const km = computed(() => useLangStore().isKhmer)
const TYPE_LABELS = {
  video: ['វីដេអូ', 'Video'], lesson: ['មេរៀន', 'Lesson'], page: ['អត្ថបទ', 'Reading'], file: ['ឯកសារ', 'File'],
  url: ['តំណភ្ជាប់', 'Link'], quiz: ['តេស្ត', 'Quiz'], assignment: ['កិច្ចការ', 'Assignment'], forum: ['វេទិកា', 'Forum'],
}
const typeLabel = computed(() => (TYPE_LABELS[activeLesson.value?.content_type] || TYPE_LABELS.lesson)[km.value ? 0 : 1])
const lessonVideoUrl = computed(() => ['file', 'url'].includes(activeLesson.value?.content_type) ? '' : (activeLesson.value?.videoUrl || activeLesson.value?.video_url || '') )
const completedList = computed(() => learningStore.completedLessons)
const allLessons = computed(() => learningStore.lessons.map(lesson => ({ ...lesson, isCompleted: completedList.value.includes(lesson.id), isLocked: Boolean(lesson.isLocked) })))
const currentIndex = computed(() => allLessons.value.findIndex(lesson => String(lesson.id) === String(route.params.lessonId)))
const hasPrevious = computed(() => currentIndex.value > 0)
const hasNext = computed(() => currentIndex.value >= 0 && currentIndex.value < allLessons.value.length - 1)
const isCurrentCompleted = computed(() => completedList.value.includes(activeLesson.value?.id))
const activeTab = ref('Overview')
const activePart = ref('Overview')
const videoBlock = ref(null)
const workBlock = ref(null)
const contentBlock = ref(null)
watch(activeTab, tab => { activePart.value = tab }, { flush: 'sync' })

async function selectContent(id, part) {
  if (String(id) !== String(activeLesson.value?.id)) {
    await router.push({ path: `/student/learning/${courseId.value}/${id}`, hash: '#' + part })
    return
  }
  if (['Overview', 'Resources', 'Notes'].includes(part)) activeTab.value = part
  activePart.value = part
  await nextTick()
  const block = part === 'Video' ? videoBlock : part === 'Work' ? workBlock : contentBlock
  block.value?.scrollIntoView({ block: 'start' })
}
const selectLesson = id => router.push(`/student/learning/${courseId.value}/${id}`)
const goToPrevious = () => hasPrevious.value && selectLesson(allLessons.value[currentIndex.value - 1].id)
const goToNext = () => hasNext.value && selectLesson(allLessons.value[currentIndex.value + 1].id)
const toast = useToastStore()
const watched = ref(0)
const workReady = ref(false)
const videoRequired = computed(() => activeLesson.value?.content_type === 'video' && !!lessonVideoUrl.value)
const automatic = computed(() => videoRequired.value || ['quiz', 'assignment'].includes(activeLesson.value?.content_type))
const ready = computed(() => videoRequired.value ? watched.value >= 90 : automatic.value && workReady.value)
const trackWatch = percent => { watched.value = percent }
const toggleComplete = async () => {
  if (isCurrentCompleted.value || learningStore.isCompleting || (automatic.value && !ready.value)) return
  const id = activeLesson.value?.id
  const ok = await learningStore.completeCurrentLesson(videoRequired.value ? watched.value : undefined)
  if (id !== activeLesson.value?.id) return
  if (ok) {
    const finished = learningStore.courseProgressPercentage >= 100
    toast.success(finished ? 'Course completed! 🎉' : 'Lesson completed ✓',
      finished ? 'Your completion record is ready.' : `${learningStore.courseProgressPercentage}% of this course done.`,
      finished ? { action: { label: 'View record', run: () => router.push('/student/certificates') } }
        : hasNext.value ? { action: { label: 'Next lesson →', run: goToNext } } : {})
  } else {
    toast.error('Could not save', learningStore.error)
  }
}
watch(ready, value => { if (value) toggleComplete() })
watch(() => [route.params.courseId, route.params.lessonId], async ([course, lesson]) => {
  await courseStore.fetchCourse(course)
  if (course !== route.params.courseId || lesson !== route.params.lessonId) return
  watched.value = 0
  workReady.value = false
  await learningStore.loadCourse(course, lesson)
  if (String(activeLesson.value?.id) !== String(lesson)) return
  activeTab.value = 'Overview'
  activePart.value = 'Overview'
  const part = route.hash.slice(1)
  if (['Overview', 'Resources', 'Notes', 'Video', 'Work'].includes(part)) await selectContent(lesson, part)
}, { immediate: true })

// Keyboard shortcuts (ignored while typing in notes / answers).
const onKey = event => {
  const tag = event.target?.tagName
  if (event.metaKey || event.ctrlKey || event.altKey || ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || event.target?.isContentEditable) return
  const key = event.key.toLowerCase()
  if (key === 'n') goToNext()
  else if (key === 'p') goToPrevious()
  else if (key === 'm' && !automatic.value) toggleComplete()
  else if (key === 'f') ui.setFocus(!ui.focusMode)
  else if (key === 'escape' && ui.focusMode) ui.setFocus(false)
  else return
  event.preventDefault()
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => { window.removeEventListener('keydown', onKey); ui.setFocus(false) })
</script>

<style scoped>
.kbd { display: inline-block; min-width: 1.25rem; border: 1px solid #cbd5e1; border-bottom-width: 2px; border-radius: 0.35rem; padding: 0 0.3rem; font-size: 10px; font-weight: 700; text-align: center; color: #475569; background: #fff; }
</style>
