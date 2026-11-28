<template>
  <div class="grid gap-6 text-slate-800 2xl:grid-cols-[minmax(0,1fr)_340px] [&>*]:min-w-0">
    <!-- ================= Main column ================= -->
    <div class="space-y-6">
      <!-- Welcome banner with illustration -->
      <section class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-6 text-white shadow-[0_20px_45px_-20px_rgba(5,104,160,0.8)] sm:p-8 animate-fade-up">
        <span class="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-sky-400/25 blur-3xl"></span>
        <span class="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-indigo-400/20 blur-3xl"></span>
        <div class="relative flex items-center gap-6">
          <div class="min-w-0 flex-1">
            <p class="text-sm text-sky-100">{{ greeting }}</p>
            <h1 class="mt-1 text-2xl font-bold sm:text-3xl">{{ km ? 'សូមស្វាគមន៍មកវិញ' : 'Welcome back' }}, <span class="text-sky-200">{{ firstName }}</span>! 👋</h1>
            <p class="mt-2 max-w-lg text-sm leading-6 text-sky-100">
              <template v-if="km">អ្នកបានបញ្ចប់ <b class="text-white">{{ overallProgress }}%</b> នៃមេរៀនរបស់អ្នក។ {{ progressWord }}</template>
              <template v-else>You have completed <b class="text-white">{{ overallProgress }}%</b> of your lessons. {{ progressWord }}</template>
            </p>
            <div class="mt-5 flex flex-wrap gap-2">
              <span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur transition-colors hover:bg-white/25">
                <FlameIcon class="h-4 w-4" :class="streak ? 'text-amber-300' : 'text-sky-200'" /> {{ streak }} {{ km ? 'ថ្ងៃជាប់គ្នា' : 'day streak' }}
              </span>
              <router-link v-if="summary.overdueCount" to="/student/assignments" class="inline-flex items-center gap-1.5 rounded-full bg-rose-500/30 px-3 py-1.5 text-xs font-semibold backdrop-blur transition-colors hover:bg-rose-500/50">
                <AlarmClockIcon class="h-4 w-4" /> {{ summary.overdueCount }} {{ km ? 'ហួសកំណត់' : 'overdue' }}
              </router-link>
              <span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                <BookCheckIcon class="h-4 w-4" /> {{ student.completedLessons }}/{{ student.totalLessons }} {{ km ? 'មេរៀន' : 'lessons' }}
              </span>
            </div>
          </div>
          <!-- Illustration: student with laptop -->
          <svg class="hidden h-40 w-48 shrink-0 md:block" viewBox="0 0 200 170" aria-hidden="true">
            <ellipse cx="100" cy="158" rx="80" ry="9" fill="rgba(0,0,0,0.18)" />
            <rect x="30" y="96" width="140" height="10" rx="5" fill="#bae6fd" />
            <rect x="52" y="44" width="96" height="56" rx="8" fill="#e0f2fe" />
            <rect x="58" y="50" width="84" height="44" rx="4" fill="#0c4a6e" />
            <rect x="66" y="58" width="40" height="5" rx="2.5" fill="#38bdf8" class="illu-line" />
            <rect x="66" y="68" width="60" height="5" rx="2.5" fill="#7dd3fc" class="illu-line" style="animation-delay:.3s" />
            <rect x="66" y="78" width="30" height="5" rx="2.5" fill="#fbbf24" class="illu-line" style="animation-delay:.6s" />
            <circle cx="100" cy="122" r="16" fill="#fde68a" />
            <path d="M84 158c0-14 7-22 16-22s16 8 16 22z" fill="#f97316" />
            <path d="M82 112l18-9 18 9-18 9z" fill="#1e293b" /><rect x="116" y="112" width="2" height="12" fill="#1e293b" />
            <g class="illu-float"><circle cx="168" cy="36" r="14" fill="#fbbf24" /><path d="M162 36l4 4 8-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" /></g>
            <g class="illu-float" style="animation-delay:1s"><rect x="18" y="40" width="26" height="32" rx="4" fill="#a5b4fc" /><rect x="23" y="47" width="16" height="3" rx="1.5" fill="#fff" /><rect x="23" y="54" width="12" height="3" rx="1.5" fill="#fff" /></g>
          </svg>
          <div class="hidden shrink-0 items-center gap-3 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-sm lg:flex">
            <ProgressRing :value="overallProgress" :size="84" color="#ffffff" track="rgba(255,255,255,0.2)" label="Overall progress">
              <span class="text-lg font-black">{{ overallProgress }}%</span>
            </ProgressRing>
          </div>
        </div>
      </section>

      <!-- Loading / error -->
      <div v-if="student.isLoading && !student.courses.length" class="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div v-for="i in 4" :key="i" class="card space-y-3 p-5"><div class="skeleton h-3 w-24"></div><div class="skeleton h-8 w-16"></div><div class="skeleton h-3 w-32"></div></div>
      </div>
      <div v-else-if="student.error" class="card flex flex-wrap items-center justify-between gap-3 border-rose-200 p-5" role="alert">
        <p class="text-rose-700">{{ student.error }}</p>
        <AppButton variant="secondary" size="sm" @click="student.load">{{ km ? 'ព្យាយាមម្តងទៀត' : 'Try again' }}</AppButton>
      </div>

      <template v-else>
        <!-- Stats -->
        <div class="stagger grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard :title="langStore.t('myCourses')" :value="student.courses.length" :subtitle="km ? 'វគ្គបានចុះឈ្មោះ' : 'Enrolled courses'" :icon="BookOpenIcon" color="blue" />
          <StatCard :title="langStore.t('coursesCompleted')" :value="student.completedCourses.length" :subtitle="km ? 'បញ្ចប់មេរៀនទាំងអស់' : 'All lessons done'" :icon="TrophyIcon" color="emerald" />
          <StatCard :title="km ? 'ម៉ោងសិក្សា' : 'Hours learned'" :value="student.completedHours" suffix="h" :subtitle="km ? 'ពីមេរៀនដែលបានបញ្ចប់' : 'From completed lessons'" :icon="ClockIcon" color="violet" />
          <StatCard :title="km ? 'មធ្យមភាគតេស្ត' : 'Quiz average'" :value="quizAverage ?? '—'" :suffix="quizAverage != null ? '%' : ''" :subtitle="quizSubtitle" :icon="TargetIcon" color="amber" />
        </div>

        <!-- Continue learning -->
        <section v-if="nextCourse" class="card card-hover group relative overflow-hidden" tabindex="0" role="link"
          @click="student.openCourse(nextCourse.id, router)" @keyup.enter="student.openCourse(nextCourse.id, router)">
          <div class="flex h-full flex-col sm:flex-row">
            <div class="relative h-44 shrink-0 overflow-hidden sm:h-auto sm:min-h-48 sm:w-64">
              <img :src="nextCourse.thumbnail_url" :alt="nextCourse.title" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent"></div>
              <span class="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-brand-600 shadow-xl transition-all duration-300 group-hover:scale-110 group-hover:bg-white">
                <PlayIcon class="ml-0.5 h-6 w-6 fill-current" />
              </span>
            </div>
            <div class="flex min-w-0 flex-1 flex-col justify-center p-6">
              <p class="text-xs font-bold uppercase tracking-widest text-brand-600">{{ langStore.t('continueLearning') }}</p>
              <h2 class="mt-2 line-clamp-2 text-xl font-bold transition-colors group-hover:text-brand-600">{{ nextCourse.title }}</h2>
              <p class="mt-1 text-sm text-slate-500">{{ nextCourse.completed_count }} {{ km ? 'ក្នុងចំណោម' : 'of' }} {{ nextCourse.total_lessons }} {{ km ? 'មេរៀនបានបញ្ចប់' : 'lessons completed' }}</p>
              <ProgressBar :value="nextCourse.progress" showValue class="my-4" />
              <span class="inline-flex items-center gap-2 text-sm font-semibold text-brand-600">
                {{ km ? 'បន្តមេរៀនបន្ទាប់' : 'Resume next lesson' }} <ArrowRightIcon class="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </span>
            </div>
          </div>
        </section>

        <!-- Colourful quick tiles -->
        <div class="stagger grid gap-4 sm:grid-cols-3">
          <router-link v-for="tile in tiles" :key="tile.to" :to="tile.to"
            class="group relative overflow-hidden rounded-2xl p-5 text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-offset-2"
            :class="tile.bg">
            <span class="pointer-events-none absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/15 transition-transform duration-500 group-hover:scale-150"></span>
            <span class="pointer-events-none absolute -right-2 top-3 h-12 w-12 rounded-full bg-white/10 transition-transform duration-500 group-hover:-translate-x-3"></span>
            <component :is="tile.icon" class="relative h-8 w-8 opacity-90 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
            <p class="relative mt-4 text-3xl font-black tabular-nums">{{ tile.value }}</p>
            <p class="relative text-sm font-semibold">{{ tile.title }}</p>
            <p class="relative mt-3 inline-flex items-center gap-1 text-xs font-semibold text-white/85">{{ tile.cta }} <ArrowRightIcon class="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></p>
          </router-link>
        </div>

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
          <div class="mb-3 flex items-center justify-between gap-4">
            <h2 class="text-xl font-bold">{{ langStore.t('myCourses') }}</h2>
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
import StatCard from '@/components/dashboard/StatCard.vue'
import WeekActivity from '@/components/dashboard/WeekActivity.vue'
import MiniCalendar from '@/components/dashboard/MiniCalendar.vue'
import DonutChart from '@/components/dashboard/DonutChart.vue'
import CourseGrid from '@/components/course/CourseGrid.vue'
import ProgressBar from '@/components/common/ProgressBar.vue'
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
const nextCourse = computed(() => student.courses.find(course => course.progress < 100 && course.next_lesson_id))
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
  { to: '/student/assignments', icon: ClipboardListIcon, bg: 'bg-gradient-to-br from-orange-400 to-rose-500 shadow-orange-500/30',
    value: (hw.value?.todo || 0) + (hw.value?.overdue || 0), title: km.value ? 'កិច្ចការត្រូវធ្វើ' : 'Homework to do', cta: km.value ? 'បើកកិច្ចការ' : 'Open assignments' },
  { to: '/student/quizzes', icon: BrainCircuitIcon, bg: 'bg-gradient-to-br from-sky-500 to-brand-700 shadow-sky-500/30',
    value: Math.max(0, (summary.data?.quizzes?.total || 0) - (summary.data?.quizzes?.completed || 0)), title: km.value ? 'តេស្តមិនទាន់ធ្វើ' : 'Quizzes to take', cta: km.value ? 'ធ្វើតេស្ត' : 'Start a quiz' },
  { to: '/student/certificates', icon: MedalIcon, bg: 'bg-gradient-to-br from-violet-500 to-indigo-600 shadow-violet-500/30',
    value: student.completedCourses.length, title: km.value ? 'វិញ្ញាបនបត្រ' : 'Certificates earned', cta: km.value ? 'មើលវិញ្ញាបនបត្រ' : 'View records' },
])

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

<style scoped>
.illu-float { animation: float 3.2s ease-in-out infinite; }
.illu-line { animation: grow 2.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: left; }
@keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
@keyframes grow { from { transform: scaleX(0.4); } to { transform: scaleX(1); } }
</style>
