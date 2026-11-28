<template>
  <div class="space-y-6 text-slate-800">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="text-xs font-bold uppercase tracking-widest text-brand-600">{{ km ? 'វឌ្ឍនភាពសិក្សា' : 'Learning analytics' }}</p>
        <h1 class="mt-1 text-2xl font-black tracking-tight sm:text-3xl">{{ km ? 'វឌ្ឍនភាពរបស់ខ្ញុំ' : 'My progress' }}</h1>
      </div>
      <AppButton variant="secondary" size="sm" :icon="RefreshCwIcon" :loading="student.isLoading || summary.isLoading" @click="reload">{{ km ? 'ផ្ទុកឡើងវិញ' : 'Refresh' }}</AppButton>
    </div>

    <p v-if="student.error" role="alert" class="card p-5 text-rose-700">{{ student.error }}</p>

    <!-- Bento grid -->
    <div class="stagger grid auto-rows-[minmax(150px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 [&>*]:min-w-0">
      <!-- Big: overall -->
      <section class="card card-hover relative overflow-hidden p-6 sm:col-span-2 sm:row-span-2">
        <span class="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-100/60 blur-3xl"></span>
        <h2 class="relative text-sm font-bold uppercase tracking-wider text-slate-500">{{ km ? 'វឌ្ឍនភាពសរុប' : 'Overall progress' }}</h2>
        <div class="relative mt-6 flex flex-wrap items-center gap-8">
          <ProgressRing :value="overall" :size="170" :stroke="16">
            <span class="text-4xl font-black text-slate-900">{{ overall }}%</span>
            <span class="text-xs text-slate-500">{{ km ? 'បានបញ្ចប់' : 'complete' }}</span>
          </ProgressRing>
          <ul class="min-w-[180px] flex-1 space-y-4">
            <li v-for="m in metrics" :key="m.label" class="flex items-center gap-3">
              <span class="flex h-10 w-10 items-center justify-center rounded-xl" :class="m.tone"><component :is="m.icon" class="h-5 w-5" /></span>
              <span><span class="block text-xl font-black tabular-nums text-slate-900">{{ m.value }}</span><span class="text-xs text-slate-500">{{ m.label }}</span></span>
            </li>
          </ul>
        </div>
      </section>

      <!-- Streak -->
      <section class="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 p-6 text-white shadow-lg transition-transform duration-300 hover:-translate-y-1">
        <span class="pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 rounded-full bg-white/15 transition-transform duration-500 group-hover:scale-125"></span>
        <FlameIcon class="h-8 w-8 transition-transform group-hover:scale-110 group-hover:-rotate-12" />
        <p class="mt-3 text-4xl font-black tabular-nums">{{ summary.data?.streak_days ?? '—' }}</p>
        <p class="text-sm font-semibold">{{ km ? 'ថ្ងៃសិក្សាជាប់គ្នា' : 'day learning streak' }}</p>
        <p class="mt-1 text-xs text-white/80">{{ (summary.data?.streak_days || 0) > 0 ? (km ? 'ធ្វើបានល្អ! បន្តទៀត' : 'Keep it going tomorrow!') : (km ? 'រៀនថ្ងៃនេះដើម្បីចាប់ផ្តើម' : 'Learn today to start one.') }}</p>
      </section>

      <!-- Quiz average -->
      <section class="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-sky-500 to-brand-700 p-6 text-white shadow-lg transition-transform duration-300 hover:-translate-y-1">
        <span class="pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 rounded-full bg-white/15 transition-transform duration-500 group-hover:scale-125"></span>
        <TargetIcon class="h-8 w-8 transition-transform group-hover:scale-110 group-hover:rotate-12" />
        <p class="mt-3 text-4xl font-black tabular-nums">{{ summary.data?.quizzes?.average_percent ?? '—' }}<span v-if="summary.data?.quizzes?.average_percent != null" class="text-xl">%</span></p>
        <p class="text-sm font-semibold">{{ km ? 'មធ្យមភាគតេស្ត' : 'quiz average' }}</p>
        <p class="mt-1 text-xs text-white/80">{{ summary.data?.quizzes?.completed || 0 }} / {{ summary.data?.quizzes?.total || 0 }} {{ km ? 'តេស្តបានធ្វើ' : 'quizzes taken' }}</p>
      </section>

      <!-- Homework donut -->
      <section class="card card-hover p-6 sm:col-span-2">
        <h2 class="mb-4 font-bold">{{ km ? 'កិច្ចការ' : 'Homework' }}</h2>
        <div v-if="!summary.data" class="skeleton h-32"></div>
        <DonutChart v-else :items="hwItems" :size="120" :stroke="14" :centerValue="summary.data.homework.total" :centerLabel="km ? 'សរុប' : 'total'" />
      </section>

      <!-- Weekly -->
      <section class="card card-hover p-6 sm:col-span-2">
        <h2 class="mb-4 font-bold">{{ km ? 'សកម្មភាពប្រចាំសប្តាហ៍' : 'This week' }}</h2>
        <div v-if="!summary.data" class="skeleton h-36"></div>
        <WeekActivity v-else :week="summary.data.week_activity" :khmer="km" />
      </section>

      <!-- Best course -->
      <section v-if="topCourse" class="card card-hover group relative overflow-hidden p-0 sm:col-span-2">
        <img :src="topCourse.thumbnail_url" alt="" class="absolute inset-0 h-full w-full object-cover opacity-25 transition-transform duration-700 group-hover:scale-110" />
        <div class="relative flex h-full flex-col justify-end bg-gradient-to-t from-white via-white/80 to-transparent p-6">
          <p class="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600"><TrophyIcon class="h-4 w-4" /> {{ km ? 'វគ្គល្អបំផុត' : 'Furthest along' }}</p>
          <p class="mt-1 line-clamp-2 text-lg font-bold">{{ topCourse.title }}</p>
          <ProgressBar :value="topCourse.progress" showValue class="mt-3" :variant="topCourse.progress >= 100 ? 'emerald' : 'cyan'" />
        </div>
      </section>
    </div>

    <!-- Course breakdown -->
    <section class="card overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
        <h2 class="flex items-center gap-2 font-bold"><TrendingUpIcon class="h-5 w-5 text-brand-600" /> {{ km ? 'តាមវគ្គសិក្សា' : 'By course' }}</h2>
        <div class="flex gap-1.5">
          <button v-for="opt in sorts" :key="opt.key" @click="sortBy = opt.key" class="chip !py-1" :class="{ 'chip-active': sortBy === opt.key }">{{ opt.label }}</button>
        </div>
      </div>
      <div v-if="student.isLoading && !student.courses.length" class="space-y-3 p-5"><div v-for="i in 4" :key="i" class="skeleton h-16"></div></div>
      <p v-else-if="!student.courses.length" class="p-6 text-sm text-slate-500">{{ km ? 'ចុះឈ្មោះវគ្គសិក្សា ដើម្បីតាមដានវឌ្ឍនភាព' : 'Enroll in a course to start tracking your progress.' }}</p>
      <ul v-else class="divide-y divide-slate-100">
        <li v-for="c in sortedCourses" :key="c.id">
          <button @click="student.openCourse(c.id, router)" class="group flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-slate-50 sm:px-5">
            <img :src="c.thumbnail_url" :alt="c.title" class="h-14 w-20 shrink-0 rounded-lg object-cover transition-transform duration-300 group-hover:scale-105" />
            <span class="min-w-0 flex-1">
              <span class="block truncate font-semibold group-hover:text-brand-600">{{ c.title }}</span>
              <span class="mt-0.5 block text-xs text-slate-500">{{ c.completed_count }}/{{ c.total_lessons }} {{ km ? 'មេរៀន' : 'lessons' }} · {{ Math.round((c.completed_minutes || 0) / 6) / 10 }} h</span>
              <ProgressBar :value="c.progress" height="sm" class="mt-2 max-w-md" :variant="c.progress >= 100 ? 'emerald' : 'cyan'" />
            </span>
            <span class="shrink-0 rounded-lg px-2.5 py-1 text-sm font-black tabular-nums" :class="c.progress >= 100 ? 'bg-emerald-50 text-emerald-700' : 'bg-brand-50 text-brand-700'">{{ c.progress }}%</span>
            <ChevronRightIcon class="h-5 w-5 shrink-0 text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-brand-600" />
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStudentStore } from '@/stores/student'
import { useSummaryStore } from '@/stores/summary'
import { useLangStore } from '@/stores/lang'
import { BookOpenIcon, CheckCircle2Icon, ClockIcon, TrophyIcon, TrendingUpIcon, FlameIcon, TargetIcon, RefreshCwIcon, ChevronRightIcon } from 'lucide-vue-next'
import AppButton from '@/components/common/AppButton.vue'
import ProgressBar from '@/components/common/ProgressBar.vue'
import ProgressRing from '@/components/common/ProgressRing.vue'
import DonutChart from '@/components/dashboard/DonutChart.vue'
import WeekActivity from '@/components/dashboard/WeekActivity.vue'

const router = useRouter()
const student = useStudentStore()
const summary = useSummaryStore()
const km = computed(() => useLangStore().isKhmer)

const overall = computed(() => student.totalLessons ? Math.round(student.completedLessons / student.totalLessons * 100) : 0)
const metrics = computed(() => [
  { label: km.value ? 'វគ្គកំពុងរៀន' : 'Courses enrolled', value: student.courses.length, icon: BookOpenIcon, tone: 'bg-blue-50 text-blue-600' },
  { label: km.value ? 'មេរៀនបានបញ្ចប់' : 'Lessons completed', value: student.completedLessons, icon: CheckCircle2Icon, tone: 'bg-emerald-50 text-emerald-600' },
  { label: km.value ? 'ម៉ោងសិក្សា' : 'Hours learned', value: student.completedHours, icon: ClockIcon, tone: 'bg-violet-50 text-violet-600' },
  { label: km.value ? 'វគ្គបានបញ្ចប់' : 'Courses completed', value: student.completedCourses.length, icon: TrophyIcon, tone: 'bg-amber-50 text-amber-600' },
])
const hwItems = computed(() => {
  const h = summary.data?.homework || {}
  return [
    { label: km.value ? 'ត្រូវធ្វើ' : 'To do', value: h.todo || 0, color: '#0568a0' },
    { label: km.value ? 'ហួសកំណត់' : 'Overdue', value: h.overdue || 0, color: '#e11d48' },
    { label: km.value ? 'បានដាក់' : 'Submitted', value: h.submitted || 0, color: '#f59e0b' },
    { label: km.value ? 'បានដាក់ពិន្ទុ' : 'Graded', value: h.graded || 0, color: '#059669' },
  ]
})
const topCourse = computed(() => [...student.courses].filter(c => c.progress < 100).sort((a, b) => b.progress - a.progress)[0] || student.courses[0])

const sortBy = ref('progress')
const sorts = computed(() => [
  { key: 'progress', label: km.value ? 'វឌ្ឍនភាព' : 'Progress' },
  { key: 'name', label: km.value ? 'ឈ្មោះ' : 'Name' },
  { key: 'time', label: km.value ? 'ម៉ោង' : 'Time' },
])
const sortedCourses = computed(() => [...student.courses].sort({
  progress: (a, b) => b.progress - a.progress,
  name: (a, b) => (a.title || '').localeCompare(b.title || ''),
  time: (a, b) => (b.completed_minutes || 0) - (a.completed_minutes || 0),
}[sortBy.value]))

const reload = () => { student.load(); summary.load({ force: true }) }
onMounted(reload)
</script>
