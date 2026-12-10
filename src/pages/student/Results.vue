<template>
  <div class="space-y-6 text-slate-800">
    <div>
      <h1 class="text-3xl font-bold">{{ t('My results', 'លទ្ធផលសិក្សា') }}</h1>
      <p class="mt-2 text-sm text-slate-500">{{ t('Your grades by semester, with GPA and credits — the same rules as your official transcript.', 'ពិន្ទុតាមឆមាស ជាមួយ GPA និងក្រេឌីត — តាមវិធានដូចប្រតិបត្តិពិន្ទុផ្លូវការ។') }}</p>
    </div>

    <div v-if="loading" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><div v-for="i in 4" :key="i" class="skeleton h-28 rounded-2xl"></div></div>
    <p v-else-if="error" role="alert" class="text-rose-700">{{ error }} <button class="underline" @click="load">{{ t('Try again', 'ព្យាយាមម្ដងទៀត') }}</button></p>
    <EmptyState v-else-if="!record" :title="t('No student record yet', 'មិនទាន់មានកំណត់ត្រានិស្សិត')"
      :description="t('Your account is not linked to a student record. Please contact the registrar.', 'គណនីរបស់អ្នកមិនទាន់ភ្ជាប់នឹងកំណត់ត្រានិស្សិតទេ។ សូមទាក់ទងការិយាល័យសិក្សា។')" />

    <template v-else>
      <!-- Profile strip -->
      <section class="card flex flex-wrap items-center gap-x-8 gap-y-3 p-5 text-sm">
        <div><p class="text-xs text-slate-400">{{ t('Student ID', 'អត្តលេខ') }}</p><p class="font-mono font-semibold">{{ record.student.code }}</p></div>
        <div><p class="text-xs text-slate-400">{{ t('Program', 'ជំនាញ') }}</p><p class="font-semibold">{{ record.student.program || '—' }}</p></div>
        <div><p class="text-xs text-slate-400">{{ t('Year level', 'ឆ្នាំទី') }}</p><p class="font-semibold">{{ record.student.year_level ? t('Year ', 'ឆ្នាំទី ') + record.student.year_level : '—' }}</p></div>
        <div><p class="text-xs text-slate-400">{{ t('Admission year', 'ឆ្នាំចូលរៀន') }}</p><p class="font-semibold">{{ record.student.admission_year || '—' }}</p></div>
      </section>

      <!-- Summary -->
      <div class="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="card relative overflow-hidden bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white">
          <p class="text-sm/6 opacity-80">CGPA</p>
          <p class="mt-1 text-4xl font-bold tabular-nums">{{ fmt(s.cgpa) }}</p>
          <p class="mt-1 text-xs opacity-75">{{ t('out of', 'ពី') }} {{ maxPoints.toFixed(2) }}</p>
          <GraduationCapIcon class="absolute -right-3 -bottom-3 h-20 w-20 opacity-15" />
        </div>
        <div class="card p-5"><p class="text-sm text-slate-500">{{ t('Credits earned', 'ក្រេឌីតទទួលបាន') }}</p><p class="mt-1 text-3xl font-bold tabular-nums">{{ s.credits_earned ?? 0 }}<span class="text-base font-semibold text-slate-400"> / {{ s.credits_attempted ?? 0 }}</span></p></div>
        <div class="card p-5"><p class="text-sm text-slate-500">{{ t('Courses passed', 'វគ្គជាប់') }}</p><p class="mt-1 text-3xl font-bold tabular-nums text-emerald-600">{{ s.passed }}<span class="text-base font-semibold text-slate-400"> / {{ s.graded }}</span></p></div>
        <div class="card p-5"><p class="text-sm text-slate-500">{{ t('In progress', 'កំពុងសិក្សា') }}</p><p class="mt-1 text-3xl font-bold tabular-nums text-brand-600">{{ s.in_progress }}</p></div>
      </div>

      <EmptyState v-if="!record.terms.length" :title="t('No courses yet', 'មិនទាន់មានវគ្គសិក្សា')" :description="t('Your results will appear here once you are enrolled.', 'លទ្ធផលនឹងបង្ហាញនៅទីនេះ បន្ទាប់ពីអ្នកចុះឈ្មោះ។')" />

      <!-- One card per semester -->
      <section v-for="(term, i) in record.terms" :key="i" class="card overflow-hidden">
        <header class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h2 class="text-lg font-bold">{{ term.year || t('Year not recorded', 'មិនទាន់កំណត់ឆ្នាំ') }} <span class="text-slate-400">·</span> {{ term.semester || t('Semester not recorded', 'មិនទាន់កំណត់ឆមាស') }}</h2>
          <div class="flex gap-2 text-xs font-semibold">
            <span class="rounded-full bg-brand-50 px-3 py-1 text-brand-700">GPA {{ fmt(term.gpa) }}</span>
            <span class="rounded-full bg-slate-100 px-3 py-1 text-slate-600">CGPA {{ fmt(term.cgpa) }}</span>
          </div>
        </header>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th class="px-5 py-3">{{ t('Course', 'វគ្គសិក្សា') }}</th>
                <th class="px-3 py-3 text-right">{{ t('Credits', 'ក្រេឌីត') }}</th>
                <th class="px-3 py-3 text-right">{{ t('Score', 'ពិន្ទុ') }}</th>
                <th class="px-3 py-3 text-center">{{ t('Grade', 'និទ្ទេស') }}</th>
                <th class="px-3 py-3 text-right">{{ t('Points', 'ពិន្ទុ GP') }}</th>
                <th class="px-5 py-3">{{ t('Status', 'ស្ថានភាព') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in term.courses" :key="c.course_id" class="border-t border-slate-100">
                <td class="px-5 py-3"><p class="font-mono text-xs text-brand-600">{{ c.code }}</p><p class="font-medium">{{ c.name }}</p></td>
                <td class="px-3 py-3 text-right tabular-nums">{{ c.credits ?? '—' }}</td>
                <td class="px-3 py-3 text-right tabular-nums">{{ c.score ?? '—' }}</td>
                <td class="px-3 py-3 text-center"><span v-if="c.letter" class="inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-2 font-bold" :class="c.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'">{{ c.letter }}</span><span v-else class="text-slate-300">—</span></td>
                <td class="px-3 py-3 text-right tabular-nums">{{ c.points != null ? Number(c.points).toFixed(2) : '—' }}</td>
                <td class="px-5 py-3"><span class="rounded-full px-2.5 py-1 text-xs font-semibold" :class="stateClass(c)">{{ stateLabel(c) }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <p class="text-xs text-slate-500">
        {{ t('Pass mark', 'ពិន្ទុជាប់') }}: {{ record.pass_mark }}%.
        <template v-if="scale">{{ t('Grade points', 'ពិន្ទុ GP') }}: {{ scale }}.</template>
        {{ t('“Provisional” scores can still change until your teacher finalizes the course result.', 'ពិន្ទុ «បណ្ដោះអាសន្ន» អាចប្រែប្រួល រហូតដល់គ្រូបញ្ជាក់លទ្ធផលផ្លូវការ។') }}
      </p>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { GraduationCapIcon } from 'lucide-vue-next'
import EmptyState from '@/components/common/EmptyState.vue'
import { getMyResults } from '@/services/results'
import { useLangStore } from '@/stores/lang'

const lang = useLangStore()
const t = (en, km) => (lang.isKhmer ? km : en)

const record = ref(null), loading = ref(true), error = ref('')
const s = computed(() => record.value?.summary || {})
const maxPoints = computed(() => Math.max(4, ...Object.values(record.value?.grade_points || {}).map(Number)))
const scale = computed(() => Object.entries(record.value?.grade_points || {}).map(([l, p]) => `${l}=${p}`).join(', '))
const fmt = v => (v == null ? '—' : Number(v).toFixed(2))

const stateLabel = c => {
  if (c.state === 'withdrawn') return t('Withdrawn', 'បោះបង់')
  if (c.state === 'in_progress') return c.score != null ? t('Provisional', 'បណ្ដោះអាសន្ន') : t('In progress', 'កំពុងសិក្សា')
  if (c.state === 'not_graded') return t('Not graded', 'មិនទាន់មានពិន្ទុ')
  if (c.finalized) return c.passed ? t('Passed · final', 'ជាប់ · ផ្លូវការ') : t('Failed · final', 'ធ្លាក់ · ផ្លូវការ')
  return c.passed ? t('Passed', 'ជាប់') : t('Failed', 'ធ្លាក់')
}
const stateClass = c => {
  if (c.state === 'withdrawn' || c.state === 'not_graded') return 'bg-slate-100 text-slate-500'
  if (c.state === 'in_progress') return 'bg-brand-50 text-brand-700'
  return c.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
}

const load = async () => {
  loading.value = true; error.value = ''
  try { record.value = (await getMyResults()).data.data }
  catch (err) { error.value = err.response?.data?.message || t('Unable to load your results.', 'មិនអាចផ្ទុកលទ្ធផលបានទេ។') }
  finally { loading.value = false }
}
onMounted(load)
</script>
