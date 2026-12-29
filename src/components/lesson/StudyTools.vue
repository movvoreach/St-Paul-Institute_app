<template>
  <section class="mb-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm">
    <div v-for="notice in study?.announcements" :key="notice.id" class="mb-3 rounded-lg bg-amber-50 p-3">
      <strong>{{ km ? 'សេចក្ដីជូនដំណឹង' : 'Announcement' }}</strong>
      <p class="whitespace-pre-wrap break-words">{{ notice.body }}</p>
    </div>
    <div class="flex flex-wrap items-center gap-3">
      <button class="rounded-lg bg-blue-50 px-3 py-2 font-semibold text-blue-800" :aria-pressed="marked"
        :disabled="!study || busy" @click="toggle">{{ marked ? '★' : '☆' }} {{ km ? 'ចំណាំមេរៀន' : 'Bookmark' }}</button>
      <button class="font-semibold text-blue-800" :aria-expanded="open" @click="open = !open; if (open) load(1)">
        {{ km ? 'ប្រវត្តិ និងការវាយតម្លៃ' : 'History & review' }} {{ open ? '−' : '+' }}
      </button>
      <span v-if="study" class="ml-auto text-slate-600">{{ study.days }} {{ km ? 'ថ្ងៃ' : 'active days' }} · {{ duration(study.seconds) }}</span>
    </div>
    <p v-if="error" role="alert" class="mt-2 text-red-700">{{ error }}</p>
    <div v-if="open && study" class="mt-4 grid gap-5 border-t border-slate-200 pt-4 md:grid-cols-2">
      <div>
        <h3 class="font-bold">{{ km ? 'មេរៀនដែលបានចំណាំ' : 'Saved lessons' }}</h3>
        <button v-for="item in saved" :key="item.id" class="block py-1 text-left text-blue-700 hover:underline" @click="emit('select',item.id)">★ {{ item.title }}</button>
        <p v-if="!saved.length">—</p>
        <h3 class="mt-3 font-bold">{{ km ? 'ប្រវត្តិសិក្សា' : 'Lesson visits' }}</h3>
        <button v-for="visit in study.history.data" :key="visit.id" :disabled="!find(visit.content_lesson_id)"
          class="block w-full border-b border-slate-100 py-2 text-left hover:text-blue-700" @click="emit('select',visit.content_lesson_id)">
          {{ find(visit.content_lesson_id)?.title || '—' }}
          <small class="block text-slate-500">{{ visit.study_day }} · {{ visit.time }} · {{ duration(visit.seconds) }}</small>
        </button>
        <div class="flex justify-between py-2">
          <button :disabled="!study.history.prev_page_url" @click="load(study.history.current_page-1)">←</button>
          {{ study.history.current_page }} / {{ study.history.last_page }}
          <button :disabled="!study.history.next_page_url" @click="load(study.history.current_page+1)">→</button>
        </div>
      </div>
      <form class="space-y-3" @submit.prevent="review">
        <h3 class="font-bold">{{ km ? 'វាយតម្លៃវគ្គសិក្សាទៅគ្រូ' : 'Review this course for your instructor' }}</h3>
        <button v-for="i in 5" :key="i" type="button" :aria-label="i+' / 5'" class="px-1 text-3xl"
          :class="i <= rating ? 'text-amber-500' : 'text-slate-300'" @click="rating=i; sent=false">★</button>
        <textarea v-model="body" :aria-label="tr('Review', 'ការវាយតម្លៃ')" maxlength="1000" rows="4" class="w-full rounded-xl border border-slate-300 p-3" @input="sent=false"></textarea>
        <button class="rounded-lg bg-blue-800 px-4 py-2 text-white disabled:opacity-50" :disabled="!rating || busy">{{ km ? 'រក្សាទុក' : 'Save review' }}</button>
        <span v-if="sent" role="status"> ✓ {{ km ? 'បានរក្សាទុក' : 'Saved' }}</span>
      </form>
    </div>
  </section>
</template>
<script setup>
import { tr } from '@/utils/tr'
import { computed, ref } from 'vue'
import api from '@/services/api'
const props = defineProps(['course','lesson','lessons','km'])
const emit = defineEmits(['select'])
const study = ref(null), open = ref(false), busy = ref(false), error = ref('')
const rating = ref(0), body = ref(''), sent = ref(false)
const base = '/courses/'+props.course
const find = id => props.lessons.find(l => !l.isLocked && String(l.id) === String(id))
const saved = computed(() => (study.value?.bookmarks || []).map(find).filter(Boolean))
const marked = computed(() => saved.value.some(l => l.id === props.lesson))
const duration = s => Math.floor(s/60)+(props.km ? ' នាទី ' : 'm ')+s%60+(props.km ? ' វិនាទី' : 's')
async function run(action) {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try { await action() }
  catch { error.value = props.km ? 'សូមព្យាយាមម្ដងទៀត' : 'Could not update study tools. Please retry.' }
  finally { busy.value = false }
}
function load(page) {
  return run(async () => {
    const {data} = await api.get(base+'/study',{params:{page}})
    if (!study.value && data.review) {
      rating.value = data.review.rating
      body.value = data.review.body || ''
    }
    study.value = data
  })
}
function toggle() {
  run(async () => {
    const next = !marked.value
    await api.put('/lessons/'+props.lesson+'/journal',{bookmarked:next})
    study.value.bookmarks = next ? [...study.value.bookmarks,props.lesson] :
      study.value.bookmarks.filter(id => String(id) !== String(props.lesson))
  })
}
function review() {
  run(async () => {
    await api.post(base+'/review',{rating:rating.value,body:body.value})
    sent.value = true
  })
}
load(1)
</script>
