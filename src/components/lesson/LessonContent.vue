<template>
  <div class="text-slate-800">
    <h2 class="mb-4 text-lg font-bold text-slate-900">{{ km ? TAB_KM[activeTab] : TAB_EN[activeTab] }}</h2>
    <div v-if="activeTab === 'Overview'" class="max-w-3xl text-[15px] leading-7 text-slate-700">
      <p v-if="lesson.summary" class="mb-5 border-l-4 border-brand-600 bg-white py-2 pl-4 pr-3 text-slate-600">{{ lesson.summary }}</p>
      <div v-if="bodyHtml" ref="bodyRef" v-html="bodyHtml" class="lesson-body" @click="onBodyClick"></div>
      <p v-else class="text-slate-500">{{ tr('No written content has been added to this lesson.', 'មេរៀននេះមិនទាន់មានអត្ថបទទេ។') }}</p>
    </div>
    <div v-else-if="activeTab === 'Resources'" class="space-y-3 text-sm">
      <div v-for="(resource, index) in resources" :key="resource.href" class="flex flex-wrap items-center gap-3">
        <button v-if="resource.isPdf" type="button" :aria-pressed="preview === resource.href"
          class="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 font-semibold text-red-800 hover:bg-red-100"
          @click="preview = preview === resource.href ? '' : resource.href">
          <FileText class="size-5" aria-hidden="true" />
          {{ preview === resource.href ? (km ? 'លាក់ PDF' : 'Hide PDF') : (km ? 'មើល PDF' : 'View PDF') }}
        </button>
        <a :href="resource.href" target="_blank" rel="noopener noreferrer" class="break-all text-[#0568a0] underline">
          {{ resource.name || (km ? 'ឯកសារមេរៀន ' : 'Lesson resource ') + (index + 1) }} ↗
        </a>
      </div>
      <iframe v-if="preview" :src="preview" :title="km ? 'មើលឯកសារ PDF' : 'PDF viewer'"
        class="h-[65vh] w-full rounded-lg border border-slate-200" referrerpolicy="no-referrer"></iframe>
    </div>
    <div v-else>
      <label for="lesson-notes" class="text-sm font-medium">{{ tr('Your notes', 'កំណត់ចំណាំរបស់អ្នក') }}</label>
      <textarea id="lesson-notes" v-model="personalNotes" rows="6" class="mt-2 w-full rounded-lg border border-slate-300 p-3 text-sm focus:outline-[#0568a0]" :placeholder="tr('Write your notes here…', 'សរសេរកំណត់ចំណាំនៅទីនេះ…')"></textarea>
      <div class="mt-3 flex flex-wrap justify-between gap-3 text-xs text-slate-500">
        <span>{{ tr(noteStatus) }}</span>
        <button class="font-semibold text-blue-700" @click="saveAccount">{{ km ? 'រក្សាទុកក្នុងគណនី' : 'Save to account' }}</button>
        <button @click="exportNotes" class="text-[#0568a0] font-semibold">{{ tr('Export Markdown', 'ទាញយកជា Markdown') }}</button>
      </div>
    </div>
  </div>
</template>
<script setup>
import { tr } from '@/utils/tr'
import api from '@/services/api'
import { lessonResources } from '@/utils/lessonResources'
import { FileText } from 'lucide-vue-next'
import { computed, nextTick, ref, watch } from 'vue'
import { useLangStore } from '@/stores/lang'
import { useAuthStore } from '@/stores/auth'
import { renderLessonBody } from '@/utils/richText'
const props = defineProps({ lesson: { type: Object, required: true } })
const auth = useAuthStore()
const activeTab = defineModel('activeTab', { default: 'Overview' })
const resources = computed(() => lessonResources(props.lesson))
const preview = ref('')
watch(resources, files => {
  preview.value = files.find(file => file.isPdf)?.href || ''
}, { immediate: true })
const tabs = computed(() => resources.value.length ? ['Overview', 'Resources', 'Notes'] : ['Overview', 'Notes'])
watch([activeTab, tabs], () => {
  if (!tabs.value.includes(activeTab.value)) activeTab.value = 'Overview'
}, { immediate: true })
const km = computed(() => useLangStore().isKhmer)
const TAB_EN = { Overview: 'Reading', Resources: 'Resources', Notes: 'My notes' }
const TAB_KM = { Overview: 'អានមេរៀន', Resources: 'ឯកសារ', Notes: 'កំណត់ចំណាំ' }

const personalNotes = ref('')
const noteStatus = ref(['Notes are saved on this device.', 'កំណត់ចំណាំត្រូវបានរក្សាទុកក្នុងឧបករណ៍នេះ។'])
// Sanitised: lesson text may be HTML or Markdown written by teachers.
const bodyHtml = computed(() => renderLessonBody(props.lesson.content || props.lesson.body))
// Give every code block a "Copy" button (added after v-html renders).
const bodyRef = ref(null)
watch([() => bodyHtml.value, activeTab], async () => {
  await nextTick()
  bodyRef.value?.querySelectorAll('pre').forEach(pre => {
    if (pre.parentElement?.classList.contains('code-block')) return
    const wrap = document.createElement('div'); wrap.className = 'code-block'
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'code-copy'; btn.textContent = tr('Copy', 'ចម្លង')
    pre.replaceWith(wrap); wrap.append(btn, pre)
  })
}, { immediate: true })
const onBodyClick = async event => {
  const btn = event.target.closest?.('.code-copy')
  if (!btn) return
  try { await navigator.clipboard.writeText(btn.nextElementSibling?.innerText || ''); btn.textContent = tr('Copied ✓', 'បានចម្លង ✓') }
  catch { btn.textContent = tr('Copy failed', 'ចម្លងមិនបាន') }
  setTimeout(() => { btn.textContent = tr('Copy', 'ចម្លង') }, 1500)
}
const key = computed(() => `spi-notes:${auth.user?.id}:${props.lesson.id}`)
async function saveAccount() {
  const original = key.value
  try {
    await api.put('/lessons/'+props.lesson.id+'/journal', {notes:personalNotes.value})
    if (key.value === original) noteStatus.value = ['Saved to account.', 'បានរក្សាទុកក្នុងគណនី។']
  } catch { if (key.value === original) noteStatus.value = ['Account save failed. Check connection and 10,000 character limit.', 'រក្សាទុកក្នុងគណនីមិនបាន។ សូមពិនិត្យអ៊ីនធឺណិត និងកុំឲ្យលើស 10,000 តួអក្សរ។'] }
}
watch(key, async current => {

  try { personalNotes.value = localStorage.getItem(key.value) || '' } catch { personalNotes.value = ''; noteStatus.value = ['Local storage is unavailable.', 'ឧបករណ៍នេះមិនអាចរក្សាទុកទិន្នន័យបានទេ។'] }
  if (!personalNotes.value) {
    try {
      const {data} = await api.get('/lessons/'+props.lesson.id+'/journal')
      if (current === key.value && !personalNotes.value && data.notes) personalNotes.value = data.notes
    } catch { if (current === key.value) noteStatus.value = ['Account notes unavailable.', 'មិនអាចទាញកំណត់ចំណាំពីគណនីបានទេ។'] }
  }
}, { immediate: true, flush: 'sync' })
watch(personalNotes, value => {
  try { localStorage.setItem(key.value, value); noteStatus.value = ['Notes saved on this device.', 'បានរក្សាទុកក្នុងឧបករណ៍នេះ។'] } catch { noteStatus.value = ['Unable to save notes on this device.', 'មិនអាចរក្សាទុកក្នុងឧបករណ៍នេះបានទេ។'] }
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
.lesson-body :deep(pre code) { background: none; padding: 0; font-size: inherit; color: inherit; }
.lesson-body :deep(blockquote) { border-left: 3px solid #0568a0; padding-left: 0.9rem; color: #475569; margin: 0.75rem 0; }
.lesson-body :deep(a) { color: #0568a0; text-decoration: underline; }
/* Dark, editor-style code blocks */
.lesson-body :deep(.code-block) { position: relative; margin: 1rem 0; }
.lesson-body :deep(pre) { overflow-x: auto; margin: 1rem 0; background: #0f172a; color: #e2e8f0; padding: 1rem 1.25rem; border-radius: 0.75rem; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.8125rem; line-height: 1.55; tab-size: 2; }
.lesson-body :deep(.code-block pre) { margin: 0; padding-right: 5rem; }
.lesson-body :deep(.code-copy) { position: absolute; top: 0.6rem; right: 0.6rem; border: 1px solid rgba(255,255,255,.2); border-radius: 0.4rem; padding: 0.15rem 0.6rem; font-size: 0.75rem; font-weight: 600; color: #cbd5e1; background: rgba(255,255,255,.06); transition: background .15s, color .15s; }
.lesson-body :deep(.code-copy:hover) { background: rgba(255,255,255,.15); color: #fff; }
</style>
