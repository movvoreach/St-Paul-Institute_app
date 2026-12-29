<template>
  <div class="mx-auto max-w-4xl space-y-6 text-slate-800">
    <router-link to="/student/discussions" class="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-brand-600">
      <ArrowLeftIcon class="h-4 w-4" /> {{ km ? 'ត្រឡប់ទៅវេទិកា' : 'Back to discussions' }}
    </router-link>

    <div v-if="loading" class="space-y-3"><div class="skeleton h-48 rounded-2xl"></div><div class="skeleton h-24 rounded-2xl"></div></div>
    <div v-else-if="error" role="alert" class="card p-6 text-rose-700">{{ error }}</div>

    <template v-else-if="post">
      <!-- Thread -->
      <article class="card p-6">
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <span class="font-mono font-bold text-brand-700">{{ post.course?.code }}</span>
          <span v-if="post.type === 'question'" class="rounded-full px-2 py-0.5 font-bold" :class="post.is_resolved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'">
            {{ post.is_resolved ? (km ? 'បានដោះស្រាយ' : 'Solved') : (km ? 'សំណួរ' : 'Question') }}
          </span>
          <span v-if="post.is_locked" class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 font-bold text-slate-600"><LockIcon class="h-3 w-3" /> {{ km ? 'ចាក់សោ' : 'Locked' }}</span>
          <span v-if="post.status === 'hidden'" class="rounded-full bg-rose-50 px-2 py-0.5 font-bold text-rose-700">{{ km ? 'បានលាក់ដោយគ្រូ' : 'Hidden by a moderator' }}</span>
        </div>

        <template v-if="editingPost">
          <input v-model="editPost.title" maxlength="180" class="mt-3 block w-full rounded-xl border border-slate-300 px-3 py-2 text-lg font-bold focus:border-brand-600 focus:outline-none" />
          <textarea v-model="editPost.body" rows="6" maxlength="10000" class="mt-2 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"></textarea>
          <div class="mt-2 flex gap-2"><AppButton size="sm" :loading="busy" @click="savePost">{{ km ? 'រក្សាទុក' : 'Save' }}</AppButton><AppButton size="sm" variant="secondary" @click="editingPost = false">{{ km ? 'បោះបង់' : 'Cancel' }}</AppButton></div>
        </template>
        <template v-else>
          <h1 class="mt-3 text-2xl font-bold text-slate-900">{{ post.title }}</h1>
          <Author :author="post.author" :date="post.created_at" class="mt-3" />
          <p class="mt-4 whitespace-pre-line leading-relaxed text-slate-700">{{ post.body }}</p>
        </template>

        <div class="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 text-sm">
          <button v-if="post.can.edit && !editingPost" class="action" @click="startEditPost"><PencilIcon class="h-4 w-4" /> {{ km ? 'កែ' : 'Edit' }}</button>
          <button v-if="post.can.delete" class="action text-rose-600" @click="removePost"><Trash2Icon class="h-4 w-4" /> {{ km ? 'លុប' : 'Delete' }}</button>
          <button v-if="post.can.resolve && post.type === 'question'" class="action" @click="toggleSolved">
            <CheckCircle2Icon class="h-4 w-4" /> {{ post.is_resolved ? (km ? 'បើកសំណួរឡើងវិញ' : 'Reopen') : (km ? 'សម្គាល់ថាដោះស្រាយ' : 'Mark solved') }}
          </button>
          <button v-if="post.can.report && !post.is_mine" class="action" @click="openReport('post', post.id)"><FlagIcon class="h-4 w-4" /> {{ km ? 'រាយការណ៍' : 'Report' }}</button>
        </div>
      </article>

      <!-- Replies -->
      <section aria-labelledby="repliesTitle">
        <h2 id="repliesTitle" class="mb-3 text-lg font-bold">{{ post.replies_count }} {{ km ? 'ចម្លើយ' : (post.replies_count === 1 ? 'reply' : 'replies') }}</h2>
        <p v-if="!post.comments.length" class="card p-6 text-center text-sm text-slate-500">{{ km ? 'មិនទាន់មានចម្លើយ។ អ្នកអាចជាអ្នកដំបូង!' : 'No replies yet. Be the first!' }}</p>
        <ul class="space-y-3">
          <li v-for="c in post.comments" :key="c.id" :id="`comment-${c.id}`">
            <Comment :c="c" :km="km" :busy="busy" @reply="replyTo = c" @edit="saveComment" @delete="removeComment" @accept="accept" @report="openReport('comment', $event)" />
            <ul v-if="c.replies.length" class="ml-6 mt-2 space-y-2 border-l-2 border-slate-100 pl-4 sm:ml-10">
              <li v-for="r in c.replies" :key="r.id" :id="`comment-${r.id}`">
                <Comment :c="r" :km="km" :busy="busy" nested @reply="replyTo = r" @edit="saveComment" @delete="removeComment" @accept="accept" @report="openReport('comment', $event)" />
              </li>
            </ul>
          </li>
        </ul>
      </section>

      <!-- Reply box -->
      <form v-if="post.can.reply" class="card p-5" @submit.prevent="sendReply" ref="replyBox">
        <p v-if="replyTo" class="mb-2 flex items-center justify-between rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">
          <span>{{ km ? 'ឆ្លើយតបទៅ' : 'Replying to' }} <b>{{ replyTo.author?.name }}</b></span>
          <button type="button" @click="replyTo = null" class="font-bold">✕</button>
        </p>
        <label for="replyBody" class="text-sm font-semibold">{{ km ? 'ចម្លើយរបស់អ្នក' : 'Your reply' }}</label>
        <textarea id="replyBody" v-model="replyBody" rows="4" required minlength="2" maxlength="5000"
          class="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-600 focus:outline-none"></textarea>
        <div class="mt-3 flex flex-wrap justify-end gap-2">
          <AutoFillButton kind="reply" v-model="replyBody" :disabled="busy" />
          <AppButton type="submit" :loading="busy" :icon="SendIcon">{{ km ? 'ផ្ញើ' : 'Reply' }}</AppButton>
        </div>
      </form>
      <p v-else-if="post.is_locked" class="card flex items-center gap-2 p-4 text-sm text-slate-500"><LockIcon class="h-4 w-4" /> {{ km ? 'ការពិភាក្សានេះត្រូវបានចាក់សោ។' : 'This discussion is locked.' }}</p>
    </template>

    <!-- Report dialog -->
    <Teleport to="body">
      <div v-if="report.open" class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4" @click.self="report.open = false" role="dialog" aria-modal="true" aria-labelledby="reportTitle">
        <form class="w-full max-w-md rounded-2xl bg-white p-6 text-slate-800 shadow-2xl" @submit.prevent="sendReport">
          <h2 id="reportTitle" class="text-lg font-bold">{{ km ? 'រាយការណ៍ខ្លឹមសារ' : 'Report content' }}</h2>
          <p class="mt-1 text-sm text-slate-500">{{ km ? 'គ្រូនឹងពិនិត្យមើល។ អ្នករាយការណ៍មិនត្រូវបានបង្ហាញទេ។' : 'A teacher will review it. Your name is not shown to the author.' }}</p>
          <div class="mt-4 space-y-2">
            <label v-for="r in REPORT_REASONS" :key="r.value" class="flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm" :class="report.reason === r.value ? 'border-brand-600 bg-brand-50' : 'border-slate-200'">
              <input v-model="report.reason" type="radio" :value="r.value" /> {{ km ? r.km : r.en }}
            </label>
          </div>
          <textarea v-if="report.reason === 'other'" v-model="report.details" required maxlength="1000" rows="3" :placeholder="km ? 'ពន្យល់បន្តិច…' : 'Tell us more…'"
            class="mt-3 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"></textarea>
          <div class="mt-5 flex justify-end gap-2">
            <AppButton variant="secondary" @click="report.open = false">{{ km ? 'បោះបង់' : 'Cancel' }}</AppButton>
            <AppButton type="submit" variant="danger" :loading="busy">{{ km ? 'ផ្ញើរបាយការណ៍' : 'Send report' }}</AppButton>
          </div>
        </form>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { tr, dateTime } from '@/utils/tr'
import AutoFillButton from '@/components/common/AutoFillButton.vue'
import { computed, defineComponent, h, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeftIcon, LockIcon, PencilIcon, Trash2Icon, CheckCircle2Icon, FlagIcon, SendIcon, ReplyIcon, AwardIcon } from 'lucide-vue-next'
import AppButton from '@/components/common/AppButton.vue'
import {
  getDiscussion, updateDiscussion, deleteDiscussion, replyToDiscussion, updateComment, deleteComment,
  resolveDiscussion, reportDiscussion, reportComment, REPORT_REASONS,
} from '@/services/discussions'
import { useLangStore } from '@/stores/lang'
import { useToastStore } from '@/stores/toast'
import { apiMessage } from '@/utils/errors'

const route = useRoute(), router = useRouter(), toast = useToastStore()
const km = computed(() => useLangStore().isKhmer)

const post = ref(null), loading = ref(true), error = ref(''), busy = ref(false)
const replyBody = ref(''), replyTo = ref(null), replyBox = ref(null)
const editingPost = ref(false), editPost = reactive({ title: '', body: '' })
const report = reactive({ open: false, kind: 'post', id: null, reason: 'spam', details: '' })

const fmt = iso => (iso ? dateTime(iso) : '')

const Author = defineComponent({
  props: { author: Object, date: String },
  setup: props => () => h('div', { class: 'flex items-center gap-2 text-sm' }, [
    h('span', { class: 'flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-slate-900 text-xs font-bold text-white' },
      props.author?.avatar_url ? [h('img', { src: props.author.avatar_url, alt: '', class: 'h-full w-full object-cover' })] : (props.author?.name || '?').charAt(0).toUpperCase()),
    h('span', { class: 'font-semibold text-slate-800' }, props.author?.name || tr('Unknown', 'មិនស្គាល់')),
    props.author?.badge ? h('span', { class: 'rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white' },
      props.author.badge === 'admin' ? (km.value ? 'អ្នកគ្រប់គ្រង' : 'Admin') : (km.value ? 'គ្រូ' : 'Teacher')) : null,
    h('span', { class: 'text-xs text-slate-400' }, fmt(props.date)),
  ]),
})

const Comment = defineComponent({
  props: { c: Object, km: Boolean, busy: Boolean, nested: Boolean },
  emits: ['reply', 'edit', 'delete', 'accept', 'report'],
  setup(props, { emit }) {
    const editing = ref(false), text = ref('')
    return () => {
      const c = props.c, k = props.km
      const btn = (icon, label, onClick, cls = '') => h('button', { type: 'button', class: `action ${cls}`, onClick }, [h(icon, { class: 'h-3.5 w-3.5' }), label])
      return h('div', { class: ['rounded-2xl border bg-white p-4', c.is_accepted ? 'border-emerald-300 ring-2 ring-emerald-100' : 'border-slate-200', c.status === 'hidden' ? 'opacity-60' : ''] }, [
        c.is_accepted ? h('p', { class: 'mb-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700' }, [h(AwardIcon, { class: 'h-3.5 w-3.5' }), k ? 'ចម្លើយល្អបំផុត' : 'Best answer']) : null,
        h(Author, { author: c.author, date: c.created_at }),
        c.status === 'hidden' ? h('p', { class: 'mt-1 text-xs font-bold text-rose-600' }, k ? 'បានលាក់ដោយគ្រូ' : 'Hidden by a moderator') : null,
        editing.value
          ? h('div', { class: 'mt-2' }, [
              h('textarea', { value: text.value, onInput: e => { text.value = e.target.value }, rows: 3, maxlength: 5000, class: 'block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none' }),
              h('div', { class: 'mt-2 flex gap-2' }, [
                h(AppButton, { size: 'sm', loading: props.busy, onClick: () => { emit('edit', c.id, text.value); editing.value = false } }, () => (k ? 'រក្សាទុក' : 'Save')),
                h(AppButton, { size: 'sm', variant: 'secondary', onClick: () => { editing.value = false } }, () => (k ? 'បោះបង់' : 'Cancel')),
              ]),
            ])
          : h('p', { class: 'mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700' }, [
              c.reply_to && props.nested ? h('span', { class: 'mr-1 font-semibold text-brand-700' }, '@' + c.reply_to) : null, c.body,
            ]),
        h('div', { class: 'mt-3 flex flex-wrap gap-1' }, [
          btn(ReplyIcon, k ? 'ឆ្លើយតប' : 'Reply', () => emit('reply')),
          c.can.accept && !c.is_accepted ? btn(AwardIcon, k ? 'ជ្រើសជាចម្លើយល្អបំផុត' : 'Best answer', () => emit('accept', c.id), 'text-emerald-700') : null,
          c.can.edit && !editing.value ? btn(PencilIcon, k ? 'កែ' : 'Edit', () => { text.value = c.body; editing.value = true }) : null,
          c.can.delete ? btn(Trash2Icon, k ? 'លុប' : 'Delete', () => emit('delete', c.id), 'text-rose-600') : null,
          c.can.report && !c.is_mine ? btn(FlagIcon, k ? 'រាយការណ៍' : 'Report', () => emit('report', c.id)) : null,
        ]),
      ])
    }
  },
})

const load = async () => {
  loading.value = true; error.value = ''
  try {
    post.value = (await getDiscussion(route.params.id)).data.data
    await nextTick()
    if (route.hash) document.querySelector(route.hash)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  } catch (err) {
    error.value = err.response?.status === 403 || err.response?.status === 404
      ? (km.value ? 'រកមិនឃើញការពិភាក្សានេះ ឬអ្នកមិនមានសិទ្ធិមើល។' : 'This discussion was not found or you do not have access.')
      : apiMessage(err, tr('Unable to load this discussion.', 'មិនអាចផ្ទុកការពិភាក្សានេះបានទេ។'))
  } finally { loading.value = false }
}

const run = async (fn, okMessage) => {
  busy.value = true
  try {
    const { data } = await fn()
    if (data?.data?.comments) post.value = data.data
    if (okMessage) toast.success(okMessage)
    return data
  } catch (err) { toast.error(km.value ? 'មិនបានជោគជ័យ' : 'Could not save', apiMessage(err)) }
  finally { busy.value = false }
}

const sendReply = async () => {
  const data = await run(() => replyToDiscussion(post.value.id, replyBody.value, replyTo.value?.id || null), km.value ? 'បានឆ្លើយតប' : 'Reply posted')
  if (data) {
    replyBody.value = ''; replyTo.value = null
    await nextTick(); document.getElementById(`comment-${data.comment_id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}
const saveComment = (id, body) => run(() => updateComment(id, body), km.value ? 'បានកែ' : 'Saved')
const removeComment = id => { if (confirm(km.value ? 'លុបចម្លើយនេះ?' : 'Delete this reply?')) run(() => deleteComment(id), km.value ? 'បានលុប' : 'Deleted') }
const accept = id => run(() => resolveDiscussion(post.value.id, id, true), km.value ? 'បានជ្រើសចម្លើយល្អបំផុត' : 'Marked as best answer')
const toggleSolved = () => run(() => resolveDiscussion(post.value.id, null, !post.value.is_resolved))

const startEditPost = () => { editPost.title = post.value.title; editPost.body = post.value.body; editingPost.value = true }
const savePost = async () => { if (await run(() => updateDiscussion(post.value.id, { ...editPost }), km.value ? 'បានកែ' : 'Saved')) editingPost.value = false }
const removePost = async () => {
  if (!confirm(km.value ? 'លុបការពិភាក្សានេះ?' : 'Delete this discussion?')) return
  if (await run(() => deleteDiscussion(post.value.id), km.value ? 'បានលុប' : 'Deleted')) router.push('/student/discussions')
}

const openReport = (kind, id) => Object.assign(report, { open: true, kind, id, reason: 'spam', details: '' })
const sendReport = async () => {
  const fn = report.kind === 'post' ? reportDiscussion : reportComment
  if (await run(() => fn(report.id, report.reason, report.details || null), km.value ? 'បានផ្ញើរបាយការណ៍ — សូមអរគុណ' : 'Report sent — thank you')) report.open = false
}

watch(replyTo, async v => { if (v) { await nextTick(); replyBox.value?.scrollIntoView({ behavior: 'smooth', block: 'center' }); document.getElementById('replyBody')?.focus() } })
watch(() => route.params.id, id => { if (id) load() })
onMounted(load)
</script>

<style scoped>
:deep(.action) { display: inline-flex; align-items: center; gap: 0.3rem; border-radius: 0.5rem; padding: 0.3rem 0.6rem; font-size: 0.8rem; font-weight: 600; color: #475569; transition: background-color .15s; }
:deep(.action:hover) { background: #f1f5f9; }
</style>
