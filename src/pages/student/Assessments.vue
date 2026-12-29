<template>
  <div class="space-y-6 text-slate-800">
    <div>
      <h1 class="text-3xl font-bold">{{ type === 'quiz' ? tr('My quizzes', 'តេស្តរបស់ខ្ញុំ') : tr('My assignments', 'កិច្ចការរបស់ខ្ញុំ') }}</h1>
      <p class="mt-2 text-sm text-slate-500">{{ type === 'quiz' ? tr('Quizzes from your enrolled courses.', 'តេស្តពីវគ្គដែលអ្នកបានចុះឈ្មោះ។') : tr('Homework from your enrolled courses.', 'កិច្ចការពីវគ្គដែលអ្នកបានចុះឈ្មោះ។') }}</p>
    </div>

    <div v-if="!loading && !error && items.length" class="flex flex-wrap gap-2">
      <button v-for="f in filters" :key="f.key" @click="filter = f.key"
        class="rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors"
        :class="filter === f.key ? 'bg-[#0568a0] text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-[#0568a0] hover:text-[#0568a0]'">
        {{ f.label }} ({{ count(f.key) }})
      </button>
    </div>

    <LoadingSpinner v-if="loading" :text="tr('Loading…', 'កំពុងផ្ទុក…')" />
    <p v-else-if="error" role="alert" class="text-rose-700">{{ error }} <button @click="load" class="underline">{{ tr('Try again', 'ព្យាយាមម្តងទៀត') }}</button></p>
    <EmptyState v-else-if="!shown.length" :title="items.length ? tr('Nothing here', 'មិនមានអ្វីទេ') : tr('No assessments yet', 'មិនទាន់មានទេ')"
      :description="items.length ? tr('No items match this filter.', 'គ្មានអ្វីត្រូវនឹងតម្រងនេះទេ។') : tr('They will appear here when your teacher publishes them for a course you are enrolled in.', 'វានឹងបង្ហាញនៅទីនេះ ពេលគ្រូដាក់ក្នុងវគ្គដែលអ្នកបានចុះឈ្មោះ។')"
      :actionText="tr('My courses', 'វគ្គសិក្សារបស់ខ្ញុំ')" @action="router.push('/student/courses')" />
    <div v-else class="space-y-3">
      <router-link v-for="item in shown" :key="item.id" :to="type === 'quiz' ? `/student/quiz/${item.id}` : `/student/homework/${item.id}`"
        class="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#0568a0]/40 hover:shadow-md">
        <div class="min-w-0">
          <p class="text-xs text-slate-500">{{ item.course?.code }} · {{ item.course?.name }}</p>
          <h2 class="mt-1 font-semibold group-hover:text-[#0568a0]">{{ item.title }}</h2>
          <p class="mt-1 text-xs text-slate-500">{{ detail(item) }}</p>
        </div>
        <StatusPill :state="state(item)" />
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { tr, dateTime } from '@/utils/tr'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getQuizzes } from '@/services/quizzes'
import { getHomeworkList } from '@/services/homework'
import { apiMessage } from '@/utils/errors'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import StatusPill from '@/components/common/StatusPill.vue'

const props = defineProps({ type: { type: String, required: true } })
const router = useRouter(), items = ref([]), loading = ref(true), error = ref(''), filter = ref('all')
let version = 0

const state = item => props.type === 'quiz'
  ? (item.passed ? 'passed' : item.attempts_count ? 'tried' : 'todo')
  : item.state
const detail = item => props.type === 'quiz'
  ? `${item.question_count} ${tr('questions', 'សំណួរ')} · ${item.time_limit_minutes} ${tr('min', 'នាទី')} · ${tr('pass', 'ជាប់')} ${item.pass_percent}%${item.best_percent != null ? ` · ${tr('your best', 'ល្អបំផុតរបស់អ្នក')} ${item.best_percent}%` : ''}`
  : [item.due_at ? `${tr('Due', 'កំណត់')} ${dateTime(item.due_at)}` : tr('No due date', 'គ្មានកាលកំណត់'), item.my_submission?.grade != null ? `${tr('Grade', 'ពិន្ទុ')} ${item.my_submission.grade}/${item.max_points}` : `${item.max_points} ${tr('points', 'ពិន្ទុ')}`].join(' · ')

const filters = computed(() => props.type === 'quiz'
  ? [{ key: 'all', label: tr('All', 'ទាំងអស់') }, { key: 'todo', label: tr('Not taken', 'មិនទាន់ធ្វើ') }, { key: 'tried', label: tr('Try again', 'ធ្វើម្តងទៀត') }, { key: 'passed', label: tr('Passed', 'ជាប់') }]
  : [{ key: 'all', label: tr('All', 'ទាំងអស់') }, { key: 'todo', label: tr('To do', 'ត្រូវធ្វើ') }, { key: 'overdue', label: tr('Overdue', 'ហួសកំណត់') }, { key: 'submitted', label: tr('Submitted', 'បានប្រគល់') }, { key: 'graded', label: tr('Graded', 'បានដាក់ពិន្ទុ') }])
const matches = (item, key) => key === 'all' || state(item) === key || (key === 'submitted' && state(item) === 'late')
const count = key => items.value.filter(item => matches(item, key)).length
const shown = computed(() => items.value.filter(item => matches(item, filter.value)))

const load = async () => {
  const current = ++version
  loading.value = true; error.value = ''; items.value = []; filter.value = 'all'
  try {
    const res = props.type === 'quiz' ? await getQuizzes() : await getHomeworkList()
    if (current === version) items.value = res.data.data || []
  } catch (err) { if (current === version) error.value = apiMessage(err, tr('Unable to load assessments.', 'មិនអាចផ្ទុកបញ្ជីបានទេ។')) }
  finally { if (current === version) loading.value = false }
}
watch(() => props.type, load, { immediate: true })
</script>
