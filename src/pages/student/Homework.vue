<template>
  <div class="mx-auto max-w-3xl space-y-6 text-slate-800">
    <router-link to="/student/assignments" class="text-sm text-[#0568a0] hover:underline">← {{ tr('Back to my assignments', 'ត្រឡប់ទៅកិច្ចការរបស់ខ្ញុំ') }}</router-link>
    <LoadingSpinner v-if="loading" :text="tr('Loading homework…', 'កំពុងផ្ទុកកិច្ចការ…')" />
    <div v-else-if="loadError" role="alert" class="rounded-2xl border border-rose-200 bg-white p-5 text-rose-700">{{ loadError }} <button @click="load" class="ml-2 underline">{{ tr('Try again', 'ព្យាយាមម្តងទៀត') }}</button></div>

    <template v-else-if="hw">
      <section class="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs font-semibold uppercase tracking-widest text-[#0568a0]">{{ hw.course?.code }} · {{ hw.course?.name }}</p>
            <h1 class="mt-2 text-2xl font-bold">{{ hw.title }}</h1>
          </div>
          <StatusPill :state="hw.state" />
        </div>
        <div class="mt-4 flex flex-wrap gap-2 text-xs">
          <span class="rounded-full px-3 py-1" :class="hw.state === 'overdue' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100'">{{ hw.due_at ? `${tr('Due', 'កំណត់')} ${dateTime(hw.due_at)}` : tr('No due date', 'គ្មានកាលកំណត់') }}</span>
          <span class="rounded-full bg-slate-100 px-3 py-1">{{ hw.max_points }} {{ tr('points', 'ពិន្ទុ') }}</span>
          <span v-if="hw.author" class="rounded-full bg-slate-100 px-3 py-1">{{ tr('By', 'ដោយ') }} {{ hw.author }}</span>
        </div>
        <p v-if="hw.instructions" class="mt-5 whitespace-pre-line text-sm leading-7 text-slate-700">{{ hw.instructions }}</p>
        <a v-if="hw.attachment_url" :href="hw.attachment_url" target="_blank" rel="noopener noreferrer" class="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#0568a0] hover:underline">📎 {{ hw.attachment_name || tr('Download attachment', 'ទាញយកឯកសារភ្ជាប់') }}</a>
      </section>

      <!-- Grade -->
      <section v-if="mine?.status === 'graded'" class="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <p class="text-sm font-semibold text-emerald-800">{{ tr('Graded', 'បានដាក់ពិន្ទុ') }}</p>
        <p class="mt-1 text-3xl font-black text-emerald-700">{{ mine.grade }} / {{ mine.max_points }}</p>
        <p v-if="mine.feedback" class="mt-3 whitespace-pre-line text-sm text-emerald-900">{{ mine.feedback }}</p>
      </section>

      <!-- Submission -->
      <section class="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 class="text-lg font-semibold">{{ mine ? tr('Your submission', 'កិច្ចការដែលបានប្រគល់') : tr('Submit your work', 'ប្រគល់កិច្ចការ') }}</h2>
        <p v-if="mine?.submitted_at" class="mt-1 text-xs text-slate-500">{{ tr('Last submitted', 'ប្រគល់ចុងក្រោយ') }} {{ dateTime(mine.submitted_at) }}<span v-if="mine.status === 'late'"> ({{ tr('late', 'យឺត') }})</span></p>
        <a v-if="mine?.file_url" :href="mine.file_url" target="_blank" rel="noopener noreferrer" class="mt-2 inline-block text-sm text-[#0568a0] underline">📄 {{ mine.file_name }}</a>

        <form v-if="mine?.status !== 'graded'" @submit.prevent="save" class="mt-5 space-y-4">
          <div>
            <label for="hw-answer" class="block text-sm font-medium text-slate-700">{{ tr('Your answer', 'ចម្លើយរបស់អ្នក') }}</label>
            <textarea id="hw-answer" v-model="answer" rows="6" maxlength="20000" class="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-[#0568a0] focus:outline-none" :placeholder="tr('Write your answer, or paste a link to your work…', 'សរសេរចម្លើយ ឬបិទភ្ជាប់តំណទៅកិច្ចការរបស់អ្នក…')"></textarea>
          </div>
          <div>
            <label for="hw-file" class="block text-sm font-medium text-slate-700">{{ tr('Attach a file', 'ភ្ជាប់ឯកសារ') }} <span class="font-normal text-slate-400">{{ tr('(optional, max 50 MB)', '(មិនបង្ខំ អតិបរមា 50 MB)') }}</span></label>
            <input id="hw-file" ref="fileInput" type="file" @change="onFile" class="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100" />
          </div>
          <p v-if="pastDue" class="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{{ mine ? tr('The due date has passed, so updating your submission will mark it as late.', 'ហួសកាលកំណត់ហើយ បើកែឥឡូវ កិច្ចការនឹងត្រូវកត់ថាយឺត។') : tr('The due date has passed, so submitting now will mark it as late.', 'ហួសកាលកំណត់ហើយ បើប្រគល់ឥឡូវ កិច្ចការនឹងត្រូវកត់ថាយឺត។') }}</p>
          <p v-if="error" role="alert" class="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{{ tr(error) }}</p>
          <p v-if="message" role="status" class="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{{ tr(message) }}</p>
          <AutoFillButton v-if="!mine && !file" kind="homework" v-model="answer" :disabled="saving" />
          <AppButton type="submit" :loading="saving">{{ mine ? tr('Update submission', 'កែកិច្ចការដែលបានប្រគល់') : tr('Submit homework', 'ប្រគល់កិច្ចការ') }}</AppButton>
        </form>
        <p v-else class="mt-3 text-sm text-slate-500">{{ tr('This homework has been graded, so it can no longer be changed.', 'កិច្ចការនេះបានដាក់ពិន្ទុហើយ មិនអាចកែបានទេ។') }}</p>
      </section>
    </template>
  </div>
</template>

<script setup>
import { tr, dateTime } from '@/utils/tr'
import AutoFillButton from '@/components/common/AutoFillButton.vue'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getHomework, submitHomework } from '@/services/homework'
import { apiMessage } from '@/utils/errors'
import { useToastStore } from '@/stores/toast'
import AppButton from '@/components/common/AppButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import StatusPill from '@/components/common/StatusPill.vue'

const route = useRoute()
const toast = useToastStore()
const hw = ref(null), loading = ref(true), loadError = ref('')
const answer = ref(''), file = ref(null), fileInput = ref(null)
const saving = ref(false), error = ref(''), message = ref('')
const mine = computed(() => hw.value?.my_submission || null)
const pastDue = computed(() => !!hw.value?.due_at && new Date(hw.value.due_at) < new Date())

const load = async () => {
  loading.value = true; loadError.value = ''; message.value = ''; error.value = ''
  try {
    hw.value = (await getHomework(route.params.homeworkId)).data.data
    answer.value = hw.value.my_submission?.answer_text || ''
  } catch (err) { loadError.value = apiMessage(err, tr('Unable to load this homework.', 'មិនអាចផ្ទុកកិច្ចការនេះបានទេ។')) }
  finally { loading.value = false }
}
const onFile = event => {
  const picked = event.target.files?.[0] || null
  error.value = ''
  if (picked && picked.size > 50 * 1024 * 1024) { error.value = ['That file is larger than 50 MB.', 'ឯកសារនេះធំជាង 50 MB។']; event.target.value = ''; file.value = null; return }
  file.value = picked
}
const save = async () => {
  if (saving.value) return
  error.value = ''; message.value = ''
  if (!answer.value.trim() && !file.value) { error.value = ['Write an answer or attach a file.', 'សូមសរសេរចម្លើយ ឬភ្ជាប់ឯកសារ។']; return }
  saving.value = true
  try {
    const res = await submitHomework(route.params.homeworkId, { answerText: answer.value.trim(), file: file.value })
    hw.value = { ...hw.value, my_submission: res.data.data, state: res.data.data.status === 'late' ? 'late' : 'submitted' }
    file.value = null
    if (fileInput.value) fileInput.value.value = ''
    message.value = ['Your homework has been submitted. ✓', 'បានប្រគល់កិច្ចការរបស់អ្នកហើយ។ ✓']
    toast.success(tr('Homework submitted ✓', 'បានប្រគល់កិច្ចការ ✓'), hw.value.title)
  } catch (err) {
    error.value = apiMessage(err, tr('Unable to submit. Please try again.', 'ប្រគល់មិនបាន។ សូមព្យាយាមម្តងទៀត។'))
    toast.error(tr('Not submitted', 'ប្រគល់មិនបាន'), error.value, { action: { label: tr('Try again', 'ព្យាយាមម្តងទៀត'), run: save } })
  }
  finally { saving.value = false }
}
watch(() => route.params.homeworkId, load, { immediate: true })
</script>
