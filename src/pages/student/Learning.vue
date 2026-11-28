<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div class="min-w-0 space-y-1">
        <router-link :to="`/student/courses/${courseId}`" class="text-sm font-semibold text-slate-600 transition-colors hover:text-blue-600">{{ activeCourseTitle }}<span v-if="courseStore.currentCourse?.course_code" class="ml-2 font-normal text-slate-400">{{ courseStore.currentCourse.course_code }}</span></router-link>
        <p class="text-sm leading-6 text-slate-500">{{ activeLesson?.module_title || activeLesson?.moduleTitle || 'មេរៀន' }}</p>
      </div>
      <div v-if="activeLesson" class="flex items-center gap-2">
        <span class="rounded-full border border-brand-100 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">Lesson {{ currentIndex + 1 }} of {{ allLessons.length }}</span>
        <button @click="ui.setFocus(!ui.focusMode)" :aria-pressed="ui.focusMode" title="Focus mode (F)"
          class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all hover:-translate-y-0.5 hover:shadow"
          :class="ui.focusMode ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-brand-600 hover:text-brand-600'">
          <component :is="ui.focusMode ? Minimize2 : Maximize2" class="h-3.5 w-3.5" /> {{ ui.focusMode ? 'Exit focus' : 'Focus mode' }}
        </button>
      </div>
    </div>

    <!-- Course progress strip (above the player) -->
    <div v-if="activeLesson" class="flex items-center gap-3">
      <div class="h-2 flex-1 overflow-hidden rounded-full bg-slate-200/70" role="progressbar" :aria-valuenow="learningStore.courseProgressPercentage" aria-valuemin="0" aria-valuemax="100" aria-label="Course progress">
        <div class="h-full rounded-full bg-gradient-to-r from-brand-600 to-sky-400 transition-all duration-700" :style="{ width: `${learningStore.courseProgressPercentage}%` }"></div>
      </div>
      <span class="shrink-0 text-xs font-bold text-brand-700 tabular-nums">{{ learningStore.courseProgressPercentage }}% complete</span>
    </div>

    <div v-if="learningStore.isLoading" class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div class="space-y-4"><div class="skeleton aspect-video w-full rounded-2xl"></div><div class="skeleton h-5 w-2/3"></div><div class="skeleton h-4 w-1/2"></div></div>
      <div class="skeleton hidden h-96 rounded-2xl xl:block"></div>
    </div>
    <div v-if="learningStore.error" role="alert" class="rounded-xl border border-rose-200 bg-white p-4 text-rose-700">{{ learningStore.error }} <button v-if="!activeLesson" @click="learningStore.loadCourse(courseId, route.params.lessonId)" class="underline ml-2">Try again</button></div>
    <!-- Lesson player and curriculum -->
    <div v-if="activeLesson && !learningStore.isLoading" class="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      
      <!-- Main Content Area: Video Player & Briefing (lg:col-span-8) -->
      <article class="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
        <header class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6">
          <h1 class="flex items-center gap-3 text-lg font-semibold leading-7 text-slate-900"><BookOpen class="h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" /> {{ activeLesson.title }}</h1>
          <router-link :to="`/student/courses/${courseId}`" class="inline-flex items-center gap-2 shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"><ArrowLeft class="h-4 w-4" aria-hidden="true" /> ត្រឡប់ក្រោយ</router-link>
        </header>
        <div class="space-y-5 p-5 sm:p-6">
          <p class="hidden text-[11px] text-slate-400 sm:block">Shortcuts: <kbd class="kbd">N</kbd> next · <kbd class="kbd">P</kbd> previous · <kbd class="kbd">M</kbd> mark complete · <kbd class="kbd">F</kbd> focus mode</p>
          <div class="flex flex-wrap items-center gap-2">
            <span class="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold capitalize text-blue-700"><Tag class="h-4 w-4" aria-hidden="true" /> {{ activeLesson.content_type || 'Lesson' }}</span>
            <span v-if="activeLesson.duration_minutes" class="text-sm text-slate-500">{{ activeLesson.duration_minutes }} នាទី</span>
            <span v-if="isCurrentCompleted" class="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">✓ Completed</span>
          </div>
        <div v-if="lessonVideoUrl" class="space-y-3">
          <h2 class="flex items-center gap-2 text-sm font-semibold text-slate-600"><Video class="h-4 w-4 text-slate-400" aria-hidden="true" /> វីដេអូ</h2>
          <VideoPlayer :key="activeLesson.id" v-if="lessonVideoUrl"
            :src="lessonVideoUrl"
            :title="activeLesson.title" 
            @ended="handleVideoEnded"
          />
        </div>
        
        <!-- Quiz / assignment lessons: the real quizzes and homework live in their own API lists. -->
        <CourseWork v-if="['quiz', 'assignment'].includes(activeLesson.content_type)" :courseId="courseId" :type="activeLesson.content_type" />

        <!-- Bottom Lesson Navigation Controls -->
        <LessonNavigation 
          :completionRequired="false"
          :hasPrevious="hasPrevious"
          :hasNext="hasNext"
          :isCompleted="isCurrentCompleted"
          :isSaving="learningStore.isCompleting"
          @previous="goToPrevious"
          @next="goToNext"
          @complete="toggleComplete"
        />

        <!-- Multi-tab Lesson Content / Resources / Notes -->
        <LessonContent :lesson="activeLesson" />
        </div>
      </article>

      <!-- Right Column: Curriculum Outline (lg:col-span-4) -->
      <aside aria-label="Course curriculum" class="xl:sticky xl:top-20 xl:max-h-[calc(100vh-7rem)]">
        <LessonSidebar 
          :lessons="allLessons"
          :currentLessonId="activeLesson?.id"
          :completedLessons="completedList"
          @select="selectLesson"
        />
      </aside>

    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { ArrowLeft, BookOpen, Tag, Video, Maximize2, Minimize2 } from 'lucide-vue-next'
import { useUiStore } from '@/stores/ui'
import { useRoute, useRouter } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import { useLearningStore } from '@/stores/learning'
import { useToastStore } from '@/stores/toast'
import CourseWork from '@/components/lesson/CourseWork.vue'
import VideoPlayer from '@/components/lesson/VideoPlayer.vue'
import LessonSidebar from '@/components/lesson/LessonSidebar.vue'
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
const lessonVideoUrl = computed(() => activeLesson.value?.content_type === 'file' ? '' : (activeLesson.value?.videoUrl || activeLesson.value?.video_url || '') )
const completedList = computed(() => learningStore.completedLessons)
const allLessons = computed(() => learningStore.lessons.map(lesson => ({ ...lesson, isCompleted: completedList.value.includes(lesson.id), isLocked: false })))
const currentIndex = computed(() => allLessons.value.findIndex(lesson => String(lesson.id) === String(route.params.lessonId)))
const hasPrevious = computed(() => currentIndex.value > 0)
const hasNext = computed(() => currentIndex.value >= 0 && currentIndex.value < allLessons.value.length - 1)
const isCurrentCompleted = computed(() => completedList.value.includes(activeLesson.value?.id))
const selectLesson = id => router.push(`/student/learning/${courseId.value}/${id}`)
const goToPrevious = () => hasPrevious.value && selectLesson(allLessons.value[currentIndex.value - 1].id)
const goToNext = () => hasNext.value && selectLesson(allLessons.value[currentIndex.value + 1].id)
const toast = useToastStore()
const toggleComplete = async () => {
  if (isCurrentCompleted.value) return
  const ok = await learningStore.completeCurrentLesson()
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
const handleVideoEnded = () => toggleComplete()
watch(() => [route.params.courseId, route.params.lessonId], async ([course, lesson]) => {
  await courseStore.fetchCourse(course)
  await learningStore.loadCourse(course, lesson)
}, { immediate: true })

// Keyboard shortcuts (ignored while typing in notes / answers).
const onKey = event => {
  const tag = event.target?.tagName
  if (event.metaKey || event.ctrlKey || event.altKey || ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || event.target?.isContentEditable) return
  const key = event.key.toLowerCase()
  if (key === 'n') goToNext()
  else if (key === 'p') goToPrevious()
  else if (key === 'm') toggleComplete()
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
