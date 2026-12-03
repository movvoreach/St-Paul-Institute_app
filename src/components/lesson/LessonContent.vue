<template>
  <div class="text-slate-800">
    <div class="mb-6 flex gap-6 overflow-x-auto border-b border-slate-200" role="tablist">
      <button v-for="tab in ['Overview', 'Resources', 'Notes']" :key="tab" role="tab" :aria-selected="activeTab === tab" @click="activeTab = tab"
        class="relative shrink-0 pb-3 text-base font-bold transition-colors" :class="activeTab === tab ? 'text-slate-900' : 'text-slate-500 hover:text-slate-900'">
        {{ tab }}<span v-if="activeTab === tab" class="absolute inset-x-0 bottom-0 h-0.5 bg-current"></span>
      </button>
    </div>
    <div v-if="activeTab === 'Overview'" class="text-sm leading-7">
      <p v-if="lesson.summary" class="mb-4 text-slate-500">{{ lesson.summary }}</p>
      <div v-if="bodyHtml" v-html="bodyHtml" class="lesson-body"></div>
      <p v-else class="text-slate-500">No written content has been added to this lesson.</p>
    </div>
    <div v-else-if="activeTab === 'Resources'" class="space-y-3 text-sm">
      <a v-if="safeResourceUrl" :href="safeResourceUrl" target="_blank" rel="noopener noreferrer" class="block text-[#0568a0] underline">Open lesson resource ↗</a>
      <p v-else class="text-slate-500">No resources have been added to this lesson.</p>
    </div>
    <div v-else>
      <label for="lesson-notes" class="text-sm font-medium">Your notes</label>
      <textarea id="lesson-notes" v-model="personalNotes" rows="6" class="mt-2 w-full rounded-lg border border-slate-300 p-3 text-sm focus:outline-[#0568a0]" placeholder="Write your notes here…"></textarea>
      <div class="mt-3 flex flex-wrap justify-between gap-3 text-xs text-slate-500">
        <span>{{ noteStatus }}</span>
        <button @click="exportNotes" class="text-[#0568a0] font-semibold">Export Markdown</button>
      </div>
    </div>
  </div>
</template>
<script setup>
import { computed, ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { renderLessonBody } from '@/utils/richText'
const props = defineProps({ lesson: { type: Object, required: true } })
const auth = useAuthStore()
const activeTab = ref('Overview')
const personalNotes = ref('')
const noteStatus = ref('Notes are saved on this device.')
// Sanitised: lesson text may be HTML or Markdown written by teachers.
const bodyHtml = computed(() => renderLessonBody(props.lesson.content || props.lesson.body))
const key = computed(() => `spi-notes:${auth.user?.id}:${props.lesson.id}`)
const safeResourceUrl = computed(() => {
  const value = props.lesson.external_url || props.lesson.file_url || props.lesson.metadata?.resource_url || (props.lesson.content_type === 'file' ? props.lesson.video_url : '')
  if (!value) return ''
  try { const url = new URL(value, window.location.origin); return ['http:', 'https:'].includes(url.protocol) ? url.href : '' } catch { return '' }
})
watch(key, () => {
  activeTab.value = 'Overview'
  try { personalNotes.value = localStorage.getItem(key.value) || '' } catch { personalNotes.value = ''; noteStatus.value = 'Local storage is unavailable.' }
}, { immediate: true, flush: 'sync' })
watch(personalNotes, value => {
  try { localStorage.setItem(key.value, value); noteStatus.value = 'Notes saved on this device.' } catch { noteStatus.value = 'Unable to save notes on this device.' }
}, { flush: 'sync' })
const exportNotes = () => {
  const url = URL.createObjectURL(new Blob([`# ${props.lesson.title}\n\n${personalNotes.value}`], { type: 'text/markdown;charset=utf-8' }))
  const link = document.createElement('a'); link.href = url; link.download = `lesson-${props.lesson.id}-notes.md`; link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
</script>
<style scoped>
.lesson-body :deep(h2), .lesson-body :deep(h3), .lesson-body :deep(h4) { font-weight: 700; margin: 1.25rem 0 0.5rem; color: #0f172a; }
.lesson-body :deep(h2) { font-size: 1.15rem; }
.lesson-body :deep(h3) { font-size: 1.05rem; }
.lesson-body :deep(p) { margin: 0.5rem 0; }
.lesson-body :deep(ul) { list-style: disc; padding-left: 1.4rem; margin: 0.5rem 0; }
.lesson-body :deep(ol) { list-style: decimal; padding-left: 1.4rem; margin: 0.5rem 0; }
.lesson-body :deep(li) { margin: 0.2rem 0; }
.lesson-body :deep(code) { background: #f1f5f9; padding: 0.1rem 0.35rem; border-radius: 0.3rem; font-size: 0.85em; }
.lesson-body :deep(pre code) { background: none; padding: 0; }
.lesson-body :deep(blockquote) { border-left: 3px solid #0568a0; padding-left: 0.9rem; color: #475569; margin: 0.75rem 0; }
.lesson-body :deep(a) { color: #0568a0; text-decoration: underline; }
.lesson-body :deep(pre) { overflow-x: auto; background: #f1f5f9; padding: 1rem; border-radius: 0.5rem; }
</style>
