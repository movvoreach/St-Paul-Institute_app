<template>
  <div class="mx-auto max-w-[1400px] space-y-6 text-slate-800">
    <!-- ================= Welcome: the next lesson first, then the key numbers ================= -->
    <section class="portal-hero animate-fade-up overflow-hidden rounded-2xl text-white">
      <div class="grid items-center gap-6 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-10">
        <div class="min-w-0">
          <p class="text-sm text-sky-100">{{ greeting }}</p>
          <h1 class="mt-1 text-2xl font-bold leading-snug sm:text-3xl">{{ km ? 'សូមស្វាគមន៍មកវិញ' : 'Welcome back' }}, {{ firstName }}</h1>
          <p class="mt-2 max-w-md text-sm leading-relaxed text-sky-100">{{ heroText }}</p>
        </div>

        <div v-if="student.isLoading && !student.courses.length" class="h-40 animate-pulse rounded-xl bg-white/10"></div>
        <article v-else-if="current" class="next flex flex-col overflow-hidden rounded-xl sm:flex-row">
          <img :src="current.thumbnail_url || fallbackCourseImage" alt="" class="h-32 w-full object-cover sm:h-auto sm:w-44" @error="$event.target.src = fallbackCourseImage" />
          <div class="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
            <p class="truncate text-xs">{{ current.title }}</p>
            <h2 class="mt-1 line-clamp-2 text-base font-bold leading-snug">{{ current.next_lesson_title }}</h2>
            <div class="mt-3 flex items-center gap-3 text-xs">
              <span class="track h-1.5 flex-1 overflow-hidden rounded-full" role="progressbar" :aria-label="tr('Course progress', 'វឌ្ឍនភាពវគ្គសិក្សា')" :aria-valuenow="Math.round(current.progress)" aria-valuemin="0" aria-valuemax="100">
                <span class="fill block h-full rounded-full" :style="{ width: `${current.progress}%` }"></span>
              </span>
              <span class="shrink-0 tabular-nums">{{ current.completed_count }}/{{ current.total_lessons }} {{ km ? 'មេរៀន' : 'lessons' }}</span>
            </div>
            <button type="button" class="go mt-4 inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-lg px-5 text-sm font-bold" @click="student.openCourse(current.id, router)">
              <PlayIcon class="h-4 w-4 fill-current" aria-hidden="true" /> {{ started(current) ? tr('Continue lesson', 'បន្តមេរៀន') : tr('Start lesson', 'ចាប់ផ្តើមមេរៀន') }}
            </button>
          </div>
        </article>
      </div>

      <dl class="grid grid-cols-2 border-t border-white/15 sm:grid-cols-4">
        <router-link v-for="stat in stats" :key="stat.label" :to="stat.to" class="stat flex flex-col-reverse px-5 py-4 transition-colors hover:bg-white/10 sm:px-8">
          <dt class="text-xs text-sky-100">{{ stat.label }}</dt>
          <dd class="text-xl font-bold tabular-nums sm:text-2xl">{{ stat.value }}</dd>
        </router-link>
      </dl>
    </section>

    <div v-if="student.error" class="card flex flex-wrap items-center justify-between gap-3 border-rose-200 p-5" role="alert">
      <p class="text-rose-700">{{ student.error }}</p>
      <AppButton variant="secondary" size="sm" @click="student.load">{{ km ? 'ព្យាយាមម្តងទៀត' : 'Try again' }}</AppButton>
    </div>

    <!-- Phones: one column, with "due soon" right after the welcome panel. Wider: courses left, deadlines right. -->
    <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] [&>*]:min-w-0">
      <div class="contents lg:flex lg:flex-col lg:gap-6 [&>*]:min-w-0">
        <section v-if="!student.error" class="order-2">
          <div class="mb-3 flex items-end justify-between gap-4">
            <h2 class="text-lg font-bold text-slate-900">{{ langStore.t('myCourses') }}</h2>
            <router-link to="/student/courses" class="shrink-0 text-sm font-semibold text-brand-600 hover:underline">{{ km ? 'មើលទាំងអស់' : 'View all' }} →</router-link>
          </div>
          <div v-if="student.isLoading && !student.courses.length" class="grid gap-4 xl:grid-cols-2"><div v-for="i in 4" :key="i" class="skeleton h-32"></div></div>
          <div v-else-if="student.courses.length" class="grid gap-4 xl:grid-cols-2">
            <button v-for="course in courses" :key="course.id" type="button" class="card card-hover group flex min-h-32 overflow-hidden text-left" @click="student.openCourse(course.id, router)">
              <img :src="course.thumbnail_url || fallbackCourseImage" alt="" loading="lazy" class="w-28 shrink-0 self-stretch object-cover sm:w-36" @error="$event.target.src = fallbackCourseImage" />
              <span class="flex min-w-0 flex-1 flex-col p-4">
                <span class="line-clamp-2 text-[15px] font-bold leading-snug text-slate-900 group-hover:text-brand-700">{{ course.title }}</span>
                <span class="mt-1 truncate text-xs text-slate-500">{{ [course.course_code, course.teacher].filter(Boolean).join(' · ') }}</span>
                <span class="mt-auto flex items-center gap-3 pt-3 text-xs">
                  <span class="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><span class="block h-full rounded-full" :class="course.progress >= 100 ? 'bg-emerald-600' : 'bg-brand-600'" :style="{ width: `${course.progress}%` }"></span></span>
                  <span class="shrink-0 font-semibold" :class="course.progress >= 100 ? 'text-emerald-700' : 'text-slate-600'">{{ course.progress >= 100 ? tr('Completed', 'បានបញ្ចប់') : started(course) ? `${course.completed_count}/${course.total_lessons} ${tr('lessons', 'មេរៀន')}` : tr('Not started', 'មិនទាន់ចាប់ផ្តើម') }}</span>
                </span>
              </span>
            </button>
          </div>
          <EmptyState v-else :title="km ? 'ចាប់ផ្តើមវគ្គសិក្សាដំបូង' : 'Start your first course'" :description="km ? 'វគ្គសិក្សា និងវឌ្ឍនភាពរបស់អ្នកនឹងបង្ហាញនៅទីនេះ' : 'Your enrolled courses and progress will appear here.'" :actionText="langStore.t('exploreCourses')" @action="router.push('/courses')" />
        </section>

        <div class="order-3 grid gap-6 xl:grid-cols-2 [&>*]:min-w-0">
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
      </div>

      <aside class="contents lg:flex lg:flex-col lg:gap-6 [&>*]:min-w-0">
      <section class="card order-1 p-5">
        <div class="mb-3 flex items-center justify-between gap-2">
          <h2 class="flex items-center gap-2 font-bold"><CalendarClockIcon class="h-5 w-5 text-brand-600" />
            {{ selectedDay ? dateText(selectedDay + 'T00:00', { weekday: 'short', day: 'numeric', month: 'short' }) : (km ? 'ការងារត្រូវធ្វើ' : 'Due soon') }}
          </h2>
          <span v-if="!selectedDay && summary.overdueCount" class="shrink-0 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">{{ summary.overdueCount }} {{ km ? 'ហួសកំណត់' : 'overdue' }}</span>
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
                <span class="text-[9px] font-bold uppercase">{{ dateText(item.due_at, { month: 'short' }) }}</span>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-semibold group-hover:text-brand-600">{{ item.title }}</span>
                <span class="block truncate text-xs" :class="item.overdue ? 'text-rose-600' : 'text-slate-500'">{{ item.type === 'quiz' ? (km ? 'តេស្ត' : 'Quiz') : (km ? 'កិច្ចការ' : 'Homework') }} · {{ item.overdue ? (km ? 'ហួសកំណត់' : 'Overdue') : item.done ? (km ? 'រួចរាល់' : 'Done ✓') : relativeDay(item.due_at) }}</span>
              </span>
            </router-link>
          </li>
        </ul>
      </section>

      <section class="card order-4 p-5">
        <MiniCalendar :events="events" :selected="selectedDay" :khmer="km" @select="d => selectedDay = d" />
        <div class="mt-3 flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
          <span class="inline-flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-brand-600"></span> {{ km ? 'កិច្ចការ' : 'Homework' }}</span>
          <span class="inline-flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-amber-500"></span> {{ km ? 'តេស្ត' : 'Quiz' }}</span>
          <span class="inline-flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-rose-500"></span> {{ km ? 'ហួសកំណត់' : 'Overdue' }}</span>
        </div>
      </section>

      <section class="card order-5 p-5">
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
              <p class="truncate text-xs text-slate-500">{{ r.type === 'quiz' ? (km ? 'តេស្ត' : 'Quiz') : (km ? 'កិច្ចការ' : 'Homework') }} · {{ r.score }}/{{ r.max }} · {{ dateOnly(r.date) }}</p>
            </div>
          </li>
        </ul>
      </section>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { courseStatus, fallbackCourseImage, sortCourses } from '@/utils/courses'
import { tr, dateText, dateOnly } from '@/utils/tr'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useLangStore } from '@/stores/lang'
import { useStudentStore } from '@/stores/student'
import { useSummaryStore } from '@/stores/summary'
import { getHomeworkList } from '@/services/homework'
import { getQuizzes } from '@/services/quizzes'
import { PlayIcon, CalendarClockIcon, AwardIcon } from 'lucide-vue-next'
import WeekActivity from '@/components/dashboard/WeekActivity.vue'
import MiniCalendar from '@/components/dashboard/MiniCalendar.vue'
import DonutChart from '@/components/dashboard/DonutChart.vue'
import ProgressRing from '@/components/common/ProgressRing.vue'
import AppButton from '@/components/common/AppButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const router = useRouter()
const auth = useAuthStore()
const langStore = useLangStore()
const student = useStudentStore()
const summary = useSummaryStore()
const km = computed(() => langStore.isKhmer)

const firstName = computed(() => `${auth.user?.first_name_latin || ''}`.trim() || (auth.user?.name || tr('Student', 'និស្សិត')).split('(')[0].trim().split(' ').pop())
const greeting = computed(() => {
  const h = new Date().getHours()
  if (km.value) return h < 12 ? 'អរុណសួស្តី ☀️' : h < 18 ? 'ទិវាសួស្តី 🌤️' : 'សាយណ្ហសួស្តី 🌙'
  return h < 12 ? 'Good morning ☀️' : h < 18 ? 'Good afternoon 🌤️' : 'Good evening 🌙'
})
const streak = computed(() => summary.data?.streak_days || 0)
const weekTotal = computed(() => (summary.data?.week_activity || []).reduce((sum, d) => sum + d.count, 0))
const quizAverage = computed(() => summary.data?.quizzes?.average_percent ?? null)
const hw = computed(() => summary.data?.homework || null)
const hwItems = computed(() => [
  { label: km.value ? 'ត្រូវធ្វើ' : 'To do', value: hw.value?.todo || 0, color: '#0568a0' },
  { label: km.value ? 'ហួសកំណត់' : 'Overdue', value: hw.value?.overdue || 0, color: '#e11d48' },
  { label: km.value ? 'បានដាក់' : 'Submitted', value: hw.value?.submitted || 0, color: '#f59e0b' },
  { label: km.value ? 'បានដាក់ពិន្ទុ' : 'Graded', value: hw.value?.graded || 0, color: '#059669' },
])
const stats = computed(() => [
  { label: km.value ? 'មេរៀនបានបញ្ចប់' : 'Lessons completed', value: `${student.completedLessons}/${student.totalLessons}`, to: '/student/progress' },
  { label: km.value ? 'វគ្គបានបញ្ចប់' : 'Courses completed', value: `${student.completedCourses.length}/${student.courses.length}`, to: '/student/certificates' },
  { label: km.value ? 'មធ្យមភាគតេស្ត' : 'Quiz average', value: quizAverage.value != null ? `${quizAverage.value}%` : '—', to: '/student/quizzes' },
  { label: km.value ? 'រៀនជាប់គ្នា' : 'Study streak', value: km.value ? `${streak.value} ថ្ងៃ` : `${streak.value} ${streak.value === 1 ? 'day' : 'days'}`, to: '/student/progress' },
])

// Most recently studied course first, so "continue" opens what the student was really doing.
const started = course => courseStatus(course) !== 'new'
const sorted = computed(() => sortCourses(student.courses))
const courses = computed(() => sorted.value.slice(0, 6))
const current = computed(() => sorted.value.find(c => c.progress < 100 && c.next_lesson_id && c.next_lesson_title) || null)
const heroText = computed(() => {
  if (student.isLoading && !student.courses.length) return ''
  if (!student.courses.length) return tr('Your enrolled courses will appear here.', 'វគ្គដែលអ្នកបានចុះឈ្មោះនឹងបង្ហាញនៅទីនេះ។')
  if (!current.value) return tr('No new lessons are waiting for you right now.', 'ឥឡូវនេះមិនមានមេរៀនថ្មីដែលត្រូវរៀនទេ។')
  return started(current.value)
    ? tr('Pick up where you left off. Your next lesson is ready.', 'បន្តពីកន្លែងដែលអ្នកបានឈប់។ មេរៀនបន្ទាប់រួចរាល់ហើយ។')
    : tr('Your first lesson is ready. Start whenever you like.', 'មេរៀនដំបូងរបស់អ្នករួចរាល់ហើយ។ ចាប់ផ្តើមពេលណាក៏បាន។')
})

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
/* Same drawing-board pattern as the sign-in page. The gold is used once: for the next step. */
.next { background: #fff; color: #10233a; }
.next p, .next span { color: #526274; }
.next .track { background: #e3e9ef; }
.next .fill { background: #0568a0; }
.go { background: #f6b93b; color: #10233a; transition: background-color .15s; }
.go:hover { background: #ffca57; }
.go:focus-visible { outline: 3px solid #0568a0; outline-offset: 2px; }
.stat:focus-visible { outline: 2px solid #fff; outline-offset: -4px; }
.stat + .stat { border-left: 1px solid rgb(255 255 255 / .15); }
@media (max-width: 639.98px) {
  .stat:nth-child(3) { border-left: 0; }
  .stat:nth-child(n+3) { border-top: 1px solid rgb(255 255 255 / .15); }
}
</style>
