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
            <ProgressRing :value="learningStore.courseProgressPercentage" :size="34" :stroke="3" color="#ffffff" track="rgba(255,255,255,0.25)" :label="tr('Course progress', 'វឌ្ឍនភាពវគ្គសិក្សា')">
              <TrophyIcon class="h-3.5 w-3.5" />
            </ProgressRing>
            <span>{{ learningStore.courseProgressPercentage }}% <span class="hidden sm:inline">· {{ completedList.length }}/{{ allLessons.length }} {{ km ? 'បានបញ្ចប់' : 'completed' }}</span></span>
          </span>
          <button @click="ui.setFocus(!ui.focusMode)" :aria-pressed="ui.focusMode" :title="tr('Focus mode (F)', 'របៀបផ្តោតអារម្មណ៍ (F)')"
            class="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/25 px-3 py-1.5 text-sm font-semibold transition-colors hover:border-white/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            <component :is="ui.focusMode ? Minimize2 : Maximize2" class="h-4 w-4" /> <span class="hidden sm:inline">{{ ui.focusMode ? tr('Exit focus', 'ចាកចេញពីការផ្តោត') : tr('Focus', 'ផ្តោតអារម្មណ៍') }}</span>
          </button>
        </div>
      </div>
      <div v-if="activeLesson" class="mb-3 h-1.5 overflow-hidden rounded-full bg-white/20" role="progressbar"
        :aria-label="km ? 'វឌ្ឍនភាពវគ្គសិក្សា' : 'Course progress'" :aria-valuenow="learningStore.courseProgressPercentage">
        <div class="h-full rounded-full bg-teal-300 transition-all" :style="{width: learningStore.courseProgressPercentage + '%'}"></div>
      </div>
    </section>

    <div v-if="learningStore.isLoading" class="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      <div class="space-y-4 xl:order-2"><div class="skeleton aspect-video w-full rounded-none"></div><div class="skeleton h-6 w-2/3"></div><div class="skeleton h-4 w-1/2"></div></div>
      <div class="skeleton hidden h-96 xl:block"></div>
    </div>
    <div v-if="learningStore.error" role="alert" class="rounded-lg border border-rose-200 bg-white p-4 text-rose-700">{{ learningStore.error }} <button v-if="!activeLesson" @click="learningStore.loadCourse(courseId, route.params.lessonId)" class="ml-2 underline">{{ tr('Try again', 'ព្យាយាមម្តងទៀត') }}</button></div>

    <div v-if="activeLesson && !learningStore.isLoading" class="grid grid-cols-1 items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      <article class="min-w-0">
        <!-- Phones: the steps of this lesson. Wide screens show them in the outline on the left. -->
        <nav class="mb-4 flex gap-2 overflow-x-auto pb-1 xl:hidden" :aria-label="tr('Lesson steps', 'ជំហានមេរៀន')">
          <button v-for="(step, i) in steps" :key="step.key" type="button" :aria-current="step.key === activePart ? 'step' : undefined"
            class="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm font-semibold transition-colors"
            :class="step.key === activePart ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-700'"
            @click="selectContent(activeLesson.id, step.key)">
            <component :is="step.icon" class="h-4 w-4" aria-hidden="true" /> {{ lessonNumber }}.{{ i + 1 }} {{ step.kind }}
          </button>
        </nav>

        <header class="mb-4">
          <p class="text-sm font-semibold text-brand-600">{{ activeLesson.module_title || activeLesson.moduleTitle || tr('Lesson', 'មេរៀន') }}</p>
          <h1 class="mt-1 text-2xl font-bold leading-snug text-slate-900">{{ lessonNumber }}.{{ stepIndex + 1 }} {{ activeStep?.title || activeLesson.title }}</h1>
          <p class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
            <span class="inline-flex items-center gap-1.5"><component :is="activeStep?.icon" class="h-4 w-4" aria-hidden="true" /> {{ activeStep?.kind }}</span>
            <span v-if="activeStep?.duration" class="inline-flex items-center gap-1.5"><Clock class="h-4 w-4" aria-hidden="true" /> {{ activeStep.duration }}</span>
            <span v-if="videos.length > 1">{{ videos.length }} {{ tr('videos in this lesson', 'វីដេអូក្នុងមេរៀននេះ') }}</span>
            <span v-if="isCurrentCompleted" class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700"><CheckIcon class="h-3.5 w-3.5" aria-hidden="true" /> {{ tr('Completed', 'បានបញ្ចប់') }}</span>
          </p>
        </header>

        <VideoPlayer v-if="activeVideo" :key="activeLesson.id + activeVideo.id" :lesson="`${activeLesson.id}:${activeVideo.id}`" :src="activeVideo.url" :title="activeVideo.title" @progress="trackWatch" />

        <!-- Quiz / assignment. Stays mounted so its result still counts while another step is open. -->
        <div v-if="['quiz', 'assignment'].includes(activeLesson.content_type)" v-show="activePart === 'Work'">
          <CourseWork :courseId="courseId" :type="activeLesson.content_type" @satisfied="workReady = true" />
        </div>

        <!-- Reading, files or notes. Under a video this shows the notes, so students can write while watching. -->
        <div v-show="activePart !== 'Work'" class="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6" :class="{ 'mt-4': activeVideo }">
          <LessonContent v-model:active-tab="activeTab" :lesson="activeLesson" />
        </div>

        <LessonNavigation :completionRequired="automatic" :hasPrevious="hasPrevious" :hasNext="hasNext" :nextLabel="nextStep ? tr('Next', 'បន្ទាប់') : tr('Next lesson', 'មេរៀនបន្ទាប់')" :isCompleted="isCurrentCompleted"
          :isSaving="learningStore.isCompleting" @previous="goToPrevious" @next="goToNext" @complete="toggleComplete">
          <span v-if="learningStore.isCompleting">{{ km ? 'កំពុងរក្សាទុក…' : 'Saving…' }}</span>
          <button v-else-if="ready" class="underline" @click="toggleComplete">{{ km ? 'រក្សាទុកម្ដងទៀត' : 'Retry saving' }}</button>
          <template v-else-if="videoRequired">
            <span v-if="videos.length > 1">{{ tr('Videos watched:', 'វីដេអូបានមើល៖') }} {{ videosDone }}/{{ videos.length }} · {{ tr('90% of each required', 'ត្រូវមើល 90% នៃវីដេអូនីមួយៗ') }}</span>
            <span v-else>{{ km ? 'បានមើល' : 'Watched' }} {{ Math.floor(watched) }}% · {{ km ? 'ត្រូវមើល 90%' : '90% required' }}</span>
            <progress class="mx-auto mt-1 block h-2 w-44 accent-blue-600" :value="watched" max="100" :aria-label="km ? 'បានមើល' : 'Watched'"></progress>
          </template>
          <span v-else-if="activeLesson.content_type === 'quiz'">{{ km ? 'ជាប់តេស្តទាំងអស់ក្នុងវគ្គ' : 'Pass all course quizzes' }}</span>
          <span v-else>{{ km ? 'ប្រគល់កិច្ចការទាំងអស់ក្នុងវគ្គ' : 'Submit all course assignments' }}</span>
        </LessonNavigation>

        <p class="mt-6 hidden text-[11px] text-slate-400 sm:block">{{ tr('Shortcuts:', 'គ្រាប់ចុចរហ័ស៖') }} <kbd class="kbd">N</kbd> {{ tr('next', 'បន្ទាប់') }} · <kbd class="kbd">P</kbd> {{ tr('previous', 'មុន') }} · <span v-if="!automatic && !isCurrentCompleted"><kbd class="kbd">M</kbd> {{ tr('mark complete', 'សម្គាល់ថាបានបញ្ចប់') }} ·</span> <kbd class="kbd">F</kbd> {{ tr('focus mode', 'ផ្តោតអារម្មណ៍') }}</p>
      </article>

      <!-- Course content -->
      <aside :aria-label="tr('Course curriculum', 'មាតិកាវគ្គសិក្សា')" class="flex min-w-0 flex-col gap-4 xl:order-first xl:sticky xl:top-0 xl:max-h-[calc(100vh-9rem)] xl:overflow-y-auto">

        <LessonSidebar :lessons="allLessons" :currentLessonId="activeLesson?.id" :completedLessons="completedList"  :activePart="activePart" @select="selectContent" />
        <FilteredCourseList />
      </aside>
    </div>

    <!-- Class chat and study history come after the lesson, so the video is the first thing on the page. -->
    <div v-if="activeLesson && !activeLesson.isLocked && !learningStore.isLoading" class="mt-8">
      <ClassWorkspace :key="courseId" :course="courseId" :lesson="activeLesson.id" :km="km" />
      <StudyTools :key="courseId + '-' + activeLesson.id"
        :course="courseId" :lesson="activeLesson.id" :lessons="allLessons" :km="km" @select="selectLesson" />
    </div>
  </div>
</template>

<script setup>
import { tr } from '@/utils/tr'
import { computed, nextTick, ref, onMounted, onUnmounted, watch } from 'vue'
import { ArrowLeft, Clock, TrophyIcon, Maximize2, Minimize2, CheckIcon } from 'lucide-vue-next'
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
import StudyTools from '@/components/lesson/StudyTools.vue'
import ClassWorkspace from '@/components/lesson/ClassWorkspace.vue'
import api from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { groupByModule, lessonSteps, lessonVideos } from '@/utils/lessonSteps'
import { loadWatched, setWatched, watchedPercent } from '@/utils/watchedVideos'
import LessonNavigation from '@/components/lesson/LessonNavigation.vue'
const route = useRoute()
const ui = useUiStore()
const router = useRouter()
const courseStore = useCourseStore()
const learningStore = useLearningStore()
const courseId = computed(() => route.params.courseId)
const activeCourseTitle = computed(() => courseStore.currentCourse?.title || tr('Course', 'វគ្គសិក្សា'))
const activeLesson = computed(() => learningStore.currentLesson)
const km = computed(() => useLangStore().isKhmer)
const userId = computed(() => useAuthStore().user?.id)
const completedList = computed(() => learningStore.completedLessons)
const allLessons = computed(() => learningStore.lessons.map(lesson => ({ ...lesson, isCompleted: completedList.value.includes(lesson.id), isLocked: Boolean(lesson.isLocked) })))
const currentIndex = computed(() => allLessons.value.findIndex(lesson => String(lesson.id) === String(route.params.lessonId)))
const previousLesson = computed(() => allLessons.value[currentIndex.value - 1])
const nextLesson = computed(() => (currentIndex.value >= 0 ? allLessons.value[currentIndex.value + 1] : undefined))

// One step is open at a time: 1.1 video, 1.2 video, 1.3 reading, 1.4 notes…
const videos = computed(() => lessonVideos(activeLesson.value))
const steps = computed(() => lessonSteps(activeLesson.value))
const stepIndex = computed(() => Math.max(0, steps.value.findIndex(step => step.key === activePart.value)))
const activeStep = computed(() => steps.value[stepIndex.value])
const activeVideo = computed(() => activeStep.value?.video)
const lessonNumber = computed(() => {
  const isActive = lesson => String(lesson.id) === String(activeLesson.value?.id)
  return 1 + Math.max(0, groupByModule(allLessons.value).find(group => group.lessons.some(isActive))?.lessons.findIndex(isActive) ?? 0)
})
const previousStep = computed(() => steps.value[stepIndex.value - 1])
const nextStep = computed(() => steps.value[stepIndex.value + 1])
const hasPrevious = computed(() => !!(previousStep.value || previousLesson.value))
const hasNext = computed(() => !!(nextStep.value || nextLesson.value))
const isCurrentCompleted = computed(() => completedList.value.includes(activeLesson.value?.id))
const activeTab = ref('Overview')
const activePart = ref('')

function showStep(key) {
  activePart.value = key
  activeTab.value = ['Overview', 'Resources'].includes(key) ? key : 'Notes'
}
async function selectContent(id, part) {
  if (String(id) !== String(activeLesson.value?.id)) {
    await router.push({ path: `/student/learning/${courseId.value}/${id}`, hash: '#' + part })
    return
  }
  showStep(part)
  await nextTick()
  document.querySelector('main')?.scrollTo({ top: 0 })
}
const selectLesson = id => router.push(`/student/learning/${courseId.value}/${id}`)
const goToPrevious = () => {
  if (previousStep.value) selectContent(activeLesson.value.id, previousStep.value.key)
  else if (previousLesson.value) selectContent(previousLesson.value.id, lessonSteps(previousLesson.value).at(-1)?.key || '')
}
const goToNextLesson = () => nextLesson.value && selectLesson(nextLesson.value.id)
const goToNext = () => (nextStep.value ? selectContent(activeLesson.value.id, nextStep.value.key) : goToNextLesson())
const toast = useToastStore()
const percents = computed(() => videos.value.map(video => watchedPercent(userId.value, activeLesson.value.id, video.id)))
const videosDone = computed(() => percents.value.filter(percent => percent >= 90).length)
const watched = computed(() => (percents.value.length ? percents.value.reduce((sum, percent) => sum + percent, 0) / percents.value.length : 0))
watch(() => allLessons.value.map(lesson => lesson.id), ids => loadWatched(userId.value, ids), { immediate: true })
watch(() => !learningStore.isLoading && !activeLesson.value?.isLocked && activeLesson.value?.id, (id, _, cleanup) => {
  if (!id) return
  const record = (new_visit = false) => {
    if (!document.hidden) api.post('/lessons/'+id+'/activity', { new_visit, watched_percent: Math.min(100, Math.max(0, watched.value)) }).catch(() => {})
  }
  record(true)
  const timer = setInterval(record, 15000)
  cleanup(() => clearInterval(timer))
}, { immediate: true })
const workReady = ref(false)
const videoRequired = computed(() => activeLesson.value?.content_type === 'video' && videos.value.length > 0)
const automatic = computed(() => videoRequired.value || ['quiz', 'assignment'].includes(activeLesson.value?.content_type))
const ready = computed(() => videoRequired.value ? videosDone.value === videos.value.length : automatic.value && workReady.value)
const trackWatch = percent => setWatched(userId.value, activeLesson.value.id, activeVideo.value.id, percent)
const toggleComplete = async () => {
  if (isCurrentCompleted.value || learningStore.isCompleting || (automatic.value && !ready.value)) return
  const id = activeLesson.value?.id
  const ok = await learningStore.completeCurrentLesson(videoRequired.value ? watched.value : undefined)
  if (id !== activeLesson.value?.id) return
  if (ok) {
    const finished = learningStore.courseProgressPercentage >= 100
    toast.success(finished ? tr('Course completed! 🎉', 'បានបញ្ចប់វគ្គសិក្សា! 🎉') : tr('Lesson completed ✓', 'បានបញ្ចប់មេរៀន ✓'),
      finished ? tr('Your completion record is ready.', 'វិញ្ញាបនបត្របញ្ចប់របស់អ្នករួចរាល់ហើយ។') : tr(`${learningStore.courseProgressPercentage}% of this course done.`, `បានបញ្ចប់ ${learningStore.courseProgressPercentage}% នៃវគ្គនេះ។`),
      finished ? { action: { label: tr('View record', 'មើលវិញ្ញាបនបត្រ'), run: () => router.push('/student/certificates') } }
        : nextLesson.value ? { action: { label: tr('Next lesson →', 'មេរៀនបន្ទាប់ →'), run: goToNextLesson } } : {})
  } else {
    toast.error(tr('Could not save', 'រក្សាទុកមិនបាន'), learningStore.error)
  }
}
watch(ready, value => { if (value) toggleComplete() })
watch(() => [route.params.courseId, route.params.lessonId], async ([course, lesson]) => {
  await courseStore.fetchCourse(course)
  if (course !== route.params.courseId || lesson !== route.params.lessonId) return
  workReady.value = false
  await learningStore.loadCourse(course, lesson)
  if (String(activeLesson.value?.id) !== String(lesson)) return
  const wanted = steps.value.find(step => step.key === route.hash.slice(1)) || steps.value[0]
  if (wanted) showStep(wanted.key)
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
