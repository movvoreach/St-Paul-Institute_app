<template>
  <div class="space-y-6 text-slate-800">
    <div>
      <h1 class="text-3xl font-bold">{{ type === 'quiz' ? 'My quizzes' : 'My assignments' }}</h1>
      <p class="mt-2 text-sm text-slate-500">{{ type === 'quiz' ? 'Quizzes from your enrolled courses.' : 'Homework from your enrolled courses.' }}</p>
    </div>

    <div v-if="!loading && !error && items.length" class="flex flex-wrap gap-2">
      <button v-for="f in filters" :key="f.key" @click="filter = f.key"
        class="rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors"
        :class="filter === f.key ? 'bg-[#0568a0] text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-[#0568a0] hover:text-[#0568a0]'">
        {{ f.label }} ({{ count(f.key) }})
      </button>
    </div>

    <LoadingSpinner v-if="loading" text="Loading…" />
    <p v-else-if="error" role="alert" class="text-rose-700">{{ error }} <button @click="load" class="underline">Try again</button></p>
    <EmptyState v-else-if="!shown.length" :title="items.length ? 'Nothing here' : 'No assessments yet'"
      :description="items.length ? 'No items match this filter.' : 'They will appear here when your teacher publishes them for a course you are enrolled in.'"
      actionText="My courses" @action="router.push('/student/courses')" />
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
  ? `${item.question_count} questions · ${item.time_limit_minutes} min · pass ${item.pass_percent}%${item.best_percent != null ? ` · your best ${item.best_percent}%` : ''}`
  : [item.due_at ? `Due ${new Date(item.due_at).toLocaleString()}` : 'No due date', item.my_submission?.grade != null ? `Grade ${item.my_submission.grade}/${item.max_points}` : `${item.max_points} points`].join(' · ')

const filters = computed(() => props.type === 'quiz'
  ? [{ key: 'all', label: 'All' }, { key: 'todo', label: 'Not taken' }, { key: 'tried', label: 'Try again' }, { key: 'passed', label: 'Passed' }]
  : [{ key: 'all', label: 'All' }, { key: 'todo', label: 'To do' }, { key: 'overdue', label: 'Overdue' }, { key: 'submitted', label: 'Submitted' }, { key: 'graded', label: 'Graded' }])
const matches = (item, key) => key === 'all' || state(item) === key || (key === 'submitted' && state(item) === 'late')
const count = key => items.value.filter(item => matches(item, key)).length
const shown = computed(() => items.value.filter(item => matches(item, filter.value)))

const load = async () => {
  const current = ++version
  loading.value = true; error.value = ''; items.value = []; filter.value = 'all'
  try {
    const res = props.type === 'quiz' ? await getQuizzes() : await getHomeworkList()
    if (current === version) items.value = res.data.data || []
  } catch (err) { if (current === version) error.value = apiMessage(err, 'Unable to load assessments.') }
  finally { if (current === version) loading.value = false }
}
watch(() => props.type, load, { immediate: true })
</script>
