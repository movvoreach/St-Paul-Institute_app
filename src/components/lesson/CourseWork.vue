<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-6">
    <h2 class="text-lg font-semibold text-slate-900">{{ type === 'quiz' ? tr('Quizzes for this course', 'តេស្តសម្រាប់វគ្គនេះ') : tr('Homework for this course', 'កិច្ចការសម្រាប់វគ្គនេះ') }}</h2>
    <p class="mt-1 text-sm text-slate-500">
      {{ type === 'quiz' ? tr('Pass all published course quizzes to complete this lesson automatically.', 'ប្រឡងជាប់តេស្តទាំងអស់ក្នុងវគ្គ ដើម្បីបញ្ចប់មេរៀននេះដោយស្វ័យប្រវត្តិ។') : tr('Submit all published course assignments to complete this lesson automatically.', 'ប្រគល់កិច្ចការទាំងអស់ក្នុងវគ្គ ដើម្បីបញ្ចប់មេរៀននេះដោយស្វ័យប្រវត្តិ។') }}
    </p>
    <p v-if="loading" class="mt-4 text-sm text-slate-500">{{ tr('Loading…', 'កំពុងផ្ទុក…') }}</p>
    <p v-else-if="error" role="alert" class="mt-4 text-sm text-rose-700">{{ error }} <button class="underline" @click="load">{{ tr('Try again', 'ព្យាយាមម្តងទៀត') }}</button></p>
    <p v-else-if="!items.length" class="mt-4 text-sm text-slate-500">{{ type === 'quiz' ? tr('Your teacher has not published any quizzes for this course yet.', 'គ្រូមិនទាន់បានដាក់តេស្តសម្រាប់វគ្គនេះទេ។') : tr('Your teacher has not published any homework for this course yet.', 'គ្រូមិនទាន់បានដាក់កិច្ចការសម្រាប់វគ្គនេះទេ។') }}</p>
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
import { tr, dateTime } from '@/utils/tr'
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
  ? `${item.question_count} ${tr('questions', 'សំណួរ')} · ${item.time_limit_minutes} ${tr('min', 'នាទី')}${item.best_percent != null ? ` · ${tr('best', 'ល្អបំផុត')} ${item.best_percent}%` : ''}`
  : item.due_at ? `${tr('Due', 'កំណត់')} ${dateTime(item.due_at)}` : tr('No due date', 'គ្មានកាលកំណត់')

watch(() => [props.courseId, props.type], load, { immediate: true })
</script>
