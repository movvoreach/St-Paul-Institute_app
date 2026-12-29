<template>
  <nav ref="listRef" class="course-outline" :aria-label="tr('Course content', 'មាតិកាវគ្គសិក្សា')">
    <section v-for="(chapter, c) in chapters" :key="chapter.key">
      <button type="button" class="module" :aria-expanded="!!open[c]" :aria-controls="`module-${c}`" @click="open[c] = !open[c]">
        <span class="text">{{ sectionTitle(chapter.title, c) }}</span>
        <span class="count">{{ chapter.lessons.filter(isDone).length }}/{{ chapter.lessons.length }}</span>
        <ChevronDown class="chevron" aria-hidden="true" />
      </button>
      <ul v-show="open[c]" :id="`module-${c}`">
        <li v-for="(lesson, i) in chapter.lessons" :key="lesson.id">
          <button type="button" class="lesson" :class="{ current: isCurrent(lesson) }" :data-lesson="lesson.id" :disabled="lesson.isLocked"
            :aria-expanded="!!expanded[lesson.id]" :aria-controls="`lesson-${lesson.id}`" @click="expanded[lesson.id] = !expanded[lesson.id]">
            <LockKeyhole v-if="lesson.isLocked" class="state" :aria-label="tr('Locked', 'ជាប់សោ')" />
            <CircleCheck v-else-if="isDone(lesson)" class="state done" :aria-label="tr('Completed', 'បានបញ្ចប់')" />
            <Circle v-else class="state" aria-hidden="true" />
            <span class="text">{{ lessonTitle(lesson.title, i) }}</span>
            <ChevronDown v-if="!lesson.isLocked" class="chevron" aria-hidden="true" />
          </button>
          <ul v-if="!lesson.isLocked" v-show="expanded[lesson.id]" :id="`lesson-${lesson.id}`">
            <li v-for="(step, index) in lessonSteps(lesson)" :key="step.key">
              <button type="button" class="step" :title="`${step.kind}៖ ${step.title}`"
                :aria-current="isCurrent(lesson) && activePart === step.key ? 'step' : undefined"
                @click="$emit('select', lesson.id, step.key)">
                <span class="number">{{ i + 1 }}.{{ index + 1 }}</span>
                <component :is="step.icon" class="kind" :class="{ pdf: step.pdf }" aria-hidden="true" />
                <span class="text">
                  <span class="label">{{ step.kind }}<template v-if="step.duration"> · {{ step.duration }}</template></span>
                  <span class="title">{{ step.title }}</span>
                </span>
                <CircleCheck v-if="stepDone(lesson, step)" class="state done" :aria-label="tr('Done', 'រួចរាល់')" />
              </button>
            </li>
          </ul>
        </li>
      </ul>
    </section>
  </nav>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { ChevronDown, Circle, CircleCheck, LockKeyhole } from 'lucide-vue-next'
import { tr } from '@/utils/tr'
import { useAuthStore } from '@/stores/auth'
import { groupByModule, lessonSteps, plainTitle } from '@/utils/lessonSteps'
import { watchedPercent } from '@/utils/watchedVideos'

const props = defineProps({
  activePart: { type: String, default: 'Overview' },
  lessons: { type: Array, required: true },
  currentLessonId: { type: [Number, String], default: null },
  completedLessons: { type: Array, default: () => [] },
})
defineEmits(['select'])
const auth = useAuthStore()

const isCurrent = lesson => String(props.currentLessonId) === String(lesson.id)
const isDone = lesson => props.completedLessons.includes(lesson.id)
const stepDone = (lesson, step) => isDone(lesson) || (step.video && watchedPercent(auth.user?.id, lesson.id, step.video.id) >= 90)
function sectionTitle(title, index) {
  const name = title.replace(/^(module|section|chapter|unit|part)\s*\d+\s*[:.\-]?\s*/i, '')
  return [`${tr('Module ', 'ម៉ូឌុលទី')}${index + 1}`, name].filter(Boolean).join(': ')
}
function lessonTitle(title, index) {
  const name = plainTitle(title)
  return [`${tr('Lesson ', 'មេរៀនទី')}${index + 1}`, name].filter(Boolean).join(': ')
}
const chapters = computed(() => groupByModule(props.lessons))
const expanded = reactive({})
const open = reactive({})
const listRef = ref(null)
watch(() => [props.currentLessonId, chapters.value.length], async () => {
  const index = chapters.value.findIndex(chapter => chapter.lessons.some(isCurrent))
  if (index >= 0) {
    open[index] = true
    expanded[props.currentLessonId] = true
  }
  else if (chapters.value.length && !Object.keys(open).length) open[0] = true
  await nextTick()
  const list = listRef.value
  const row = list?.querySelector(`[data-lesson="${props.currentLessonId}"]`)
  if (!list || !row) return
  const top = row.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop
  if (top < list.scrollTop || top + row.offsetHeight > list.scrollTop + list.clientHeight) {
    list.scrollTo({ top: Math.max(0, top - 8), behavior: 'smooth' })
  }
}, { immediate: true })
</script>

<style scoped>
.course-outline {
  --line: #e2e8f0; --soft: #f1f5f9; --ink: #0f172a; --muted: #526274; --accent: #0568a0; --on: #e6f2f9; --ok: #0f7a55;
  flex: none; max-height: 70vh; overflow-y: auto; border: 1px solid var(--line); border-radius: 12px;
  background: #fff; color: var(--ink); font-size: 14px; line-height: 1.5;
}
.dark .course-outline { --line: #23324d; --soft: #16223a; --ink: #e2e8f0; --muted: #a3b1c9; --accent: #7cc4f0; --on: #143049; --ok: #6ee7b7; background: #111b2e; color: var(--ink); }
section + section { border-top: 1px solid var(--line); }
ul { margin: 0; padding: 0; list-style: none; }
button { display: flex; align-items: center; width: 100%; gap: 10px; border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.module { padding: 13px 16px; background: var(--soft); font-weight: 700; }
.count { color: var(--muted); font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; }
.lesson { padding: 11px 16px; border-top: 1px solid var(--line); font-weight: 600; }
.lesson.current { color: var(--accent); }
.step { min-height: 48px; padding: 7px 14px 7px 40px; border-left: 4px solid transparent; }
.step[aria-current] { border-left-color: var(--accent); background: var(--on); }
.number { flex: none; min-width: 26px; color: var(--muted); font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; }
.label { display: block; color: var(--muted); font-size: 12px; }
.title { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.step[aria-current] :is(.title, .number) { color: var(--accent); font-weight: 700; }
svg { flex: none; width: 18px; height: 18px; color: var(--muted); }
.step[aria-current] .kind { color: var(--accent); }
svg.done { color: var(--ok); }
svg.pdf { color: #be2735; }
.dark svg.pdf { color: #fda4af; }
.chevron { width: 16px; height: 16px; transition: transform .15s; }
[aria-expanded="true"] > .chevron { transform: rotate(180deg); }
button:disabled { color: var(--muted); cursor: not-allowed; }
button:hover:not(:disabled):not([aria-current]) { background: var(--soft); }
button:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
</style>
