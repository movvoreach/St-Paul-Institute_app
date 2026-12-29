<template>
  <div class="mx-auto max-w-3xl space-y-5 text-slate-800">
    <router-link to="/student/quizzes" class="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-brand-600">
      <ArrowLeftIcon class="h-4 w-4" aria-hidden="true" /> {{ t('ត្រឡប់ទៅតេស្តរបស់ខ្ញុំ', 'Back to my quizzes') }}
    </router-link>
    <LoadingSpinner v-if="store.isLoading" :text="t('កំពុងផ្ទុក…', 'Loading quiz…')" />
    <div v-if="store.error" role="alert" class="rounded-2xl border border-rose-200 bg-white p-5 text-rose-700">
      {{ store.error }}
      <button v-if="!quiz" @click="load" class="ml-3 underline">{{ t('ព្យាយាមម្តងទៀត', 'Try again') }}</button>
    </div>

    <section v-if="quiz" class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <!-- Header -->
      <header class="border-b border-slate-100 p-6 sm:px-9 sm:pt-8">
        <p class="text-xs font-semibold uppercase tracking-wide text-brand-600">
          <span v-if="quiz.course?.code">{{ quiz.course.code }} · </span>{{ quiz.course?.name }}
        </p>
        <h1 class="mt-2 text-2xl font-bold leading-tight text-slate-900">{{ km && quiz.title_kh ? quiz.title_kh : quiz.title }}</h1>
        <p v-if="quiz.description" class="mt-2 text-sm text-slate-500">{{ quiz.description }}</p>
        <ul class="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
          <li class="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1"><ListChecksIcon class="h-3.5 w-3.5" aria-hidden="true" /> {{ questions.length || quiz.question_count }} {{ t('សំណួរ', 'questions') }}</li>
          <li v-if="quiz.time_limit_minutes" class="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1"><TimerIcon class="h-3.5 w-3.5" aria-hidden="true" /> {{ quiz.time_limit_minutes }} {{ t('នាទី', 'min') }}</li>
          <li class="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1"><TargetIcon class="h-3.5 w-3.5" aria-hidden="true" /> {{ t('ពិន្ទុជាប់', 'Pass mark') }} {{ quiz.pass_percent }}%</li>
          <li v-if="quiz.best_percent != null" class="inline-flex items-center gap-1.5 rounded-full px-3 py-1" :class="quiz.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'">
            <TrophyIcon class="h-3.5 w-3.5" aria-hidden="true" /> {{ t('ល្អបំផុត', 'Best') }} {{ quiz.best_percent }}% · {{ quiz.attempts_count }} {{ t('ដង', quiz.attempts_count === 1 ? 'attempt' : 'attempts') }}
          </li>
        </ul>
      </header>

      <div class="p-6 sm:px-9 sm:pb-9">
        <p v-if="!questions.length" class="text-sm text-slate-500">{{ t('តេស្តនេះមិនទាន់មានសំណួរនៅឡើយទេ។', 'This quiz has no questions yet.') }}</p>

        <!-- Result + answer review -->
        <div v-else-if="store.result" class="space-y-6">
          <div class="flex flex-col items-center gap-5 rounded-2xl p-6 text-center sm:flex-row sm:text-left" :class="store.result.passed ? 'bg-emerald-50' : 'bg-rose-50'">
            <ProgressRing :value="store.result.percent" :size="96" :stroke="8" :color="store.result.passed ? '#059669' : '#e11d48'" track="rgba(15,23,42,0.08)" :label="t('ពិន្ទុ', 'Score')">
              <span class="text-xl font-black" :class="store.result.passed ? 'text-emerald-700' : 'text-rose-700'">{{ store.result.percent }}%</span>
            </ProgressRing>
            <div>
              <h2 class="text-lg font-bold" :class="store.result.passed ? 'text-emerald-800' : 'text-rose-800'">
                {{ store.result.passed ? t('ជាប់ — ល្អណាស់!', 'Passed — well done!') : t('មិនទាន់ជាប់ — ព្យាយាមម្តងទៀត', 'Not passed yet — keep practising') }}
              </h2>
              <p class="mt-1 text-sm text-slate-600">
                {{ store.result.score }}/{{ store.result.total_points }} {{ t('ពិន្ទុ', 'points') }} · {{ t('ពិន្ទុជាប់', 'pass mark') }} {{ store.result.pass_percent }}% · {{ t('ល្អបំផុត', 'best') }} {{ store.result.best_percent }}%
              </p>
              <div class="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                <AppButton :icon="RotateCcwIcon" @click="restart">{{ t('ធ្វើម្តងទៀត', 'Try again') }}</AppButton>
                <router-link v-if="quiz.course?.id" :to="`/student/courses/${quiz.course.id}`" class="inline-flex items-center px-4 py-2.5 text-sm font-semibold text-brand-600 hover:underline">{{ t('ត្រឡប់ទៅវគ្គសិក្សា', 'Back to the course') }} →</router-link>
              </div>
            </div>
          </div>

          <h3 class="text-sm font-bold uppercase tracking-wide text-slate-500">{{ t('ពិនិត្យចម្លើយ', 'Review your answers') }}</h3>
          <ol class="space-y-4">
            <li v-for="(item, i) in store.result.review" :key="item.question_id" class="rounded-xl border p-4 sm:p-5" :class="item.is_correct ? 'border-emerald-200' : 'border-rose-200'">
              <div class="flex items-start gap-3">
                <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white" :class="item.is_correct ? 'bg-emerald-600' : 'bg-rose-600'" role="img" :aria-label="item.is_correct ? t('ត្រូវ', 'Correct') : t('ខុស', 'Wrong')">
                  <component :is="item.is_correct ? CheckIcon : XIcon" class="h-3.5 w-3.5" stroke-width="3" aria-hidden="true" />
                </span>
                <p class="font-semibold text-slate-900">{{ i + 1 }}. {{ item.question }}</p>
              </div>
              <ul class="mt-3 space-y-1.5 text-sm sm:pl-9">
                <li v-for="(option, o) in item.options" :key="o" class="flex items-center gap-2.5 rounded-lg px-3 py-2"
                  :class="o === item.correct_index ? 'bg-emerald-50 text-emerald-900' : o === item.selected_index ? 'bg-rose-50 text-rose-800' : 'text-slate-600'">
                  <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold"
                    :class="o === item.correct_index ? 'bg-emerald-600 text-white' : o === item.selected_index ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-500'">{{ 'ABCDEF'[o] }}</span>
                  <span class="flex-1">{{ option }}</span>
                  <span v-if="o === item.correct_index" class="text-xs font-semibold text-emerald-700">{{ t('ចម្លើយត្រឹមត្រូវ', 'Correct answer') }}</span>
                  <span v-else-if="o === item.selected_index" class="text-xs font-semibold text-rose-700">{{ t('ចម្លើយរបស់អ្នក', 'Your answer') }}</span>
                </li>
              </ul>
              <p v-if="item.explanation" class="mt-3 flex gap-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 sm:ml-9">
                <LightbulbIcon class="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" /> {{ item.explanation }}
              </p>
            </li>
          </ol>
        </div>

        <!-- Before starting: rules + start button, so the timer doesn't run while reading -->
        <div v-else-if="!started" class="py-2 text-center">
          <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><ClipboardListIcon class="h-7 w-7" aria-hidden="true" /></div>
          <h2 class="mt-4 text-lg font-bold text-slate-900">{{ t('ត្រៀមខ្លួនរួចហើយឬនៅ?', 'Ready to start?') }}</h2>
          <ul class="mx-auto mt-4 max-w-md space-y-2.5 text-left text-sm text-slate-600">
            <li v-if="quiz.time_limit_minutes" class="flex gap-2.5"><TimerIcon class="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" /> {{ t(`អ្នកមានពេល ${quiz.time_limit_minutes} នាទី។ ចម្លើយនឹងត្រូវបញ្ជូនដោយស្វ័យប្រវត្តិនៅពេលអស់ម៉ោង។`, `You have ${quiz.time_limit_minutes} minutes. Your answers are submitted automatically when time runs out.`) }}</li>
            <li class="flex gap-2.5"><ListChecksIcon class="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" /> {{ t('អ្នកអាចលោតទៅសំណួរណាមួយ ហើយប្តូរចម្លើយមុនពេលបញ្ជូន។', 'Jump between questions and change answers any time before you submit.') }}</li>
            <li class="flex gap-2.5"><RotateCcwIcon class="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" /> {{ t('អាចធ្វើម្តងទៀតបាន — យកពិន្ទុល្អបំផុត។', 'You can retake it — your best score counts.') }}</li>
          </ul>
          <AppButton size="lg" class="mt-6" @click="start">{{ quiz.attempts_count ? t('ចាប់ផ្តើមម្តងទៀត', 'Start a new attempt') : t('ចាប់ផ្តើមតេស្ត', 'Start quiz') }} <ChevronRightIcon class="h-4 w-4" aria-hidden="true" /></AppButton>
        </div>

        <!-- Taking the quiz -->
        <form v-else @submit.prevent="submit()" class="space-y-6">
          <!-- Navigator + timer -->
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap gap-1.5" role="tablist" :aria-label="t('សំណួរ', 'Questions')">
              <button v-for="(q, i) in questions" :key="q.id" type="button" @click="index = i" role="tab" :aria-selected="i === index"
                :aria-label="`${t('សំណួរ', 'Question')} ${i + 1}${answers[q.id] !== undefined ? t(' បានឆ្លើយ', ', answered') : ''}`"
                class="h-9 w-9 rounded-lg text-sm font-bold transition-colors"
                :class="i === index ? 'bg-brand-600 text-white' : answers[q.id] !== undefined ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'">
                {{ i + 1 }}
              </button>
            </div>
            <span v-if="secondsLeft !== null" class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold tabular-nums transition-colors"
              :class="secondsLeft <= 30 ? 'animate-pulse bg-rose-50 text-rose-600' : secondsLeft <= 120 ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-700'" role="timer" :aria-label="`${t('ពេលនៅសល់', 'Time left')} ${clock}`">
              <TimerIcon class="h-4 w-4" aria-hidden="true" /> {{ clock }}
            </span>
          </div>
          <div>
            <div class="mb-1.5 flex justify-between text-xs text-slate-500">
              <span>{{ t('សំណួរ', 'Question') }} {{ index + 1 }} / {{ questions.length }}</span>
              <span class="tabular-nums">{{ answeredCount }} {{ t('បានឆ្លើយ', 'answered') }}</span>
            </div>
            <div class="h-1.5 overflow-hidden rounded-full bg-slate-100"><div class="h-full rounded-full bg-brand-600 transition-all duration-500" :style="{ width: `${answeredCount / questions.length * 100}%` }"></div></div>
          </div>

          <Transition name="q" mode="out-in">
            <fieldset v-if="question" :key="question.id" class="space-y-3">
              <legend class="mb-4 text-lg font-semibold leading-snug text-slate-900">{{ question.question }}</legend>
              <input v-if="question.kind === 'short'" v-model="answers[question.id]" :aria-label="t('ចម្លើយខ្លី', 'Short answer')" maxlength="500" class="w-full rounded-xl border p-3" @keydown.stop />
              <label v-for="(option, optionIndex) in question.options" :key="optionIndex"
                class="group flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 transition-colors focus-within:ring-2 focus-within:ring-brand-600/30"
                :class="answers[question.id] === optionIndex ? 'border-brand-600 bg-brand-50' : 'border-slate-200 hover:border-brand-600/40 hover:bg-slate-50'">
                <input type="radio" :name="`question-${question.id}`" :value="optionIndex" v-model="answers[question.id]" class="sr-only" />
                <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-colors"
                  :class="answers[question.id] === optionIndex ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-brand-50 group-hover:text-brand-600'">{{ 'ABCDEF'[optionIndex] }}</span>
                <span class="flex-1">{{ option }}</span>
                <CheckIcon v-if="answers[question.id] === optionIndex" class="h-5 w-5 text-brand-600 animate-pop" aria-hidden="true" />
              </label>
            </fieldset>
          </Transition>

          <div class="flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <AppButton variant="ghost" :icon="ChevronLeftIcon" @click="index--" :disabled="index === 0 || store.isSubmitting">{{ t('មុន', 'Previous') }}</AppButton>
            <p class="hidden text-[11px] text-slate-400 md:block">
              <kbd class="kbd">1</kbd>–<kbd class="kbd">{{ question?.options.length }}</kbd> {{ t('ជ្រើសរើស', 'choose') }} · <kbd class="kbd">Enter</kbd> {{ t('បន្ទាប់', 'next') }}
            </p>
            <AppButton v-if="index < questions.length - 1" @click="index++" :disabled="answers[question.id] === undefined">{{ t('បន្ទាប់', 'Next') }} <ChevronRightIcon class="h-4 w-4" aria-hidden="true" /></AppButton>
            <AppButton v-else type="submit" variant="success" :disabled="!allAnswered" :loading="store.isSubmitting">{{ t('បញ្ជូនចម្លើយ', 'Submit answers') }}</AppButton>
          </div>
          <p v-if="index === questions.length - 1 && !allAnswered" class="text-right text-xs text-amber-700">
            {{ t(`នៅសល់ ${questions.length - answeredCount} សំណួរមិនទាន់ឆ្លើយ — ចុចលេខខាងលើ។`, `${questions.length - answeredCount} question(s) still unanswered — use the numbers above.`) }}
          </p>
        </form>
      </div>
    </section>

    <!-- Confetti when passing -->
    <div v-if="celebrate" class="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      <span v-for="n in 60" :key="n" class="confetti" :style="confettiStyle(n)"></span>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { ArrowLeftIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, ClipboardListIcon, LightbulbIcon, ListChecksIcon, RotateCcwIcon, TargetIcon, TimerIcon, TrophyIcon, XIcon } from 'lucide-vue-next'
import { useLangStore } from '@/stores/lang'
import ProgressRing from '@/components/common/ProgressRing.vue'
import { useRoute } from 'vue-router'
import { useQuizStore } from '@/stores/quiz'
import { useToastStore } from '@/stores/toast'
import AppButton from '@/components/common/AppButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute(), store = useQuizStore(), toast = useToastStore()
const index = ref(0), answers = reactive({}), started = ref(false)
const km = computed(() => useLangStore().isKhmer)
const t = (kh, en) => km.value ? kh : en
let startedAt = Date.now()
const quiz = computed(() => store.currentQuiz)
const questions = computed(() => quiz.value?.questions || [])
const question = computed(() => questions.value[index.value])
const answeredCount = computed(() => questions.value.filter(q => answers[q.id] !== undefined).length)
const allAnswered = computed(() => questions.value.length > 0 && answeredCount.value === questions.value.length)

// Countdown from the quiz's time limit; submits automatically when time is up.
const secondsLeft = ref(null), celebrate = ref(false)
let tick = null
const clock = computed(() => secondsLeft.value === null ? '' : `${Math.floor(secondsLeft.value / 60)}:${String(secondsLeft.value % 60).padStart(2, '0')}`)
const startTimer = () => {
  clearInterval(tick)
  const minutes = quiz.value?.time_limit_minutes
  if (!minutes || !questions.value.length) { secondsLeft.value = null; return }
  const endsAt = Date.now() + (quiz.value.seconds_left ?? minutes * 60) * 1000
  secondsLeft.value = minutes * 60
  tick = setInterval(() => {
    secondsLeft.value = Math.max(0, Math.round((endsAt - Date.now()) / 1000))
    if (secondsLeft.value === 0) {
      clearInterval(tick)
      if (!store.result) { toast.warning(t('អស់ម៉ោងហើយ ⏰', 'Time is up ⏰'), t('ចម្លើយរបស់អ្នកត្រូវបានបញ្ជូនដោយស្វ័យប្រវត្តិ។', 'Your answers were submitted automatically.')); submit(true) }
    }
  }, 1000)
}
const stopTimer = () => { clearInterval(tick); tick = null }
onUnmounted(stopTimer)

const confettiColors = ['#0568a0', '#38bdf8', '#f59e0b', '#10b981', '#f43f5e', '#8b5cf6']
const confettiStyle = n => ({
  left: `${(n * 37) % 100}%`, background: confettiColors[n % confettiColors.length],
  animationDelay: `${(n % 12) * 60}ms`, animationDuration: `${1600 + (n % 7) * 180}ms`,
  transform: `rotate(${n * 29}deg)`, width: `${6 + (n % 3) * 3}px`, height: `${10 + (n % 4) * 3}px`,
})

// Keyboard: 1–6 picks an answer, Enter moves on (or submits on the last question).
const onKey = event => {
  if (!started.value && event.key === 'Enter' && quiz.value && questions.value.length && !store.result) { event.preventDefault(); return start() }
  if (!started.value || store.result || !question.value || event.metaKey || event.ctrlKey || event.altKey || ['INPUT', 'TEXTAREA'].includes(event.target?.tagName) && event.target.type !== 'radio') return
  const n = Number(event.key)
  if (n >= 1 && n <= question.value.options.length) { answers[question.value.id] = n - 1; event.preventDefault() }
  else if (event.key === 'Enter' && answers[question.value.id] !== undefined) {
    event.preventDefault()
    if (index.value < questions.value.length - 1) index.value++
    else submit()
  }
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))

const retry = () => {
  index.value = 0
  Object.keys(answers).forEach(key => delete answers[key])
  store.result = null
  store.error = null
  startedAt = Date.now()
  celebrate.value = false
  started.value = false
  stopTimer()
}
// The timer only starts once the student presses "Start quiz".
const start = async () => {
  if (!await store.startQuiz(route.params.quizId)) return
  started.value = true
  startedAt = Date.now()
  startTimer()
}
const restart = () => { retry(); start() }
const load = async () => {
  stopTimer()
  retry()
  await store.fetchQuiz(route.params.quizId)
}
const submit = async (force = false) => {
  if (!allAnswered.value && !force) return
  stopTimer()
  const ok = await store.submitQuiz(route.params.quizId, { ...answers }, Math.round((Date.now() - startedAt) / 1000))
  // Update "best score" / attempt count shown in the header.
  if (ok) {
    const r = store.result
    if (r.passed) { celebrate.value = true; setTimeout(() => { celebrate.value = false }, 3200) }
    toast[r.passed ? 'success' : 'warning'](r.passed ? `Passed with ${r.percent}% 🎉` : `${r.percent}% — not passed yet`,
      r.passed ? 'Great work! Check the review below.' : `You need ${r.pass_percent}% to pass. Review the answers and try again.`)
  }
  if (ok && quiz.value) {
    quiz.value.attempts_count = (quiz.value.attempts_count || 0) + 1
    quiz.value.best_percent = store.result.best_percent
    quiz.value.passed = store.result.best_percent >= quiz.value.pass_percent
  }
}
watch(() => route.params.quizId, load, { immediate: true })
</script>

<style scoped>
.q-enter-active, .q-leave-active { transition: opacity 0.2s ease, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1); }
.q-enter-from { opacity: 0; transform: translateX(16px); }
.q-leave-to { opacity: 0; transform: translateX(-16px); }
.kbd { display: inline-block; min-width: 1.1rem; border: 1px solid #cbd5e1; border-bottom-width: 2px; border-radius: 0.3rem; padding: 0 0.25rem; font-size: 10px; font-weight: 700; text-align: center; color: #475569; background: #fff; }
.confetti { position: absolute; top: -20px; border-radius: 2px; animation-name: fall; animation-timing-function: cubic-bezier(0.25, 0.6, 0.4, 1); animation-fill-mode: forwards; }
@keyframes fall { to { top: 105%; transform: rotate(720deg) translateX(40px); opacity: 0.2; } }
@media (prefers-reduced-motion: reduce) { .confetti { display: none; } }
</style>
