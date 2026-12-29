<template>
  <div class="mx-auto max-w-3xl space-y-6 text-slate-800">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold">{{ km ? 'ការជូនដំណឹង' : 'Notifications' }}</h1>
        <p class="mt-2 text-sm text-slate-500">{{ km ? 'ចម្លើយក្នុងវេទិកា និងការរំលឹកពីប្រតិទិន។' : 'Forum replies and calendar reminders.' }}</p>
      </div>
      <AppButton v-if="unread" variant="secondary" :icon="CheckCheckIcon" @click="readAll">{{ km ? 'អានទាំងអស់' : 'Mark all read' }}</AppButton>
    </div>

    <div class="flex gap-2">
      <button v-for="t in ['all', 'unread']" :key="t" @click="tab = t" class="rounded-full px-4 py-2 text-sm font-semibold"
        :class="tab === t ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'">
        {{ t === 'all' ? (km ? 'ទាំងអស់' : 'All') : (km ? 'មិនទាន់អាន' : 'Unread') }}<span v-if="t === 'unread' && unread" class="ml-1">({{ unread }})</span>
      </button>
    </div>

    <div v-if="loading && !list.length" class="space-y-2"><div v-for="i in 4" :key="i" class="skeleton h-20 rounded-2xl"></div></div>
    <EmptyState v-else-if="!list.length" :icon="BellOffIcon" :title="tab === 'unread' ? (km ? 'អានទាំងអស់ហើយ' : 'All caught up') : (km ? 'មិនទាន់មានការជូនដំណឹង' : 'No notifications yet')" />
    <ul v-else class="card divide-y divide-slate-100 overflow-hidden">
      <li v-for="n in list" :key="n.id">
        <button type="button" @click="openItem(n)" class="flex w-full gap-4 p-4 text-left transition-colors hover:bg-slate-50" :class="n.read ? '' : 'bg-brand-50/50'">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" :class="iconClass(n.kind)"><component :is="iconFor(n.kind)" class="h-5 w-5" /></span>
          <span class="min-w-0 flex-1">
            <span class="block font-semibold text-slate-900">{{ n.title }}</span>
            <span class="block text-sm text-slate-500">{{ n.body }}</span>
            <span class="mt-1 block text-xs text-slate-400">{{ dateTime(n.created_at) }}</span>
          </span>
          <span v-if="!n.read" class="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-600" :aria-label="km ? 'មិនទាន់អាន' : 'Unread'"></span>
        </button>
      </li>
    </ul>
    <div v-if="page < lastPage" class="text-center"><AppButton variant="secondary" :loading="loading" @click="more">{{ km ? 'បង្ហាញបន្ថែម' : 'Load more' }}</AppButton></div>
  </div>
</template>

<script setup>
import { dateTime } from '@/utils/tr'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { BellIcon, BellOffIcon, CheckCheckIcon, ReplyIcon, FlagIcon, AwardIcon, CalendarIcon, HelpCircleIcon } from 'lucide-vue-next'
import AppButton from '@/components/common/AppButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { getNotifications } from '@/services/notifications'
import { useNotificationStore } from '@/stores/notifications'
import { useLangStore } from '@/stores/lang'

const router = useRouter(), store = useNotificationStore()
const km = computed(() => useLangStore().isKhmer)
const list = ref([]), page = ref(1), lastPage = ref(1), loading = ref(false), tab = ref('all')
const unread = computed(() => store.unread)

const iconFor = k => ({ 'discussion.reply': ReplyIcon, 'discussion.question': HelpCircleIcon, 'discussion.report': FlagIcon, 'discussion.accepted': AwardIcon, 'calendar.reminder': CalendarIcon })[k] || BellIcon
const iconClass = k => (k === 'discussion.accepted' ? 'bg-emerald-50 text-emerald-600' : k === 'calendar.reminder' ? 'bg-amber-50 text-amber-600' : k === 'discussion.report' ? 'bg-rose-50 text-rose-600' : 'bg-brand-50 text-brand-600')

const load = async (reset = true) => {
  loading.value = true
  try {
    const { data } = await getNotifications({ page: page.value, per_page: 15, ...(tab.value === 'unread' && { unread: 1 }) })
    list.value = reset ? data.data : [...list.value, ...data.data]
    lastPage.value = data.meta.last_page
    store.unread = data.unread_count
  } finally { loading.value = false }
}
const more = () => { page.value++; load(false) }
const openItem = async n => {
  await store.markRead(n)
  if (n.link && n.link.startsWith('/')) router.push(n.link)
}
const readAll = async () => { await store.markAll(); list.value.forEach(n => { n.read = true }) }

watch(tab, () => { page.value = 1; load() })
onMounted(load)
</script>
