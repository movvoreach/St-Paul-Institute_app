<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-6">
    <h2 class="text-lg font-semibold text-slate-900">{{ type === 'quiz' ? 'Quizzes for this course' : 'Homework for this course' }}</h2>
    <p class="mt-1 text-sm text-slate-500">
      {{ type === 'quiz' ? 'Pass all published course quizzes to complete this lesson automatically.' : 'Submit all published course assignments to complete this lesson automatically.' }}
    </p>
    <p v-if="loading" class="mt-4 text-sm text-slate-500">Loading…</p>
    <p v-else-if="error" role="alert" class="mt-4 text-sm text-rose-700">{{ error }} <button class="underline" @click="load">Try again</button></p>
    <p v-else-if="!items.length" class="mt-4 text-sm text-slate-500">Your teacher has not published any {{ type === 'quiz' ? 'quizzes' : 'homework' }} for this course yet.</p>
    <ul v-else class="mt-4 divide-y divide-slate-100">
      <li v-for="item in items" :key="item.id">
        <router-link :to="type === 'quiz' ? `/student/quiz/${item.id}` : `/student/homework/${item.id}`" class="group flex items-center justify-between gap-4 py-3">
          <span class="min-w-0">
            <span class="block truncate font-medium text-slate-800 group-hover:text-[#0568a0]">{{ item.title }}</span>
            <span class="text-xs text-slate-500">{{ detail(item) }}</span>
          </span>
          <StatusPill :state="state(item)" />
        </router-link>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { ref, watch } from 'vue'
import { getQuizzes } from '@/services/quizzes'
import { getHomeworkList } from '@/services/homework'
import { apiMessage } from '@/utils/errors'
import StatusPill from '@/components/common/StatusPill.vue'

const props = defineProps({
  courseId: { type: [String, Number], required: true },
  type: { type: String, required: true }, // 'quiz' | 'assignment'
})
const items = ref([]), loading = ref(true), error = ref('')
const emit = defineEmits(['satisfied'])

const load = async () => {
  loading.value = true; error.value = ''
  try {
    const res = props.type === 'quiz' ? await getQuizzes() : await getHomeworkList()
    items.value = (res.data.data || []).filter(i => String(i.course?.id) === String(props.courseId))
    if (items.value.length && items.value.every(item => props.type === 'quiz'
      ? item.passed : ['submitted', 'graded'].includes(item.state))) emit('satisfied')
  } catch (err) { error.value = apiMessage(err) }
  finally { loading.value = false }
}

const state = item => props.type === 'quiz'
  ? (item.passed ? 'passed' : item.attempts_count ? 'tried' : 'todo')
  : item.state
const detail = item => props.type === 'quiz'
  ? `${item.question_count} questions · ${item.time_limit_minutes} min${item.best_percent != null ? ` · best ${item.best_percent}%` : ''}`
  : item.due_at ? `Due ${new Date(item.due_at).toLocaleString()}` : 'No due date'

watch(() => [props.courseId, props.type], load, { immediate: true })
</script>
