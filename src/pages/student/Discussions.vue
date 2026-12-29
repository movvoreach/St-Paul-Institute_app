<template>
  <div class="space-y-6 text-slate-800">
    <div v-if="lesson" class="flex items-center justify-between rounded-xl bg-blue-50 p-3 text-blue-800">
      <strong>{{ km ? 'វេទិកាមេរៀន' : 'Lesson discussion' }} #{{ lesson }}</strong>
      <button class="underline" @click="lesson = null; page = 1; syncUrl(); load()">{{ km ? 'គ្រប់មេរៀន' : 'All lessons' }}</button>
    </div>
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold">{{ km ? 'វេទិកាពិភាក្សា' : 'Discussions' }}</h1>
        <p class="mt-2 text-sm text-slate-500">{{ km ? 'សួរសំណួរ និងពិភាក្សាជាមួយគ្រូ និងមិត្តរួមថ្នាក់ក្នុងវគ្គរបស់អ្នក។' : 'Ask questions and talk with teachers and classmates in your courses.' }}</p>
      </div>
      <AppButton v-if="postableCourses.length" :icon="PlusIcon" @click="openNew">{{ km ? 'សួរសំណួរ' : 'Ask a question' }}</AppButton>
    </div>

    <!-- Filters -->
    <div class="card flex flex-wrap items-end gap-3 p-4">
      <label class="min-w-[200px] flex-1 text-xs font-semibold text-slate-500">{{ km ? 'វគ្គសិក្សា' : 'Course' }}
        <select v-model="filters.course_id" :disabled="!!lesson" class="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-brand-600 focus:outline-none">
          <option value="">{{ km ? 'វគ្គទាំងអស់របស់ខ្ញុំ' : 'All my courses' }}</option>
          <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.code }} — {{ c.name }}</option>
        </select>
      </label>
      <label class="min-w-[220px] flex-[2] text-xs font-semibold text-slate-500">{{ km ? 'ស្វែងរក' : 'Search' }}
        <span class="relative mt-1 block">
          <SearchIcon class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input v-model="search" type="search" :placeholder="km ? 'ចំណងជើង ឬខ្លឹមសារ…' : 'Title or text…'"
            class="block w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 focus:border-brand-600 focus:outline-none" />
        </span>
      </label>
    </div>

    <div class="flex flex-wrap gap-2" role="tablist">
      <button v-for="tab in tabs" :key="tab.value" role="tab" :aria-selected="filters.state === tab.value" @click="filters.state = tab.value"
        class="rounded-full px-4 py-2 text-sm font-semibold transition-colors"
        :class="filters.state === tab.value ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'">
        {{ km ? tab.km : tab.en }}
      </button>
    </div>

    <div v-if="loading" class="space-y-3"><div v-for="i in 4" :key="i" class="skeleton h-24 rounded-2xl"></div></div>
    <p v-else-if="error" role="alert" class="text-rose-700">{{ error }} <button @click="load" class="underline">{{ km ? 'ព្យាយាមម្ដងទៀត' : 'Try again' }}</button></p>
    <EmptyState v-else-if="!posts.length" :icon="MessagesSquareIcon"
      :title="km ? 'មិនទាន់មានការពិភាក្សា' : 'No discussions yet'"
      :description="courses.length ? (km ? 'ក្លាយជាអ្នកដំបូងដែលសួរសំណួរ។' : 'Be the first to ask a question.') : (km ? 'ចុះឈ្មោះចូលវគ្គសិក្សា ដើម្បីចូលរួមពិភាក្សា។' : 'Enrol in a course to join its discussions.')"
      :actionText="postableCourses.length ? (km ? 'សួរសំណួរ' : 'Ask a question') : ''" @action="openNew" />

    <ul v-else class="space-y-3">
      <li v-for="p in posts" :key="p.id">
        <router-link :to="`/student/discussions/${p.id}`" class="card card-hover flex gap-4 p-5">
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
            :class="p.type === 'question' ? (p.is_resolved ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600') : 'bg-brand-50 text-brand-600'">
            <CheckCircle2Icon v-if="p.is_resolved" class="h-5 w-5" />
            <HelpCircleIcon v-else-if="p.type === 'question'" class="h-5 w-5" />
            <MessageSquareIcon v-else class="h-5 w-5" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="flex items-center gap-2 font-bold text-slate-900">
              <PinIcon v-if="p.is_pinned" class="h-4 w-4 shrink-0 text-emerald-600" :aria-label="km ? 'បានខ្ទាស់' : 'Pinned'" />
              <span class="truncate">{{ p.title }}</span>
            </p>
            <p class="mt-1 line-clamp-2 text-sm text-slate-500">{{ p.excerpt }}</p>
            <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span v-if="p.type === 'question'" class="rounded-full px-2 py-0.5 font-bold" :class="p.is_resolved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'">
                {{ p.is_resolved ? (km ? 'បានដោះស្រាយ' : 'Solved') : (km ? 'សំណួរ' : 'Question') }}
              </span>
              <span v-if="p.is_locked" class="inline-flex items-center gap-1"><LockIcon class="h-3 w-3" /> {{ km ? 'ចាក់សោ' : 'Locked' }}</span>
              <span v-if="p.status === 'hidden'" class="rounded-full bg-rose-50 px-2 py-0.5 font-bold text-rose-700">{{ km ? 'បានលាក់' : 'Hidden' }}</span>
              <span class="font-mono font-semibold text-brand-700">{{ p.course?.code }}</span>
              <span>{{ p.author?.name }}<span v-if="p.author?.badge" class="ml-1 rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">{{ badge(p.author.badge) }}</span></span>
              <span>{{ ago(p.last_activity_at) }}</span>
            </div>
          </div>
          <div class="hidden shrink-0 flex-col items-center justify-center rounded-xl px-3 sm:flex" :class="p.replies_count ? 'text-slate-800' : 'text-slate-400'">
            <b class="text-xl">{{ p.replies_count }}</b><span class="text-[11px]">{{ km ? 'ចម្លើយ' : 'replies' }}</span>
          </div>
        </router-link>
      </li>
    </ul>

    <div v-if="meta.last_page > 1" class="flex items-center justify-center gap-3">
      <AppButton variant="secondary" size="sm" :disabled="meta.current_page <= 1" @click="page--">{{ km ? 'មុន' : 'Previous' }}</AppButton>
      <span class="text-sm text-slate-500">{{ meta.current_page }} / {{ meta.last_page }}</span>
      <AppButton variant="secondary" size="sm" :disabled="meta.current_page >= meta.last_page" @click="page++">{{ km ? 'បន្ទាប់' : 'Next' }}</AppButton>
    </div>

    <!-- New thread -->
    <Teleport to="body">
      <div v-if="showNew" class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4" @click.self="showNew = false" role="dialog" aria-modal="true" aria-labelledby="newThreadTitle">
        <form class="w-full max-w-xl rounded-2xl bg-white p-6 text-slate-800 shadow-2xl animate-fade-up" @submit.prevent="submitNew">
          <h2 id="newThreadTitle" class="text-xl font-bold">{{ km ? 'ការពិភាក្សាថ្មី' : 'New post' }}</h2>
          <div class="mt-4 grid grid-cols-2 gap-2" role="radiogroup">
            <label v-for="t in ['question', 'discussion']" :key="t" class="cursor-pointer rounded-xl border-2 p-3 text-sm font-semibold transition-colors"
              :class="form.type === t ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600'">
              <input v-model="form.type" type="radio" :value="t" class="sr-only" />
              {{ t === 'question' ? (km ? '❓ សំណួរ' : '❓ Question') : (km ? '💬 ការពិភាក្សា' : '💬 Discussion') }}
            </label>
          </div>
          <label class="mt-4 block text-sm font-semibold">{{ km ? 'វគ្គសិក្សា' : 'Course' }}
            <select v-model="form.course_id" :disabled="!!lesson" required class="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-600 focus:outline-none">
              <option v-for="c in postableCourses" :key="c.id" :value="c.id">{{ c.code }} — {{ c.name }}</option>
            </select>
          </label>
          <label class="mt-4 block text-sm font-semibold">{{ km ? 'ចំណងជើង' : 'Title' }}
            <input v-model="form.title" required minlength="5" maxlength="180" class="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
              :placeholder="km ? 'សង្ខេបសំណួររបស់អ្នក' : 'Summarise your question'" />
          </label>
          <label class="mt-4 block text-sm font-semibold">{{ km ? 'ខ្លឹមសារ' : 'Details' }}
            <textarea v-model="form.body" required minlength="10" maxlength="10000" rows="6" class="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
              :placeholder="km ? 'ពន្យល់ឱ្យបានច្បាស់ អ្វីដែលអ្នកបានសាកល្បងហើយ…' : 'Explain clearly and what you already tried…'"></textarea>
          </label>
          <p v-if="formError" role="alert" class="mt-3 text-sm text-rose-600">{{ formError }}</p>
          <div class="mt-6 flex justify-end gap-2">
            <AutoFillButton kind="discussion" :model-value="form" :courses="postableCourses" :disabled="saving" />
            <AppButton variant="secondary" @click="showNew = false">{{ km ? 'បោះបង់' : 'Cancel' }}</AppButton>
            <AppButton type="submit" :loading="saving">{{ km ? 'បង្ហោះ' : 'Post' }}</AppButton>
          </div>
        </form>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { tr, dateOnly, timeAgo } from '@/utils/tr'
import AutoFillButton from '@/components/common/AutoFillButton.vue'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PlusIcon, SearchIcon, HelpCircleIcon, MessageSquareIcon, MessagesSquareIcon, CheckCircle2Icon, PinIcon, LockIcon } from 'lucide-vue-next'
import AppButton from '@/components/common/AppButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { getForumCourses, getDiscussions, createDiscussion } from '@/services/discussions'
import { useLangStore } from '@/stores/lang'
import { useToastStore } from '@/stores/toast'
import { apiMessage } from '@/utils/errors'

const route = useRoute(), router = useRouter(), toast = useToastStore()
const km = computed(() => useLangStore().isKhmer)

const tabs = [
  { value: '', km: 'ទាំងអស់', en: 'All' },
  { value: 'unanswered', km: 'មិនទាន់ឆ្លើយ', en: 'Unanswered' },
  { value: 'open', km: 'មិនទាន់ដោះស្រាយ', en: 'Open questions' },
  { value: 'solved', km: 'បានដោះស្រាយ', en: 'Solved' },
  { value: 'mine', km: 'របស់ខ្ញុំ', en: 'Mine' },
]

const courses = ref([]), posts = ref([]), meta = ref({ current_page: 1, last_page: 1 })
const loading = ref(true), error = ref(''), page = ref(1), search = ref(String(route.query.q || ''))
const lesson = ref(Number(route.query.lesson) || null)
const filters = reactive({ course_id: route.query.course_id ? Number(route.query.course_id) : '', state: String(route.query.state || '') })
const postableCourses = computed(() => courses.value.filter(c => c.can_post))

const showNew = ref(false), saving = ref(false), formError = ref('')
const form = reactive({ type: 'question', course_id: '', title: '', body: '' })

const badge = b => (b === 'admin' ? (km.value ? 'អ្នកគ្រប់គ្រង' : 'Admin') : (km.value ? 'គ្រូ' : 'Teacher'))
const ago = iso => {
  if (!iso) return ''
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 60) return timeAgo(Math.round(s), 'second')
  if (s < 3600) return timeAgo(Math.round(s / 60), 'minute')
  if (s < 86400) return timeAgo(Math.round(s / 3600), 'hour')
  if (s < 2592000) return timeAgo(Math.round(s / 86400), 'day')
  return dateOnly(iso)
}

const load = async () => {
  loading.value = true; error.value = ''
  try {
    const params = { page: page.value, per_page: 10 }
    if (lesson.value) params.content_lesson_id = lesson.value
    if (filters.course_id) params.course_id = filters.course_id
    if (filters.state) params.state = filters.state
    if (search.value.trim()) params.q = search.value.trim()
    const { data } = await getDiscussions(params)
    posts.value = data.data; meta.value = data.meta
  } catch (err) { error.value = apiMessage(err, tr('Unable to load discussions.', 'មិនអាចផ្ទុកការពិភាក្សាបានទេ។')) }
  finally { loading.value = false }
}

const syncUrl = () => router.replace({ query: { lesson: lesson.value || undefined, ...(filters.course_id && { course_id: filters.course_id }), ...(filters.state && { state: filters.state }), ...(search.value.trim() && { q: search.value.trim() }) } })

let debounce
watch(search, () => { clearTimeout(debounce); debounce = setTimeout(() => { page.value = 1; syncUrl(); load() }, 350) })
watch(() => [filters.course_id, filters.state], () => { page.value = 1; syncUrl(); load() })
watch(page, load)

const openNew = () => {
  formError.value = ''
  form.course_id = filters.course_id && postableCourses.value.some(c => c.id === filters.course_id) ? filters.course_id : postableCourses.value[0]?.id || ''
  showNew.value = true
}
const submitNew = async () => {
  saving.value = true; formError.value = ''
  try {
    const { data } = await createDiscussion({ ...form, content_lesson_id: lesson.value || undefined })
    toast.success(km.value ? 'បានបង្ហោះ' : 'Posted', km.value ? 'គ្រូរបស់អ្នកនឹងទទួលបានការជូនដំណឹង។' : 'Your teacher has been notified.')
    showNew.value = false
    Object.assign(form, { title: '', body: '' })
    router.push(`/student/discussions/${data.data.id}`)
  } catch (err) { formError.value = apiMessage(err, tr('Could not post.', 'បង្ហោះមិនបាន។')) }
  finally { saving.value = false }
}

onMounted(async () => {
  try { courses.value = (await getForumCourses()).data.data } catch { courses.value = [] }
  await load()
  if (route.query.new && postableCourses.value.length) openNew()
})
</script>
