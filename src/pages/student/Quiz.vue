<template>
  <div class="mx-auto max-w-3xl space-y-6 text-slate-800">
    <router-link to="/student/quizzes" class="text-sm text-[#0568a0] hover:underline">← Back to my quizzes</router-link>
    <LoadingSpinner v-if="store.isLoading" text="Loading quiz…" />
    <div v-if="store.error" role="alert" class="rounded-2xl border border-rose-200 bg-white p-5 text-rose-700">
      {{ store.error }}
      <button v-if="!quiz" @click="load" class="ml-3 underline">Try again</button>
    </div>

    <section v-if="quiz" class="rounded-2xl border border-slate-200 bg-white p-6 sm:p-9">
      <p class="text-xs font-semibold uppercase tracking-widest text-[#0568a0]">{{ quiz.course?.code }} · {{ quiz.course?.name }}</p>
      <h1 class="mt-2 text-2xl font-bold">{{ quiz.title }}</h1>
      <p v-if="quiz.description" class="mt-2 text-sm text-slate-500">{{ quiz.description }}</p>
      <div class="mt-4 flex flex-wrap gap-2 text-xs">
        <span class="rounded-full bg-slate-100 px-3 py-1">{{ quiz.question_count }} questions</span>
        <span class="rounded-full bg-slate-100 px-3 py-1">{{ quiz.time_limit_minutes }} min</span>
        <span class="rounded-full bg-slate-100 px-3 py-1">Pass mark {{ quiz.pass_percent }}%</span>
        <span v-if="quiz.best_percent != null" class="rounded-full px-3 py-1" :class="quiz.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'">
          Your best: {{ quiz.best_percent }}% ({{ quiz.attempts_count }} {{ quiz.attempts_count === 1 ? 'attempt' : 'attempts' }})
        </span>
      </div>

      <p v-if="!questions.length" class="mt-6 text-sm text-slate-500">This quiz has no questions yet.</p>

      <!-- Result + answer review -->
      <div v-else-if="store.result" class="mt-8 space-y-6">
        <div class="rounded-2xl p-6 text-center" :class="store.result.passed ? 'bg-emerald-50' : 'bg-rose-50'">
          <p class="text-4xl font-black" :class="store.result.passed ? 'text-emerald-700' : 'text-rose-700'">{{ store.result.percent }}%</p>
          <h2 class="mt-2 text-lg font-semibold" :class="store.result.passed ? 'text-emerald-800' : 'text-rose-800'">{{ store.result.passed ? 'Passed — well done!' : 'Not passed yet — keep practising' }}</h2>
          <p class="mt-1 text-sm text-slate-600">{{ store.result.score }} of {{ store.result.total_points }} points · pass mark {{ store.result.pass_percent }}% · best {{ store.result.best_percent }}%</p>
        </div>
        <ol class="space-y-4">
          <li v-for="(item, i) in store.result.review" :key="item.question_id" class="rounded-xl border p-4" :class="item.is_correct ? 'border-emerald-200' : 'border-rose-200'">
            <p class="font-medium">{{ i + 1 }}. {{ item.question }}</p>
            <ul class="mt-2 space-y-1 text-sm">
              <li v-for="(option, o) in item.options" :key="o" class="rounded-lg px-3 py-1.5"
                :class="o === item.correct_index ? 'bg-emerald-50 text-emerald-800 font-medium' : o === item.selected_index ? 'bg-rose-50 text-rose-700 line-through' : 'text-slate-600'">
                {{ option }}<span v-if="o === item.correct_index"> ✓</span>
              </li>
            </ul>
            <p v-if="item.explanation" class="mt-2 text-xs text-slate-500">{{ item.explanation }}</p>
          </li>
        </ol>
        <div class="flex flex-wrap gap-3">
          <AppButton @click="retry">Try again</AppButton>
          <router-link v-if="quiz.course?.id" :to="`/student/courses/${quiz.course.id}`" class="px-4 py-3 text-sm text-[#0568a0]">Back to the course →</router-link>
        </div>
      </div>

      <!-- Taking the quiz -->
      <form v-else @submit.prevent="submit()" class="mt-8 space-y-6">
        <!-- Timer + navigator -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap gap-1.5" role="tablist" aria-label="Questions">
            <button v-for="(q, i) in questions" :key="q.id" type="button" @click="index = i" role="tab" :aria-selected="i === index"
              :aria-label="`Question ${i + 1}${answers[q.id] !== undefined ? ', answered' : ''}`"
              class="h-8 w-8 rounded-lg text-xs font-bold transition-all hover:-translate-y-0.5"
              :class="i === index ? 'bg-brand-600 text-white shadow-[0_6px_14px_-6px_rgba(5,104,160,0.8)]' : answers[q.id] !== undefined ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'">
              {{ i + 1 }}
            </button>
          </div>
          <span v-if="secondsLeft !== null" class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold tabular-nums transition-colors"
            :class="secondsLeft <= 30 ? 'animate-pulse bg-rose-50 text-rose-600' : secondsLeft <= 120 ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-700'" role="timer" :aria-label="`Time left ${clock}`">
            <TimerIcon class="h-4 w-4" /> {{ clock }}
          </span>
        </div>
        <div class="h-1.5 overflow-hidden rounded-full bg-slate-100"><div class="h-full bg-gradient-to-r from-brand-600 to-sky-400 transition-all duration-500" :style="{ width: `${answeredCount / questions.length * 100}%` }"></div></div>

        <Transition name="q" mode="out-in">
          <fieldset v-if="question" :key="question.id" class="space-y-3">
            <legend class="mb-4 text-lg font-semibold"><span class="mr-2 text-brand-600">{{ index + 1 }}.</span>{{ question.question }}</legend>
            <label v-for="(option, optionIndex) in question.options" :key="optionIndex"
              class="group flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 transition-all hover:-translate-y-0.5 hover:border-brand-600/50 hover:shadow-md"
              :class="answers[question.id] === optionIndex ? 'border-brand-600 bg-brand-50 shadow-sm' : 'border-slate-200'">
              <input type="radio" :name="`question-${question.id}`" :value="optionIndex" v-model="answers[question.id]" class="sr-only" />
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-all"
                :class="answers[question.id] === optionIndex ? 'bg-brand-600 text-white scale-110' : 'bg-slate-100 text-slate-500 group-hover:bg-brand-50 group-hover:text-brand-600'">{{ 'ABCDEF'[optionIndex] }}</span>
              <span class="flex-1">{{ option }}</span>
              <CheckIcon v-if="answers[question.id] === optionIndex" class="h-5 w-5 text-brand-600 animate-pop" />
            </label>
            <p class="pt-1 text-[11px] text-slate-400">Tip: press 1–{{ question.options.length }} to choose, Enter for next.</p>
          </fieldset>
        </Transition>

        <div class="flex items-center justify-between gap-3">
          <AppButton variant="ghost" :icon="ChevronLeftIcon" @click="index--" :disabled="index === 0 || store.isSubmitting">Previous</AppButton>
          <AppButton v-if="index < questions.length - 1" @click="index++" :disabled="answers[question.id] === undefined">Next question <ChevronRightIcon class="h-4 w-4" /></AppButton>
          <AppButton v-else type="submit" :disabled="!allAnswered" :loading="store.isSubmitting">Submit answers</AppButton>
        </div>
        <p v-if="index === questions.length - 1 && !allAnswered" class="text-right text-xs text-amber-700">{{ questions.length - answeredCount }} question(s) still unanswered — use the numbers above.</p>
      </form>
    </section>

    <!-- Confetti when passing -->
    <div v-if="celebrate" class="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      <span v-for="n in 60" :key="n" class="confetti" :style="confettiStyle(n)"></span>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, TimerIcon } from 'lucide-vue-next'
import { useRoute } from 'vue-router'
import { useQuizStore } from '@/stores/quiz'
import { useToastStore } from '@/stores/toast'
import AppButton from '@/components/common/AppButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute(), store = useQuizStore(), toast = useToastStore()
const index = ref(0), answers = reactive({})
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
  const endsAt = Date.now() + minutes * 60_000
  secondsLeft.value = minutes * 60
  tick = setInterval(() => {
    secondsLeft.value = Math.max(0, Math.round((endsAt - Date.now()) / 1000))
    if (secondsLeft.value === 0) {
      clearInterval(tick)
      if (!store.result) { toast.warning('Time is up ⏰', 'Your answers were submitted automatically.'); submit(true) }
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
  if (store.result || !question.value || event.metaKey || event.ctrlKey || event.altKey || ['INPUT', 'TEXTAREA'].includes(event.target?.tagName) && event.target.type !== 'radio') return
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
  if (quiz.value) startTimer()
}
const load = async () => {
  stopTimer()
  retry()
  await store.fetchQuiz(route.params.quizId)
  startTimer()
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
.confetti { position: absolute; top: -20px; border-radius: 2px; animation-name: fall; animation-timing-function: cubic-bezier(0.25, 0.6, 0.4, 1); animation-fill-mode: forwards; }
@keyframes fall { to { top: 105%; transform: rotate(720deg) translateX(40px); opacity: 0.2; } }
@media (prefers-reduced-motion: reduce) { .confetti { display: none; } }
</style>
