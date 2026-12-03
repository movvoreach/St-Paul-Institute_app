<template>
  <div class="flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
    <!-- Header -->
    <div class="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5">
      <h3 class="flex items-center gap-2 text-base font-bold text-slate-900"><LayersIcon class="h-4 w-4 text-slate-500" /> Course content</h3>
      <span class="text-xs text-slate-500 tabular-nums">{{ completedCount }}/{{ totalCount }} · {{ progressPercentage }}%</span>
    </div>

    <!-- Sections -->
    <div ref="listRef" class="max-h-[60vh] flex-1 overflow-y-auto xl:max-h-none">
      <section v-for="(chapter, c) in chapters" :key="chapter.title" class="border-b border-slate-200 last:border-b-0">
        <button @click="open[c] = !open[c]" :aria-expanded="open[c]"
          class="flex w-full items-start gap-3 bg-slate-100 px-4 py-3.5 text-left transition-colors hover:bg-slate-200/70">
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-bold leading-snug text-slate-900">Section {{ c + 1 }}: {{ chapter.title }}</span>
            <span class="mt-0.5 block text-xs text-slate-500">{{ chapter.done }} / {{ chapter.lessons.length }}<template v-if="chapter.minutes"> | {{ chapter.minutes }}min</template></span>
          </span>
          <ChevronDownIcon class="mt-0.5 h-4 w-4 shrink-0 text-slate-600 transition-transform duration-200" :class="{ 'rotate-180': open[c] }" />
        </button>

        <ul v-show="open[c]">
          <li v-for="(lesson, i) in chapter.lessons" :key="lesson.id">
            <button :data-lesson="lesson.id" @click="$emit('select', lesson.id)" :aria-current="isCurrent(lesson) ? 'step' : undefined"
              class="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors"
              :class="isCurrent(lesson) ? 'bg-brand-50' : 'hover:bg-slate-50'">
              <span class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border"
                :class="isDone(lesson) ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-400 bg-white'" aria-hidden="true">
                <CheckIcon v-if="isDone(lesson)" class="h-3 w-3" stroke-width="3" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block text-sm leading-snug" :class="isCurrent(lesson) ? 'font-bold text-slate-900' : 'text-slate-700'">{{ i + 1 }}. {{ lesson.title }}</span>
                <span class="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <component :is="typeIcon(lesson.content_type)" class="h-3.5 w-3.5" />
                  {{ lesson.duration || (lesson.duration_minutes ? `${lesson.duration_minutes}min` : '') || lesson.content_type }}
                  <span class="sr-only">{{ isDone(lesson) ? '(completed)' : '' }}</span>
                </span>
              </span>
            </button>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { CheckIcon, LayersIcon, ChevronDownIcon, VideoIcon, FileTextIcon, HelpCircleIcon, ClipboardCheckIcon, PaperclipIcon } from 'lucide-vue-next'

const props = defineProps({
  lessons: { type: Array, required: true },
  currentLessonId: { type: [Number, String], default: null },
  completedLessons: { type: Array, default: () => [] },
})
defineEmits(['select'])

const isCurrent = lesson => String(props.currentLessonId) === String(lesson.id)
const isDone = lesson => props.completedLessons.includes(lesson.id)
const typeIcon = type => ({ video: VideoIcon, quiz: HelpCircleIcon, assignment: ClipboardCheckIcon, file: PaperclipIcon }[type] || FileTextIcon)

const chapters = computed(() => {
  const groups = []
  for (const lesson of props.lessons) {
    const title = lesson.module_title || lesson.moduleTitle || 'Lessons'
    let group = groups.find(g => g.title === title)
    if (!group) groups.push(group = { title, lessons: [], done: 0, minutes: 0 })
    group.lessons.push(lesson)
    group.minutes += Number(lesson.duration_minutes) || 0
    if (isDone(lesson)) group.done++
  }
  return groups
})
const totalCount = computed(() => props.lessons.length)
const completedCount = computed(() => props.lessons.filter(isDone).length)
const progressPercentage = computed(() => totalCount.value ? Math.round(completedCount.value / totalCount.value * 100) : 0)

// Open the chapter of the current lesson and scroll it into view.
const open = reactive({})
const listRef = ref(null)
watch(() => [props.currentLessonId, chapters.value.length], async () => {
  const index = chapters.value.findIndex(ch => ch.lessons.some(isCurrent))
  if (index >= 0) open[index] = true
  else if (chapters.value.length && !Object.keys(open).length) open[0] = true
  await nextTick()
  listRef.value?.querySelector(`[data-lesson="${props.currentLessonId}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}, { immediate: true })
</script>
