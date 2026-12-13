<template>
  <nav ref="listRef" class="course-outline" :aria-label="km ? 'មាតិកាវគ្គសិក្សា' : 'Course content'">
    <section v-for="(chapter, c) in chapters" :key="chapter.key">
      <button
        type="button" class="section-link"
        :aria-expanded="!!open[c]" :aria-controls="`module-${c}`"
        @click="open[c] = !open[c]"
      >
        <ChevronRight aria-hidden="true" />
        <span>{{ sectionTitle(chapter.title, c) }}</span>
      </button>
      <ul v-show="open[c]" :id="`module-${c}`">
        <li v-for="(lesson, i) in chapter.lessons" :key="lesson.id">
          <button
            type="button" :data-lesson="lesson.id" :disabled="lesson.isLocked"
            :aria-expanded="!!expanded[lesson.id]" :aria-controls="`lesson-${lesson.id}`"
            @click="expanded[lesson.id] = !expanded[lesson.id]"
          >
            <LockKeyhole v-if="lesson.isLocked" :aria-label="km ? 'ជាប់សោ' : 'Locked'" />
            <ChevronRight v-else aria-hidden="true" />
            <span>{{ lessonTitle(lesson.title, i) }}</span>
            <CheckIcon v-if="isDone(lesson)" class="done" :aria-label="km ? 'បានបញ្ចប់' : 'Completed'" />
          </button>
          <ul v-if="!lesson.isLocked" v-show="expanded[lesson.id]" :id="`lesson-${lesson.id}`">
            <li v-for="(item, index) in contentItems(lesson)" :key="item.key">
              <button type="button" class="content-link"
                :aria-current="isCurrent(lesson) && activePart === item.key ? 'step' : undefined"
                @click="$emit('select', lesson.id, item.key)">
                <component :is="item.icon" :class="{ 'pdf-icon': item.pdf }" aria-hidden="true" />
                <span class="item-number">{{ i + 1 }}.{{ index + 1 }}</span>
                <span class="item-title" :title="item.label">{{ item.label }}</span>
                <span v-if="item.duration" class="item-duration">{{ item.duration }}</span>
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
import { FileText, Video, Paperclip, NotebookPen, ClipboardList, BookOpen, CheckIcon, ChevronRight, LockKeyhole } from 'lucide-vue-next'
import { useLangStore } from '@/stores/lang'
import { lessonResources } from '@/utils/lessonResources'

const props = defineProps({
  activePart: { type: String, default: 'Overview' },
  lessons: { type: Array, required: true },
  currentLessonId: { type: [Number, String], default: null },
  completedLessons: { type: Array, default: () => [] },
})
defineEmits(['select'])
const km = computed(() => useLangStore().isKhmer)

const isCurrent = lesson => String(props.currentLessonId) === String(lesson.id)
const isDone = lesson => props.completedLessons.includes(lesson.id)
const hasCurrent = chapter => chapter.lessons.some(isCurrent)
const expanded = reactive({})
function sectionTitle(title, index) {
  const name = title.replace(/^(module|section|chapter|unit|part)\s*\d+\s*[:.\-]?\s*/i, '')
  return [`${km.value ? 'ម៉ូឌុលទី' : 'Module '}${index + 1}`, name].filter(Boolean).join(': ')
}
function lessonTitle(title, index) {
  const name = title.replace(/^(?:lesson\s*\d+\s*[:.\-]?|\d+[.)])\s*/i, '')
  return [`${km.value ? 'មេរៀនទី' : 'Lesson '}${index + 1}`, name].filter(Boolean).join(': ')
}
function contentItems(lesson) {
  const items = []
  const title = lesson.title.trim()
  const minutes = Number(lesson.duration_minutes)
  const duration = minutes > 0 ? ` · ${minutes} ${km.value ? 'នាទី' : 'min'}` : ''
  if (!['file', 'url'].includes(lesson.content_type) && (lesson.videoUrl || lesson.video_url)) {
    items.push({ key: 'Video', label: (km.value ? 'មើលវីដេអូ៖ ' : 'Watch: ') + title, duration, icon: Video })
  }
  if (['quiz', 'assignment'].includes(lesson.content_type)) {
    const quiz = lesson.content_type === 'quiz'
    items.push({ key: 'Work', label: quiz ? (km.value ? 'តេស្ត' : 'Quiz') : (km.value ? 'កិច្ចការ' : 'Assignment'), icon: ClipboardList })
  }
  if (lesson.summary?.trim() || lesson.content?.trim() || lesson.body?.trim()) {
    items.push({ key: 'Overview', label: (km.value ? 'អានមេរៀន៖ ' : 'Read: ') + title, icon: BookOpen })
  }
  const resources = lessonResources(lesson)
  if (resources.length) {
    const pdf = resources.some(file => file.isPdf)
    const label = pdf && resources.length === 1 ? 'PDF' : (km.value ? 'ឯកសារ' : 'Resources')
    items.push({ key: 'Resources', label: label + ': ' + title, pdf, icon: pdf ? FileText : Paperclip })
  }
  items.push({ key: 'Notes', label: (km.value ? 'កំណត់ចំណាំរបស់ខ្ញុំ៖ ' : 'My notes: ') + title, icon: NotebookPen })
  return items
}
const chapters = computed(() => {
  const groups = new Map()
  for (const lesson of props.lessons) {
    const title = lesson.module_title || lesson.moduleTitle || ''
    const key = lesson.course_module_id ?? lesson.module_number ?? title
    if (!groups.has(key)) groups.set(key, { key, title, lessons: [] })
    groups.get(key).lessons.push(lesson)
  }
  return [...groups.values()]
})
const open = reactive({})
const listRef = ref(null)
watch(() => [props.currentLessonId, chapters.value.length], async () => {
  const index = chapters.value.findIndex(hasCurrent)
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
  flex: none;
  max-height: 55vh;
  overflow-y: auto;
  padding: 10px 16px;
  background: #f6f6f6;
  border: 1px solid #dedede;
  border-radius: 6px;
  color: #006da4;
  font-size: 15px;
  line-height: 1.55;
}
ul { margin: 0; padding: 0 0 4px 12px; list-style: none; }
button {
  display: flex;
  align-items: flex-start;
  width: 100%;
  gap: 8px;
  padding: 5px 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
button span { min-width: 0; overflow-wrap: anywhere; }
.content-link { font-size: 14px; padding-left: 12px; }
.item-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.item-duration { flex: none; white-space: nowrap; font-variant-numeric: tabular-nums; }
.content-link .item-number { flex: none; font-variant-numeric: tabular-nums; font-weight: 600; }
.section-link { font-weight: 700; gap: 6px; }
button[aria-current] { font-weight: 600; }
svg { flex: none; width: 18px; height: 18px; margin-top: 3px; color: #858d93; }
[aria-expanded="true"] svg:first-child { transform: rotate(90deg); }
[aria-current] svg { color: inherit; }
button svg.done { color: #107451; }
button svg.pdf-icon { color: #be2735; }
button:disabled { color: #637289; cursor: not-allowed; }
button:hover:not(:disabled) span { text-decoration: underline; }
button:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
</style>
