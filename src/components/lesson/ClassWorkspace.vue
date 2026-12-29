<template>
  <section class="mb-5 rounded-2xl border border-slate-200 bg-white p-4 text-slate-800">
    <div class="flex flex-wrap items-center gap-3">
      <router-link class="font-semibold text-blue-700 hover:underline" :to="{path:'/student/discussions', query:{course_id:course,lesson:lesson}}">
        {{ km ? 'ពិភាក្សាមេរៀននេះ' : 'Discuss this lesson' }}
      </router-link>
      <button class="ml-auto rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-800" @click="open = !open" :aria-expanded="open">
        {{ km ? 'សារឯកជនជាមួយគ្រូ' : 'Message instructor' }}
      </button>
    </div>
    <div v-for="m in meetings" :key="m.id" class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
      <div><strong>{{ m.title }}</strong>
        <p class="text-sm text-slate-600">{{ date(m.starts_at) }} – {{ date(m.ends_at) }}</p>
      </div>
      <a :href="m.url" target="_blank" rel="noopener noreferrer" class="rounded-lg bg-blue-700 px-3 py-2 text-sm text-white">
        {{ km ? 'ចូលថ្នាក់ផ្ទាល់' : 'Join live class' }} ↗
      </a>
    </div>
    <p v-if="error" role="alert" class="mt-2 text-rose-700">{{ error }} <button class="underline" @click="load">{{ km ? 'ព្យាយាមម្ដងទៀត' : 'Retry' }}</button></p>
    <div v-if="open" class="mt-4">
      <template v-if="peer">
        <select v-model="peer" class="w-full rounded-lg border border-slate-300 p-2" :aria-label="tr('Instructor', 'គ្រូ')" :disabled="sending" @change="changePeer">
          <option v-for="(name,id) in contacts" :key="id" :value="Number(id)">{{ name }} · #{{ id }}</option>
        </select>
        <div ref="thread" role="log" class="my-3 max-h-72 space-y-2 overflow-auto">
          <div v-for="m in messages" :key="m.id" class="w-fit max-w-[85%] rounded-xl p-3" :class="m.mine ? 'ml-auto bg-blue-700 text-white' : 'bg-slate-100'">
            <p class="whitespace-pre-wrap break-words">{{ m.body }}</p>
            <small>{{ date(m.time) }}</small>
          </div>
        </div>
        <form class="flex items-end gap-2" @submit.prevent="send">
          <textarea v-model="draft" required maxlength="2000" :disabled="sending" class="min-w-0 flex-1 rounded-lg border border-slate-300 p-2" :placeholder="km ? 'សរសេរសារ…' : 'Private message…'"></textarea>
          <button class="rounded-lg bg-blue-700 px-4 py-2 text-white disabled:opacity-50" :disabled="sending || !draft.trim()">{{ km ? 'ផ្ញើ' : 'Send' }}</button>
        </form>
      </template>
      <p v-else-if="!error">{{ km ? 'មិនមានគ្រូដែលអាចទាក់ទងបាន' : 'No instructor available.' }}</p>
    </div>
  </section>
</template>
<script setup>
import { tr, dateTime } from '@/utils/tr'
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import api from '@/services/api'
const props = defineProps(['course','lesson','km'])
const contacts = ref({}), messages = ref([]), meetings = ref([]), peer = ref(null)
const draft = ref(''), open = ref(false), sending = ref(false), error = ref(''), thread = ref(null)
const date = dateTime
let timer, version = 0
async function load() {
  const current = ++version
  try {
    const { data } = await api.get('/courses/'+props.course+'/collaboration',{ params:{peer:peer.value}, timeout:9000 })
    if (current !== version) return
    const changed = data.messages.at(-1)?.id !== messages.value.at(-1)?.id
    contacts.value = data.contacts
    peer.value = data.peer
    messages.value = data.messages
    meetings.value = data.meetings
    error.value = ''
    await nextTick()
    if (changed && thread.value) thread.value.scrollTop = thread.value.scrollHeight
  } catch {
    if (current !== version) return
    error.value = props.km ? 'មិនអាចផ្ទុកទិន្នន័យបាន' : 'Could not load class workspace.'
    messages.value = []
    meetings.value = []
  }
}
function changePeer() {
  draft.value = ''
  messages.value = []
  load()
}
async function send() {
  if (sending.value || !draft.value.trim()) return
  sending.value = true
  try {
    await api.post('/courses/'+props.course+'/messages',{peer:peer.value, body:draft.value.trim()})
    draft.value = ''
    await load()
  } catch {
    error.value = props.km ? 'ផ្ញើសារមិនបានជោគជ័យ' : 'Message not sent.'
  } finally { sending.value = false }
}
watch(open, async value => {
  if (value) {
    await nextTick()
    if (thread.value) thread.value.scrollTop = thread.value.scrollHeight
    load()
  }
})
onMounted(() => {
  load()
  timer = setInterval(() => { if (!document.hidden && !sending.value) load() }, 15000)
})
onUnmounted(() => { version++; clearInterval(timer) })
</script>
