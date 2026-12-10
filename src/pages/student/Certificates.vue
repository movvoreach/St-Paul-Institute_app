<template>
  <div class="space-y-6 text-slate-800">
    <div><h1 class="text-3xl font-bold">Completion certificates</h1><p class="mt-2 text-sm text-slate-500">LMS completion records for courses you have finished. These records confirm lesson completion.</p></div>
    <div v-if="loading" class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"><div v-for="i in 3" :key="i" class="skeleton h-52 rounded-2xl"></div></div>
    <p v-else-if="error" role="alert" class="text-rose-700">{{ error }} <button @click="load" class="underline">Try again</button></p>
    <EmptyState v-else-if="!records.length" title="No completed courses yet" description="Complete all lessons in an enrolled course to receive its completion record." actionText="My courses" @action="router.push('/student/courses')" />
    <div v-else class="stagger grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      <article v-for="record in records" :key="record.id"
        class="card card-hover group relative overflow-hidden p-6" :class="{ 'ring-2 ring-brand-600/40': selected?.id === record.id }">
        <!-- certificate border + seal -->
        <span class="pointer-events-none absolute inset-2 rounded-xl border border-dashed border-brand-200 transition-colors group-hover:border-brand-500/50"></span>
        <span class="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-amber-200 to-amber-400 opacity-80 transition-transform duration-500 group-hover:scale-125 group-hover:rotate-12"></span>
        <AwardIcon class="absolute right-3 top-3 h-7 w-7 text-amber-700" />
        <div class="relative">
          <p class="text-[11px] font-bold uppercase tracking-widest text-brand-600">Certificate of completion</p>
          <h2 class="mt-3 line-clamp-2 pr-10 text-lg font-bold leading-snug">{{ record.course_title }}</h2>
          <p class="mt-2 text-sm text-slate-500">{{ record.completed_lessons }} of {{ record.total_lessons }} lessons completed</p>
          <p v-if="record.issue_date" class="mt-1 text-xs text-slate-400">Completed {{ new Date(record.issue_date).toLocaleDateString() }}</p>
          <p class="mt-3 truncate font-mono text-[11px] text-slate-400">{{ record.credential_id }}</p>
          <p v-if="record.status === 'revoked'" class="mt-2 inline-block rounded-full bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-700">Revoked</p>
          <a v-else-if="record.verify_url" :href="record.verify_url" target="_blank" rel="noopener" class="mt-2 inline-block text-xs font-semibold text-brand-600 hover:underline">Verify online ↗</a>
          <div class="mt-5 flex flex-wrap gap-2">
            <AppButton size="sm" variant="secondary" @click="selected = record">View</AppButton>
            <AppButton size="sm" @click="printRecord(record)">Print / Save PDF</AppButton>
          </div>
        </div>
      </article>
    </div>
    <section v-if="selected" class="relative overflow-hidden rounded-3xl border-4 border-double border-brand-200 bg-gradient-to-b from-white to-brand-50/40 p-6 text-center shadow-xl animate-fade-up sm:p-12" aria-label="Completion record preview">
      <img src="/images/SPI-logo-landscape.png" alt="St. Paul Institute" class="h-14 mx-auto mb-6" />
      <p class="text-xs uppercase tracking-widest text-[#0568a0]">Certificate of course completion</p>
      <h2 class="mt-5 text-2xl font-semibold">{{ selected.student_name }}</h2>
      <p class="my-4 text-sm text-slate-500">has completed all lessons in</p>
      <h3 class="text-xl font-semibold">{{ selected.course_title }}</h3>
      <p class="mt-6 text-xs text-slate-500">{{ selected.credential_id }}</p>
      <p v-if="selected.issue_date" class="mt-2 text-sm text-slate-500">Completed {{ new Date(selected.issue_date).toLocaleDateString() }}</p>
      <div class="mt-8 flex justify-center gap-3"><AppButton variant="secondary" @click="selected = null">Close preview</AppButton><AppButton @click="printRecord(selected)">Print / Save PDF</AppButton></div>
    </section>
    <p v-if="printError" role="alert" class="text-sm text-rose-700">{{ printError }}</p>
  </div>
</template>
<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getCertificates, getCertificate } from '@/services/certificates'
import { AwardIcon } from 'lucide-vue-next'
import AppButton from '@/components/common/AppButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
const router = useRouter(), records = ref([]), selected = ref(null), loading = ref(true), error = ref(''), printError = ref('')
const load = async () => {
  loading.value = true; error.value = ''
  try { records.value = (await getCertificates()).data.data || [] }
  catch (err) { error.value = err.response?.data?.message || 'Unable to load completion records.' }
  finally { loading.value = false }
}
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))
const printRecord = async record => {
  printError.value = ''
  const popup = window.open('', '_blank')
  if (!popup) { printError.value = 'Allow pop-ups for this site to print your record.'; return }
  popup.document.write('<p>Loading completion record…</p>')
  try {
    const verified = (await getCertificate(record.id)).data.data
    popup.document.open()
    popup.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Course completion record</title><style>body{font-family:Arial,sans-serif;color:#17324d;padding:40px;text-align:center}main{border:2px solid #0568a0;padding:60px 30px}h1{font-size:30px}h2{font-size:26px}p{line-height:1.8}.small{font-size:12px;color:#64748b}.qr svg{width:110px;height:110px}.revoked{color:#dc2626;font-weight:800;font-size:24px}button{margin-top:24px;padding:12px 24px;background:#0568a0;color:white;border:0;border-radius:8px;cursor:pointer}@media print{button{display:none}body{padding:0}@page{size:A4 landscape;margin:20mm}}</style></head><body><main><img src="${window.location.origin}/images/SPI-logo-landscape.png" alt="St. Paul Institute" height="60"><h1>Certificate of Course Completion</h1><p>This LMS record confirms that</p><h2>${escape(verified.student_name)}</h2><p>has completed all ${escape(verified.total_lessons)} lessons in</p><h2>${escape(verified.course_title)}</h2>${verified.qr_svg ? `<div class="qr">${verified.qr_svg}<div class="small">Scan to verify · ${escape(verified.verification_code)}</div></div>` : ''}${verified.status === 'revoked' ? '<p class="revoked">REVOKED</p>' : ''}<p class="small">${escape(verified.credential_id)}${verified.issue_date ? '<br>Completed ' + escape(new Date(verified.issue_date).toLocaleDateString()) : ''}</p><p class="small">Generated from St. Paul Institute LMS learning records.</p></main><button onclick="window.print()">Print / Save as PDF</button></body></html>`)
    popup.document.close()
    popup.opener = null
  } catch (err) { popup.close(); printError.value = err.response?.data?.message || 'Unable to verify this completion record.' }
}
onMounted(load)
</script>
