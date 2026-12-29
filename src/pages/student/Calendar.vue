<template>
  <div class="space-y-6 text-slate-800">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold">{{ km ? 'ប្រតិទិនសិក្សា' : 'Academic calendar' }}</h1>
        <p class="mt-2 text-sm text-slate-500">{{ km ? 'ការប្រឡង ថ្ងៃឈប់សម្រាក ព្រឹត្តិការណ៍ និងថ្ងៃផុតកំណត់នៃវគ្គរបស់អ្នក។' : 'Exams, holidays, events and the deadlines of your courses.' }}</p>
      </div>
      <p v-if="meta.current_semester" class="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
        <span class="h-2 w-2 rounded-full bg-emerald-500"></span>{{ meta.current_semester.label }}
      </p>
    </div>

    <!-- Filters -->
    <div class="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
      <label class="text-xs font-semibold text-slate-500">{{ km ? 'ឆ្នាំសិក្សា' : 'Academic year' }}
        <select v-model="filters.academic_year_id" class="sel"><option value="">{{ km ? 'ទាំងអស់' : 'All' }}</option>
          <option v-for="y in meta.years" :key="y.id" :value="y.id">{{ y.name }}{{ y.is_active ? ' ★' : '' }}</option></select>
      </label>
      <label class="text-xs font-semibold text-slate-500">{{ km ? 'ឆមាស' : 'Semester' }}
        <select v-model="filters.semester_id" class="sel"><option value="">{{ km ? 'ទាំងអស់' : 'All' }}</option>
          <option v-for="s in semesters" :key="s.id" :value="s.id">{{ s.label }}</option></select>
      </label>
      <label class="text-xs font-semibold text-slate-500">{{ km ? 'ប្រភេទ' : 'Type' }}
        <select v-model="filters.type" class="sel"><option value="">{{ km ? 'ទាំងអស់' : 'All' }}</option>
          <option v-for="t in meta.types" :key="t.key" :value="t.key">{{ km ? t.label : t.en }}</option></select>
      </label>
      <label class="text-xs font-semibold text-slate-500">{{ km ? 'វគ្គសិក្សា' : 'Course' }}
        <select v-model="filters.course_id" class="sel"><option value="">{{ km ? 'វគ្គទាំងអស់' : 'All my courses' }}</option>
          <option v-for="c in meta.courses" :key="c.id" :value="c.id">{{ c.code }} — {{ c.name }}</option></select>
      </label>
    </div>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <!-- Month -->
      <section class="card p-4 sm:p-5" :aria-label="tr('Month view', 'មើលតាមខែ')">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1">
            <button class="nav" @click="shift(-1)" :aria-label="km ? 'ខែមុន' : 'Previous month'"><ChevronLeftIcon class="h-4 w-4" /></button>
            <button class="nav" @click="shift(1)" :aria-label="km ? 'ខែបន្ទាប់' : 'Next month'"><ChevronRightIcon class="h-4 w-4" /></button>
            <button class="ml-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold hover:bg-slate-50" @click="goToday">{{ km ? 'ថ្ងៃនេះ' : 'Today' }}</button>
          </div>
          <h2 class="text-lg font-bold">{{ monthLabel }}</h2>
          <div class="flex rounded-lg border border-slate-200 p-0.5 text-sm font-semibold">
            <button v-for="v in ['month', 'list']" :key="v" @click="view = v" class="rounded-md px-3 py-1" :class="view === v ? 'bg-slate-900 text-white' : 'text-slate-600'">
              {{ v === 'month' ? (km ? 'ខែ' : 'Month') : (km ? 'បញ្ជី' : 'List') }}
            </button>
          </div>
        </div>

        <div v-if="loading" class="skeleton h-[420px] rounded-xl"></div>
        <p v-else-if="error" role="alert" class="py-10 text-center text-rose-700">{{ error }} <button class="underline" @click="load">{{ km ? 'ព្យាយាមម្ដងទៀត' : 'Try again' }}</button></p>

        <template v-else-if="view === 'month'">
          <div class="grid grid-cols-7 border-b border-slate-100 pb-2 text-center text-[11px] font-bold uppercase text-slate-400">
            <span v-for="d in weekdays" :key="d">{{ d }}</span>
          </div>
          <div class="grid grid-cols-7">
            <button v-for="cell in cells" :key="cell.iso" @click="selectDay(cell)"
              class="relative min-h-[88px] border-b border-r border-slate-100 p-1.5 text-left align-top transition-colors hover:bg-slate-50 [&:nth-child(7n)]:border-r-0"
              :class="[cell.inMonth ? '' : 'bg-slate-50/60 text-slate-300', selected === cell.iso ? 'ring-2 ring-inset ring-brand-500' : '']"
              :style="cell.term ? { boxShadow: `inset 0 3px 0 ${cell.term.color}` } : null"
              :aria-label="`${cell.iso}: ${cell.items.length} ${km ? 'ព្រឹត្តិការណ៍' : 'items'}`">
              <span class="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
                :class="cell.isToday ? 'bg-brand-600 text-white' : cell.inMonth ? 'text-slate-700' : ''">{{ cell.day }}</span>
              <span class="mt-1 hidden flex-col gap-0.5 sm:flex">
                <span v-for="it in cell.items.slice(0, 2)" :key="it.id" class="truncate rounded px-1.5 py-0.5 text-[11px] font-semibold text-white" :style="{ background: it.color }">{{ it.title }}</span>
                <span v-if="cell.items.length > 2" class="px-1 text-[11px] font-semibold text-slate-500">+{{ cell.items.length - 2 }}</span>
              </span>
              <span v-if="cell.items.length" class="mt-1 flex gap-0.5 sm:hidden">
                <span v-for="it in cell.items.slice(0, 3)" :key="it.id" class="h-1.5 w-1.5 rounded-full" :style="{ background: it.color }"></span>
              </span>
            </button>
          </div>
          <div class="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            <span v-for="t in meta.types" :key="t.key" class="inline-flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-sm" :style="{ background: t.color }"></i>{{ km ? t.label : t.en }}</span>
          </div>
        </template>

        <template v-else>
          <p v-if="!monthItems.length" class="py-12 text-center text-sm text-slate-500">{{ km ? 'គ្មានអ្វីក្នុងខែនេះទេ' : 'Nothing this month.' }}</p>
          <ul v-else class="divide-y divide-slate-100">
            <li v-for="it in monthItems" :key="it.id"><ItemRow :it="it" @open="open(it)" /></li>
          </ul>
        </template>
      </section>

      <!-- Side: selected day / upcoming -->
      <aside class="space-y-4">
        <section class="card p-4">
          <h2 class="mb-2 font-bold">{{ selected ? dayLabel(selected) : (km ? 'ខាងមុខ' : 'Coming up') }}</h2>
          <p v-if="!sideItems.length" class="py-6 text-center text-sm text-slate-500">{{ km ? 'គ្មានអ្វីទេ 🎉' : 'Nothing scheduled 🎉' }}</p>
          <ul v-else class="divide-y divide-slate-100">
            <li v-for="it in sideItems" :key="it.id"><ItemRow :it="it" compact @open="open(it)" /></li>
          </ul>
          <button v-if="selected" class="mt-2 text-xs font-semibold text-brand-600" @click="selected = null">{{ km ? 'បង្ហាញខាងមុខ' : 'Show upcoming' }}</button>
        </section>
      </aside>
    </div>

    <!-- Detail -->
    <Teleport to="body">
      <div v-if="detail" class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4" @click.self="detail = null" role="dialog" aria-modal="true" aria-labelledby="calDetailTitle">
        <div class="w-full max-w-md overflow-hidden rounded-2xl bg-white text-slate-800 shadow-2xl">
          <div class="h-1.5" :style="{ background: detail.color }"></div>
          <div class="p-6">
            <p class="text-xs font-bold" :style="{ color: detail.color }">{{ detail.type_label }}</p>
            <h2 id="calDetailTitle" class="mt-1 text-xl font-bold">{{ detail.title }}</h2>
            <p v-if="detail.title_kh" class="text-sm text-slate-500">{{ detail.title_kh }}</p>
            <dl class="mt-4 space-y-2 text-sm">
              <div class="flex gap-3"><dt class="w-24 shrink-0 text-slate-500">{{ km ? 'ពេលវេលា' : 'When' }}</dt><dd>{{ when(detail) }}</dd></div>
              <div v-if="detail.location" class="flex gap-3"><dt class="w-24 shrink-0 text-slate-500">{{ km ? 'ទីកន្លែង' : 'Where' }}</dt><dd>{{ detail.location }}</dd></div>
              <div v-if="detail.course" class="flex gap-3"><dt class="w-24 shrink-0 text-slate-500">{{ km ? 'វគ្គសិក្សា' : 'Course' }}</dt><dd>{{ detail.course.code }} — {{ detail.course.name }}</dd></div>
              <div v-if="detail.semester" class="flex gap-3"><dt class="w-24 shrink-0 text-slate-500">{{ km ? 'ឆមាស' : 'Semester' }}</dt><dd>{{ detail.semester }}</dd></div>
            </dl>
            <p v-if="detail.description" class="mt-4 whitespace-pre-line text-sm text-slate-600">{{ detail.description }}</p>
            <div class="mt-6 flex justify-end gap-2">
              <AppButton variant="secondary" @click="detail = null">{{ km ? 'បិទ' : 'Close' }}</AppButton>
              <AppButton v-if="detail.source === 'homework' || detail.source === 'quiz'" @click="router.push(detail.portal); detail = null">{{ km ? 'បើក' : 'Open' }}</AppButton>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { tr, dateText } from '@/utils/tr'
import { computed, defineComponent, h, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-vue-next'
import AppButton from '@/components/common/AppButton.vue'
import { getCalendar, getCalendarFilters, getUpcoming } from '@/services/calendar'
import { useLangStore } from '@/stores/lang'
import { apiMessage } from '@/utils/errors'

const route = useRoute(), router = useRouter()
const km = computed(() => useLangStore().isKhmer)

const pad = n => String(n).padStart(2, '0')
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const todayIso = iso(new Date())

const cursor = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
const view = ref(window.innerWidth < 640 ? 'list' : 'month')
const items = ref([]), upcoming = ref([]), loading = ref(true), error = ref(''), selected = ref(null), detail = ref(null)
const meta = reactive({ years: [], courses: [], types: [], current_semester: null })
const filters = reactive({ academic_year_id: '', semester_id: '', type: '', course_id: '' })

const semesters = computed(() => meta.years
  .filter(y => !filters.academic_year_id || y.id === filters.academic_year_id)
  .flatMap(y => y.semesters.map(s => ({ ...s, label: `${y.name} · ${s.name}` }))))

const weekdays = computed(() => Array.from({ length: 7 }, (_, i) => dateText(new Date(2024, 0, 1 + i), { weekday: 'short' })))
const monthLabel = computed(() => dateText(cursor.value, { month: 'long', year: 'numeric' }))
const dayLabel = d => dateText(new Date(d + 'T00:00:00'), { weekday: 'long', day: 'numeric', month: 'long' })

// Grid: Monday-first, 6 weeks.
const gridStart = computed(() => { const d = new Date(cursor.value); d.setDate(1 - ((d.getDay() + 6) % 7)); return d })
const gridEnd = computed(() => { const d = new Date(gridStart.value); d.setDate(d.getDate() + 41); return d })

const startDay = it => it.start.slice(0, 10)
// All-day ends are exclusive (FullCalendar style): last day = end - 1.
const endDay = it => {
  if (!it.end) return startDay(it)
  if (it.all_day) { const d = new Date(it.end + 'T00:00:00'); d.setDate(d.getDate() - 1); return iso(d) }
  return it.end.slice(0, 10)
}
const covers = (it, day) => startDay(it) <= day && endDay(it) >= day

const cells = computed(() => Array.from({ length: 42 }, (_, i) => {
  const d = new Date(gridStart.value); d.setDate(d.getDate() + i)
  const key = iso(d)
  return {
    iso: key, day: d.getDate(), inMonth: d.getMonth() === cursor.value.getMonth(), isToday: key === todayIso,
    items: items.value.filter(it => it.type !== 'term' && covers(it, key)),
    term: items.value.find(it => it.type === 'term' && covers(it, key)),
  }
}))
const monthItems = computed(() => {
  const first = iso(cursor.value), last = iso(new Date(cursor.value.getFullYear(), cursor.value.getMonth() + 1, 0))
  return items.value.filter(it => startDay(it) <= last && endDay(it) >= first && it.type !== 'term')
})
const sideItems = computed(() => (selected.value ? items.value.filter(it => it.type !== 'term' && covers(it, selected.value)) : upcoming.value))

const when = it => {
  const opts = it.all_day ? { day: 'numeric', month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
  const s = dateText(new Date(it.all_day ? it.start + 'T00:00:00' : it.start), opts)
  const e = endDay(it) !== startDay(it) ? dateText(new Date(endDay(it) + 'T00:00:00'), { day: 'numeric', month: 'short', year: 'numeric' }) : null
  return e ? `${s} — ${e}` : s
}

const ItemRow = defineComponent({
  props: { it: Object, compact: Boolean },
  emits: ['open'],
  setup: (props, { emit }) => () => {
    const it = props.it, d = new Date(it.all_day ? it.start + 'T00:00:00' : it.start)
    return h('button', { type: 'button', class: 'flex w-full items-center gap-3 py-3 text-left hover:bg-slate-50 rounded-lg px-1', onClick: () => emit('open') }, [
      h('span', { class: 'flex h-12 w-11 shrink-0 flex-col items-center justify-center rounded-xl text-white', style: { background: it.color } }, [
        h('b', { class: 'text-base leading-none' }, d.getDate()),
        h('small', { class: 'text-[10px] font-semibold uppercase' }, dateText(d, { month: 'short' })),
      ]),
      h('span', { class: 'min-w-0 flex-1' }, [
        h('span', { class: 'block truncate font-semibold text-slate-800' }, it.title),
        h('span', { class: 'block truncate text-xs text-slate-500' }, [it.type_label, !it.all_day ? ' · ' + dateText(d, { hour: '2-digit', minute: '2-digit' }) : '', it.course ? ' · ' + it.course.code : ''].join('')),
      ]),
    ])
  },
})

const load = async () => {
  loading.value = true; error.value = ''
  try {
    const params = { start: iso(gridStart.value), end: iso(gridEnd.value) }
    Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v })
    items.value = (await getCalendar(params)).data.data
  } catch (err) { error.value = apiMessage(err, tr('Unable to load the calendar.', 'មិនអាចផ្ទុកប្រតិទិនបានទេ។')) }
  finally { loading.value = false }
}

const shift = n => { cursor.value = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + n, 1); selected.value = null }
const goToday = () => { cursor.value = new Date(new Date().getFullYear(), new Date().getMonth(), 1); selected.value = todayIso }
const selectDay = cell => { selected.value = selected.value === cell.iso ? null : cell.iso }
const open = it => { detail.value = it }

watch(cursor, load)
watch(() => filters.academic_year_id, () => { if (filters.semester_id && !semesters.value.some(s => s.id === filters.semester_id)) filters.semester_id = '' })
watch(() => filters.semester_id, id => {
  const s = semesters.value.find(x => x.id === id)
  if (s) { const d = new Date(s.start + 'T00:00:00'); cursor.value = new Date(d.getFullYear(), d.getMonth(), 1) }
})
watch(() => [filters.academic_year_id, filters.semester_id, filters.type, filters.course_id], load)

const loadAll = async () => {
  try {
    const { data } = await getCalendarFilters()
    Object.assign(meta, data)
  } catch { /* filters are optional */ }
  try { upcoming.value = (await getUpcoming(30)).data.data } catch { upcoming.value = [] }
  await load()
}
watch(km, loadAll) // event type names come from the server in the chosen language

onMounted(async () => {
  await loadAll()
  const wanted = route.query.item && items.value.find(i => i.id === route.query.item)
  if (wanted) open(wanted)
})
</script>

<style scoped>
.sel { margin-top: 0.25rem; display: block; width: 100%; border-radius: 0.75rem; border: 1px solid #cbd5e1; background: #fff; padding: 0.6rem 0.75rem; font-size: 0.875rem; color: #1e293b; }
.sel:focus { outline: none; border-color: #0568a0; }
.nav { display: inline-flex; height: 2rem; width: 2rem; align-items: center; justify-content: center; border-radius: 0.5rem; color: #475569; }
.nav:hover { background: #f1f5f9; }
</style>
