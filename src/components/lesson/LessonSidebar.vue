<template>
  <div class="card flex h-full flex-col overflow-hidden">
    <!-- Course progress -->
    <div class="border-b border-slate-200 bg-gradient-to-br from-brand-50 to-white p-5">
      <div class="flex items-center gap-4">
        <ProgressRing :value="progressPercentage" :size="56" :stroke="6" :color="progressPercentage >= 100 ? '#059669' : '#0568a0'">
          <span class="text-xs font-black">{{ progressPercentage }}%</span>
        </ProgressRing>
        <div class="min-w-0">
          <h3 class="flex items-center gap-2 text-sm font-bold text-slate-900"><LayersIcon class="h-4 w-4 text-brand-600" /> Course content</h3>
          <p class="mt-0.5 text-xs text-slate-500">{{ completedCount }} of {{ totalCount }} lessons completed</p>
        </div>
      </div>
    </div>

    <!-- Chapters -->
    <div ref="listRef" class="max-h-[60vh] flex-1 overflow-y-auto p-2 xl:max-h-none">
      <section v-for="(chapter, c) in chapters" :key="chapter.title" class="mb-1">
        <button @click="open[c] = !open[c]" :aria-expanded="open[c]"
          class="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50">
          <ChevronRightIcon class="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200" :class="{ 'rotate-90 text-brand-600': open[c] }" />
          <span class="min-w-0 flex-1 truncate text-xs font-bold uppercase tracking-wide text-slate-600">{{ chapter.title }}</span>
          <span class="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold" :class="chapter.done === chapter.lessons.length ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'">{{ chapter.done }}/{{ chapter.lessons.length }}</span>
        </button>
        <div v-show="open[c]" class="space-y-0.5 pb-1">
          <button
            v-for="lesson in chapter.lessons" :key="lesson.id"
            :data-lesson="lesson.id"
            @click="$emit('select', lesson.id)"
            :aria-current="isCurrent(lesson) ? 'step' : undefined"
            class="group relative flex w-full items-start gap-3 rounded-xl py-2.5 pl-4 pr-3 text-left transition-all"
            :class="isCurrent(lesson) ? 'bg-brand-50 text-brand-700 shadow-[inset_3px_0_0_var(--color-brand-600)]' : 'text-slate-600 hover:translate-x-0.5 hover:bg-slate-50'"
          >
            <span class="mt-0.5 shrink-0">
              <CheckCircle2Icon v-if="isDone(lesson)" class="h-4 w-4 text-emerald-600" />
              <span v-else-if="isCurrent(lesson)" class="relative flex h-4 w-4 items-center justify-center">
                <span class="absolute h-4 w-4 animate-ping rounded-full bg-brand-600/30"></span>
                <span class="h-2.5 w-2.5 rounded-full bg-brand-600"></span>
              </span>
              <component v-else :is="typeIcon(lesson.content_type)" class="h-4 w-4 text-slate-400 group-hover:text-brand-600" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="mb-0.5 block text-sm leading-5" :class="isCurrent(lesson) ? 'font-bold' : 'font-medium group-hover:text-slate-900'">{{ lesson.title }}</span>
              <span class="flex items-center gap-1 text-xs text-slate-400"><ClockIcon class="h-3 w-3" /> {{ lesson.duration || '—' }} · <span class="capitalize">{{ lesson.content_type }}</span></span>
            </span>
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { CheckCircle2Icon, ClockIcon, LayersIcon, ChevronRightIcon, VideoIcon, FileTextIcon, HelpCircleIcon, ClipboardCheckIcon, PaperclipIcon } from 'lucide-vue-next'
import ProgressRing from '@/components/common/ProgressRing.vue'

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
    if (!group) groups.push(group = { title, lessons: [], done: 0 })
    group.lessons.push(lesson)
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
