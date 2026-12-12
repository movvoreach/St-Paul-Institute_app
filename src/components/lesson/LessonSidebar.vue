<template>
  <nav class="course-outline" :aria-label="km ? 'មាតិកាវគ្គសិក្សា' : 'Course content'">
    <div class="outline-topline">
      <h3><LayersIcon aria-hidden="true" />{{ km ? 'មាតិកាវគ្គសិក្សា' : 'Course content' }}</h3>
      <span>{{ completedCount }}/{{ totalCount }} · {{ progressPercentage }}%</span>
    </div>

    <div ref="listRef" class="outline-scroll">
      <section v-for="(chapter, c) in chapters" :key="chapter.title" class="outline-section-wrap">
        <button
          class="outline-section"
          :class="{ 'is-current': hasCurrent(chapter) }"
          @click="open[c] = !open[c]"
          :aria-expanded="!!open[c]"
          :aria-controls="`module-${c}`"
        >
          <ChevronDownIcon class="outline-chevron" :class="{ 'is-open': open[c] }" aria-hidden="true" />
          <span class="outline-section-title">{{ sectionTitle(chapter.title, c) }}</span>
          <span class="outline-section-count">{{ chapter.done }}/{{ chapter.lessons.length }}</span>
        </button>

        <ul v-show="open[c]" :id="`module-${c}`" class="outline-lessons">
          <li v-for="(lesson, i) in chapter.lessons" :key="lesson.id">
            <button
              :data-lesson="lesson.id"
              class="outline-lesson"
              :class="{ 'is-current': isCurrent(lesson), 'is-locked': lesson.isLocked }"
              :disabled="lesson.isLocked"
              :aria-current="isCurrent(lesson) ? 'step' : undefined"
              @click="$emit('select', lesson.id)"
            >
              <span class="outline-lesson-copy">
                <span class="outline-lesson-title">{{ lessonTitle(lesson.title, i) }}</span>
                <span class="outline-lesson-meta">
                  <component :is="typeIcon(lesson.content_type)" aria-hidden="true" />
                  {{ lesson.duration || (lesson.duration_minutes ? `${lesson.duration_minutes} min` : '') || lesson.content_type }}
                </span>
              </span>
              <LockKeyhole v-if="lesson.isLocked" class="outline-item-status is-locked-icon" aria-label="Locked" />
              <CheckIcon v-else-if="isDone(lesson)" class="outline-item-status is-done" aria-label="Completed" />
            </button>
          </li>
        </ul>
      </section>
    </div>
  </nav>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import {
  CheckIcon, LayersIcon, ChevronDownIcon, LockKeyhole,
  VideoIcon, FileTextIcon, HelpCircleIcon, ClipboardCheckIcon, PaperclipIcon,
} from 'lucide-vue-next'
import { useLangStore } from '@/stores/lang'

const props = defineProps({
  lessons: { type: Array, required: true },
  currentLessonId: { type: [Number, String], default: null },
  completedLessons: { type: Array, default: () => [] },
})
defineEmits(['select'])
const km = computed(() => useLangStore().isKhmer)

const isCurrent = lesson => String(props.currentLessonId) === String(lesson.id)
const isDone = lesson => props.completedLessons.includes(lesson.id)
const hasCurrent = chapter => chapter.lessons.some(isCurrent)
const sectionTitle = (title, index) => /^(module|section|chapter|unit|part)\b/i.test(title) ? title : `Section ${index + 1}: ${title}`
const lessonTitle = (title, index) => /^(lesson\s*\d|\d+[.)])/i.test(title) ? title : `${index + 1}. ${title}`
const typeIcon = type => ({ video: VideoIcon, quiz: HelpCircleIcon, assignment: ClipboardCheckIcon, file: PaperclipIcon }[type] || FileTextIcon)

const chapters = computed(() => {
  const groups = []
  for (const lesson of props.lessons) {
    const title = lesson.module_title || lesson.moduleTitle || 'Lessons'
    let group = groups.find(item => item.title === title)
    if (!group) groups.push(group = { title, lessons: [], done: 0 })
    group.lessons.push(lesson)
    if (isDone(lesson)) group.done++
  }
  return groups
})
const totalCount = computed(() => props.lessons.length)
const completedCount = computed(() => props.lessons.filter(isDone).length)
const progressPercentage = computed(() => totalCount.value ? Math.round(completedCount.value / totalCount.value * 100) : 0)

const open = reactive({})
const listRef = ref(null)
watch(() => [props.currentLessonId, chapters.value.length], async () => {
  const index = chapters.value.findIndex(hasCurrent)
  if (index >= 0) open[index] = true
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
  display: flex;
  height: 100%;
  min-height: 220px;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #dce2eb;
  border-radius: 12px;
  background: #fff;
  color: #17305f;
}

.outline-topline {
  display: flex;
  min-height: 51px;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border-bottom: 1px solid #e1e6ee;
  padding: 0 15px;
}

.outline-topline h3 {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: #172033;
  font-size: 14px;
  font-weight: 700;
}

.outline-topline h3 svg { width: 17px; height: 17px; color: #52657f; }
.outline-topline > span { flex: none; color: #748196; font-size: 12px; font-variant-numeric: tabular-nums; }

.outline-scroll { min-height: 0; flex: 1; overflow-y: auto; }
.outline-section-wrap + .outline-section-wrap { border-top: 1px solid #edf0f4; }

.outline-section {
  display: flex;
  width: 100%;
  min-height: 39px;
  align-items: center;
  gap: 7px;
  border: 0;
  padding: 7px 11px;
  background: #fff;
  color: #0756a4;
  text-align: left;
  cursor: pointer;
}

.outline-section:hover { background: #f2f7fc; }
.outline-section.is-current { background: #1470bf; color: #fff; }
.outline-section:focus-visible, .outline-lesson:focus-visible { outline: 2px solid #0b63b6; outline-offset: -2px; }
.outline-chevron { width: 14px; height: 14px; flex: none; transform: rotate(-90deg); transition: transform 150ms ease; }
.outline-chevron.is-open { transform: rotate(0deg); }
.outline-section-title { min-width: 0; flex: 1; overflow: hidden; font-size: 13px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.outline-section-count { flex: none; font-size: 11px; opacity: .75; }

.outline-lessons { margin: 0; padding: 2px 0 6px; list-style: none; }
.outline-lesson {
  display: flex;
  width: 100%;
  min-height: 48px;
  align-items: center;
  gap: 9px;
  border: 0;
  border-left: 3px solid transparent;
  padding: 7px 13px 7px 33px;
  background: #fff;
  color: #174d9a;
  text-align: left;
  cursor: pointer;
}

.outline-lesson:hover:not(:disabled) { background: #f5f8fc; }
.outline-lesson.is-current { border-left-color: #1470bf; background: #edf5fc; color: #0b3f7d; }
.outline-lesson.is-locked { color: #758197; cursor: not-allowed; }
.outline-lesson-copy { min-width: 0; flex: 1; }
.outline-lesson-title { display: block; overflow: hidden; font-size: 13px; line-height: 1.45; text-overflow: ellipsis; white-space: nowrap; }
.outline-lesson.is-current .outline-lesson-title { font-weight: 700; }
.outline-lesson-meta { display: flex; align-items: center; gap: 5px; margin-top: 2px; color: #7a8799; font-size: 11px; }
.outline-lesson-meta svg { width: 12px; height: 12px; }
.outline-item-status { width: 14px; height: 14px; flex: none; }
.outline-item-status.is-locked-icon { color: #6d7888; }
.outline-item-status.is-done { color: #16834c; }

@media (max-width: 640px) {
  .course-outline { border-radius: 9px; }
  .outline-lesson { padding-left: 28px; }
}
</style>
