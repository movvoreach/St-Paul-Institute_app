<template>
  <div class="grid gap-8 text-slate-800 2xl:grid-cols-[minmax(0,1fr)_340px] [&>*]:min-w-0">
    <!-- ================= Main column ================= -->
    <div class="space-y-10">
      <!-- Welcome header -->
      <section class="flex flex-wrap items-center gap-5 animate-fade-up">
        <span class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-900 text-2xl font-bold text-white">
          <img v-if="auth.user?.avatar" :src="auth.user.avatar" alt="" class="h-full w-full object-cover">
          <span v-else>{{ firstName.charAt(0).toUpperCase() }}</span>
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-sm text-slate-500">{{ greeting }}</p>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl" :class="km ? '' : 'font-serif'">{{ km ? 'សូមស្វាគមន៍មកវិញ' : 'Welcome back' }}, {{ firstName }}</h1>
          <p class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
            <span class="inline-flex items-center gap-1.5"><FlameIcon class="h-4 w-4" :class="streak ? 'text-amber-500' : 'text-slate-400'" /> {{ streak }} {{ km ? 'ថ្ងៃជាប់គ្នា' : 'day streak' }}</span>
            <span class="inline-flex items-center gap-1.5"><BookCheckIcon class="h-4 w-4 text-slate-400" /> {{ student.completedLessons }}/{{ student.totalLessons }} {{ km ? 'មេរៀន' : 'lessons' }} · {{ overallProgress }}%</span>
            <router-link v-if="summary.overdueCount" to="/student/assignments" class="inline-flex items-center gap-1.5 font-semibold text-rose-600 hover:underline">
              <AlarmClockIcon class="h-4 w-4" /> {{ summary.overdueCount }} {{ km ? 'ហួសកំណត់' : 'overdue' }}
            </router-link>
          </p>
        </div>
        <router-link to="/student/progress" class="hidden items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 transition-colors hover:border-slate-400 sm:flex">
          <ProgressRing :value="overallProgress" :size="48" :stroke="5" color="#0568a0" label="Overall progress"><span class="text-xs font-black">{{ overallProgress }}%</span></ProgressRing>
          <span class="text-sm leading-tight"><b class="block text-slate-900">{{ progressWord }}</b><span class="text-slate-500">{{ km ? 'មើលវឌ្ឍនភាព' : 'View progress' }} →</span></span>
        </router-link>
      </section>

      <!-- Loading / error -->
      <div v-if="student.isLoading && !student.courses.length" class="grid gap-4 md:grid-cols-3">
        <div v-for="i in 3" :key="i" class="flex gap-3 rounded-lg border border-slate-200 bg-white p-3"><div class="skeleton h-16 w-24"></div><div class="flex-1 space-y-2"><div class="skeleton h-3 w-20"></div><div class="skeleton h-4 w-full"></div></div></div>
      </div>
      <div v-else-if="student.error" class="card flex flex-wrap items-center justify-between gap-3 border-rose-200 p-5" role="alert">
        <p class="text-rose-700">{{ student.error }}</p>
        <AppButton variant="secondary" size="sm" @click="student.load">{{ km ? 'ព្យាយាមម្តងទៀត' : 'Try again' }}</AppButton>
      </div>

      <template v-else>
        <!-- Let's start learning -->
        <section v-if="inProgress.length">
          <div class="mb-4 flex items-end justify-between gap-4">
            <h2 class="text-2xl font-bold tracking-tight text-slate-900" :class="km ? '' : 'font-serif'">{{ km ? 'តោះបន្តការសិក្សា' : "Let's start learning" }}</h2>
            <router-link to="/student/courses" class="shrink-0 text-sm font-bold text-brand-600 hover:text-brand-800">{{ km ? 'ការសិក្សារបស់ខ្ញុំ' : 'My learning' }}</router-link>
          </div>
          <div class="stagger grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <button v-for="course in inProgress" :key="course.id" type="button" @click="student.openCourse(course.id, router)"
              class="group flex overflow-hidden rounded-lg border border-slate-200 bg-white text-left shadow-[0_2px_4px_rgba(15,23,42,0.05)] transition-shadow hover:shadow-[0_6px_16px_rgba(15,23,42,0.12)]">
              <span class="relative w-28 shrink-0 overflow-hidden bg-slate-900 sm:w-32">
                <img :src="course.thumbnail_url || '/images/photo-1517694712202-14dd9538aa97.jpg'" alt="" class="h-full w-full object-cover transition group-hover:brightness-75" />
                <span class="absolute inset-0 m-auto flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/80 text-white"><PlayIcon class="ml-0.5 h-4 w-4 fill-current" /></span>
              </span>
              <span class="flex min-w-0 flex-1 flex-col p-3">
                <span class="truncate text-[11px] font-bold uppercase tracking-wide text-slate-500">{{ course.course_code || (km ? 'វគ្គសិក្សា' : 'Course') }}</span>
                <span class="mt-0.5 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-brand-700">{{ course.title }}</span>
                <span class="mt-auto pt-2">
                  <span class="block h-1 w-full overflow-hidden bg-slate-200"><span class="block h-full bg-brand-600" :style="{ width: `${course.progress}%` }"></span></span>
                  <span class="mt-1 block text-xs text-slate-500">{{ course.completed_count }}/{{ course.total_lessons }} {{ km ? 'មេរៀន' : 'lessons' }} · {{ Math.round(course.progress) }}%</span>
                </span>
              </span>
            </button>
          </div>
        </section>

        <!-- Stats strip -->
        <section class="grid grid-cols-2 divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white lg:grid-cols-4 lg:divide-x">
          <div v-for="stat in stats" :key="stat.label" class="flex items-center gap-4 p-5">
            <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" :class="stat.tint"><component :is="stat.icon" class="h-5 w-5" /></span>
            <span class="min-w-0">
              <span class="block text-2xl font-bold tabular-nums text-slate-900">{{ stat.value }}</span>
              <span class="block truncate text-xs text-slate-500">{{ stat.label }}</span>
            </span>
          </div>
        </section>

        <!-- To-do shortcuts -->
        <section class="stagger grid gap-4 sm:grid-cols-3">
          <router-link v-for="tile in tiles" :key="tile.to" :to="tile.to"
            class="group flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-slate-900">
            <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg" :class="tile.tint"><component :is="tile.icon" class="h-6 w-6" /></span>
            <span class="min-w-0 flex-1">
              <span class="block text-sm font-bold text-slate-900">{{ tile.value }} {{ tile.title }}</span>
              <span class="block text-xs text-slate-500 group-hover:text-brand-600">{{ tile.cta }} →</span>
            </span>
          </router-link>
        </section>

        <!-- Activity + homework donut -->
        <div class="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
          <section class="card p-6">
            <div class="mb-5 flex items-center justify-between gap-2">
              <h2 class="font-bold">{{ langStore.t('weeklyActivity') }}</h2>
              <span class="shrink-0 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">{{ weekTotal }} {{ km ? 'សកម្មភាព' : 'this week' }}</span>
            </div>
            <div v-if="!summary.data && summary.isLoading" class="skeleton h-36"></div>
            <WeekActivity v-else-if="summary.data" :week="summary.data.week_activity" :khmer="km" />
            <p v-else class="text-sm text-slate-500">{{ summary.error }}</p>
          </section>
          <section class="card p-6">
            <div class="mb-5 flex items-center justify-between gap-2">
              <h2 class="font-bold">{{ km ? 'ស្ថានភាពកិច្ចការ' : 'Homework status' }}</h2>
              <span v-if="hw?.average_grade != null" class="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">{{ km ? 'ពិន្ទុមធ្យម' : 'Avg grade' }} {{ hw.average_grade }}%</span>
            </div>
            <div v-if="!summary.data && summary.isLoading" class="skeleton h-36"></div>
            <DonutChart v-else-if="hw" :items="hwItems" :centerValue="hw.total" :centerLabel="km ? 'សរុប' : 'Total'" />
          </section>
        </div>

        <!-- Courses -->
        <section>
          <div class="mb-4 flex items-end justify-between gap-4">
            <h2 class="text-2xl font-bold tracking-tight text-slate-900" :class="km ? '' : 'font-serif'">{{ langStore.t('myCourses') }}</h2>
            <router-link to="/student/courses" class="group inline-flex items-center gap-1 text-sm font-semibold text-brand-600">{{ km ? 'មើលទាំងអស់' : 'View all' }} <ArrowRightIcon class="h-4 w-4 transition-transform group-hover:translate-x-1" /></router-link>
          </div>
          <CourseGrid v-if="student.courses.length" :courses="student.courses" showProgress @select="id => student.openCourse(id, router)" />
          <EmptyState v-else :title="km ? 'ចាប់ផ្តើមវគ្គសិក្សាដំបូង' : 'Start your first course'" :description="km ? 'វគ្គសិក្សា និងវឌ្ឍនភាពរបស់អ្នកនឹងបង្ហាញនៅទីនេះ' : 'Your enrolled courses and progress will appear here.'" :actionText="langStore.t('exploreCourses')" @action="router.push('/courses')" />
        </section>
      </template>
    </div>

    <!-- ================= Right rail ================= -->
    <aside class="grid content-start gap-6 md:grid-cols-2 2xl:sticky 2xl:top-0 2xl:grid-cols-1 2xl:self-start [&>*]:min-w-0">
      <section class="card p-5">
        <MiniCalendar :events="events" :selected="selectedDay" :khmer="km" @select="d => selectedDay = d" />
        <div class="mt-3 flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
          <span class="inline-flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-brand-600"></span> {{ km ? 'កិច្ចការ' : 'Homework' }}</span>
          <span class="inline-flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-amber-500"></span> {{ km ? 'តេស្ត' : 'Quiz' }}</span>
          <span class="inline-flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-rose-500"></span> {{ km ? 'ហួសកំណត់' : 'Overdue' }}</span>
        </div>
      </section>

      <section class="card p-5">
        <div class="mb-3 flex items-center justify-between gap-2">
          <h2 class="flex items-center gap-2 font-bold"><CalendarClockIcon class="h-5 w-5 text-brand-600" />
            {{ selectedDay ? new Date(selectedDay + 'T00:00').toLocaleDateString(km ? 'km-KH' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' }) : (km ? 'ការងារត្រូវធ្វើ' : 'Due soon') }}
          </h2>
          <button v-if="selectedDay" @click="selectedDay = null" class="text-xs font-semibold text-brand-600 hover:underline">{{ km ? 'ទាំងអស់' : 'Show all' }}</button>
        </div>
        <div v-if="eventsLoading" class="space-y-2"><div v-for="i in 3" :key="i" class="skeleton h-14"></div></div>
        <p v-else-if="!dayItems.length" class="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">🎉 {{ selectedDay ? (km ? 'គ្មានការងារនៅថ្ងៃនេះ' : 'Nothing due this day.') : (km ? 'គ្មានការងារត្រូវធ្វើទេ' : 'You are all caught up!') }}</p>
        <ul v-else class="stagger space-y-1.5">
          <li v-for="item in dayItems" :key="item.type + item.id">
            <router-link :to="item.type === 'quiz' ? `/student/quiz/${item.id}` : `/student/homework/${item.id}`"
              class="group flex items-center gap-3 rounded-xl border border-transparent p-2.5 transition-all hover:border-slate-200 hover:bg-slate-50 hover:shadow-sm">
              <span class="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl text-center leading-none transition-transform group-hover:scale-110"
                :class="item.overdue ? 'bg-rose-50 text-rose-600' : item.type === 'quiz' ? 'bg-amber-50 text-amber-600' : 'bg-brand-50 text-brand-600'">
                <span class="text-sm font-black">{{ new Date(item.due_at).getDate() }}</span>
                <span class="text-[9px] font-bold uppercase">{{ new Date(item.due_at).toLocaleDateString('en-US', { month: 'short' }) }}</span>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-semibold group-hover:text-brand-600">{{ item.title }}</span>
                <span class="block truncate text-xs" :class="item.overdue ? 'text-rose-600' : 'text-slate-500'">{{ item.type === 'quiz' ? (km ? 'តេស្ត' : 'Quiz') : (km ? 'កិច្ចការ' : 'Homework') }} · {{ item.overdue ? (km ? 'ហួសកំណត់' : 'Overdue') : item.done ? (km ? 'រួចរាល់' : 'Done ✓') : relativeDay(item.due_at) }}</span>
              </span>
            </router-link>
          </li>
        </ul>
      </section>

      <section class="card p-5 md:col-span-2 2xl:col-span-1">
        <h2 class="mb-4 flex items-center gap-2 font-bold"><AwardIcon class="h-5 w-5 text-brand-600" /> {{ km ? 'លទ្ធផលថ្មីៗ' : 'Recent results' }}</h2>
        <div v-if="!summary.data && summary.isLoading" class="space-y-3"><div v-for="i in 3" :key="i" class="skeleton h-12"></div></div>
        <p v-else-if="!recentResults.length" class="text-sm text-slate-500">{{ km ? 'មិនទាន់មានលទ្ធផល' : 'Your quiz scores and homework grades will show here.' }}</p>
        <ul v-else class="stagger space-y-3">
          <li v-for="(r, i) in recentResults" :key="i" class="flex items-center gap-3 rounded-xl p-1 transition-colors hover:bg-slate-50">
            <ProgressRing :value="r.percent" :size="44" :stroke="5" :color="r.percent >= 80 ? '#059669' : r.percent >= 60 ? '#d97706' : '#e11d48'">
              <span class="text-[11px] font-bold">{{ r.percent }}</span>
            </ProgressRing>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold">{{ r.title }}</p>
              <p class="truncate text-xs text-slate-500">{{ r.type === 'quiz' ? (km ? 'តេស្ត' : 'Quiz') : (km ? 'កិច្ចការ' : 'Homework') }} · {{ r.score }}/{{ r.max }} · {{ new Date(r.date).toLocaleDateString() }}</p>
            </div>
          </li>
        </ul>
      </section>
    </aside>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useLangStore } from '@/stores/lang'
import { useStudentStore } from '@/stores/student'
import { useSummaryStore } from '@/stores/summary'
import { getHomeworkList } from '@/services/homework'
import { getQuizzes } from '@/services/quizzes'
import { BookOpenIcon, TrophyIcon, ClockIcon, TargetIcon, ArrowRightIcon, PlayIcon, FlameIcon, AlarmClockIcon, CalendarClockIcon, AwardIcon, BookCheckIcon, ClipboardListIcon, BrainCircuitIcon, MedalIcon } from 'lucide-vue-next'
import WeekActivity from '@/components/dashboard/WeekActivity.vue'
import MiniCalendar from '@/components/dashboard/MiniCalendar.vue'
import DonutChart from '@/components/dashboard/DonutChart.vue'
import CourseGrid from '@/components/course/CourseGrid.vue'
import ProgressRing from '@/components/common/ProgressRing.vue'
import AppButton from '@/components/common/AppButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const router = useRouter()
const auth = useAuthStore()
const langStore = useLangStore()
const student = useStudentStore()
const summary = useSummaryStore()
const km = computed(() => langStore.isKhmer)

const firstName = computed(() => `${auth.user?.first_name_latin || ''}`.trim() || (auth.user?.name || 'Student').split('(')[0].trim().split(' ').pop())
const greeting = computed(() => {
  const h = new Date().getHours()
  if (km.value) return h < 12 ? 'អរុណសួស្តី ☀️' : h < 18 ? 'ទិវាសួស្តី 🌤️' : 'សាយណ្ហសួស្តី 🌙'
  return h < 12 ? 'Good morning ☀️' : h < 18 ? 'Good afternoon 🌤️' : 'Good evening 🌙'
})
const overallProgress = computed(() => student.totalLessons ? Math.round(student.completedLessons / student.totalLessons * 100) : 0)
const progressWord = computed(() => {
  const p = overallProgress.value
  if (km.value) return p >= 75 ? 'ល្អណាស់! 🎉' : p >= 40 ? 'វឌ្ឍនភាពល្អ!' : 'តោះបន្តទៀត!'
  return p >= 75 ? 'Excellent work! 🎉' : p >= 40 ? 'Progress is very good!' : 'Let’s keep going!'
})
const streak = computed(() => summary.data?.streak_days || 0)
const weekTotal = computed(() => (summary.data?.week_activity || []).reduce((sum, d) => sum + d.count, 0))
const quizAverage = computed(() => summary.data?.quizzes?.average_percent ?? null)
const quizSubtitle = computed(() => {
  const q = summary.data?.quizzes
  if (!q) return ''
  return km.value ? `បានធ្វើ ${q.completed}/${q.total} តេស្ត` : `${q.completed} of ${q.total} quizzes taken`
})
const hw = computed(() => summary.data?.homework || null)
const hwItems = computed(() => [
  { label: km.value ? 'ត្រូវធ្វើ' : 'To do', value: hw.value?.todo || 0, color: '#0568a0' },
  { label: km.value ? 'ហួសកំណត់' : 'Overdue', value: hw.value?.overdue || 0, color: '#e11d48' },
  { label: km.value ? 'បានដាក់' : 'Submitted', value: hw.value?.submitted || 0, color: '#f59e0b' },
  { label: km.value ? 'បានដាក់ពិន្ទុ' : 'Graded', value: hw.value?.graded || 0, color: '#059669' },
])
const tiles = computed(() => [
  { to: '/student/assignments', icon: ClipboardListIcon, tint: 'bg-orange-50 text-orange-600',
    value: (hw.value?.todo || 0) + (hw.value?.overdue || 0), title: km.value ? 'កិច្ចការត្រូវធ្វើ' : 'homework to do', cta: km.value ? 'បើកកិច្ចការ' : 'Open assignments' },
  { to: '/student/quizzes', icon: BrainCircuitIcon, tint: 'bg-brand-50 text-brand-600',
    value: Math.max(0, (summary.data?.quizzes?.total || 0) - (summary.data?.quizzes?.completed || 0)), title: km.value ? 'តេស្តមិនទាន់ធ្វើ' : 'quizzes to take', cta: km.value ? 'ធ្វើតេស្ត' : 'Start a quiz' },
  { to: '/student/certificates', icon: MedalIcon, tint: 'bg-violet-50 text-violet-600',
    value: student.completedCourses.length, title: km.value ? 'វិញ្ញាបនបត្រ' : 'certificates earned', cta: km.value ? 'មើលវិញ្ញាបនបត្រ' : 'View records' },
])
const stats = computed(() => [
  { label: langStore.t('myCourses'), value: student.courses.length, icon: BookOpenIcon, tint: 'bg-brand-50 text-brand-600' },
  { label: langStore.t('coursesCompleted'), value: student.completedCourses.length, icon: TrophyIcon, tint: 'bg-emerald-50 text-emerald-600' },
  { label: km.value ? 'ម៉ោងសិក្សា' : 'Hours learned', value: `${student.completedHours}h`, icon: ClockIcon, tint: 'bg-violet-50 text-violet-600' },
  { label: quizSubtitle.value || (km.value ? 'មធ្យមភាគតេស្ត' : 'Quiz average'), value: quizAverage.value != null ? `${quizAverage.value}%` : '—', icon: TargetIcon, tint: 'bg-amber-50 text-amber-600' },
])
const inProgress = computed(() => student.courses.filter(c => c.progress < 100 && c.next_lesson_id).slice(0, 3))

// Calendar: every homework + quiz with a due date (not only the next few).
const events = ref([]), eventsLoading = ref(true), selectedDay = ref(null)
const loadEvents = async () => {
  eventsLoading.value = true
  try {
    const [h, q] = await Promise.all([getHomeworkList(), getQuizzes()])
    const now = new Date()
    events.value = [
      ...(h.data.data || []).filter(x => x.due_at).map(x => ({ type: 'homework', id: x.id, title: x.title, due_at: x.due_at, done: ['submitted', 'late', 'graded'].includes(x.state), overdue: x.state === 'overdue' })),
      ...(q.data.data || []).filter(x => x.due_at).map(x => ({ type: 'quiz', id: x.id, title: x.title, due_at: x.due_at, done: x.attempts_count > 0, overdue: !x.attempts_count && new Date(x.due_at) < now })),
    ].sort((a, b) => new Date(a.due_at) - new Date(b.due_at))
  } catch { events.value = [] }
  finally { eventsLoading.value = false }
}
const dayItems = computed(() => selectedDay.value
  ? events.value.filter(e => new Date(e.due_at).toLocaleDateString('en-CA') === selectedDay.value)
  : events.value.filter(e => !e.done).slice(0, 6))

const recentResults = computed(() => {
  const seen = new Set()
  return (summary.data?.recent_results || []).filter(r => { const key = r.type + r.title; if (seen.has(key)) return false; seen.add(key); return true }).slice(0, 4)
})
const relativeDay = iso => {
  const days = Math.ceil((new Date(iso) - new Date()) / 86_400_000)
  if (days <= 0) return km.value ? 'ថ្ងៃនេះ' : 'Today'
  if (days === 1) return km.value ? 'ស្អែក' : 'Tomorrow'
  return km.value ? `${days} ថ្ងៃទៀត` : `In ${days} days`
}

onMounted(() => { student.load(); summary.load({ force: true }); loadEvents() })
</script>
