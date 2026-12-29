<template>
  <div class="pointer-events-none fixed inset-x-0 top-3 z-[9999] flex flex-col items-center gap-2 px-3 sm:inset-x-auto sm:right-4 sm:top-4 sm:items-end" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="t in toast.items" :key="t.id" role="status"
        class="pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-2xl border bg-white shadow-[0_18px_40px_-12px_rgba(15,23,42,0.35)]"
        :class="styles[t.type].border"
        @mouseenter="pause(t.id)" @mouseleave="resume(t)" @focusin="pause(t.id)" @focusout="resume(t)">
        <div class="flex items-start gap-3 p-4 pr-10">
          <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full animate-pop" :class="styles[t.type].icon">
            <component :is="styles[t.type].glyph" class="h-5 w-5" aria-hidden="true" />
          </span>
          <div class="min-w-0 pt-0.5">
            <p class="text-sm font-bold text-slate-900">{{ t.title }}</p>
            <p v-if="t.message" class="mt-0.5 text-[13px] leading-5 text-slate-600">{{ t.message }}</p>
            <button v-if="t.action" @click="t.action.run(); toast.dismiss(t.id)"
              class="mt-2 rounded-full px-3 py-1 text-xs font-bold transition-colors" :class="styles[t.type].action">{{ t.action.label }}</button>
          </div>
        </div>
        <button @click="toast.dismiss(t.id)" class="absolute right-2 top-2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700" :aria-label="tr('Close', 'បិទ')">
          <XIcon class="h-4 w-4" />
        </button>
        <!-- time left -->
        <span class="absolute bottom-0 left-0 h-[3px] origin-left" :class="styles[t.type].bar"
          :style="{ animation: `toast-timer ${t.duration}ms linear forwards`, animationPlayState: paused.has(t.id) ? 'paused' : 'running', width: '100%' }"></span>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { tr } from '@/utils/tr'
import { onUnmounted, reactive, watch } from 'vue'
import { CheckCircle2Icon, AlertCircleIcon, InfoIcon, AlertTriangleIcon, XIcon } from 'lucide-vue-next'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()
// Closing is timed in JS (not by the CSS bar), so it also works with reduced motion.
// Hover / focus pauses the timer so the message can be read.
const paused = reactive(new Set())
const timers = new Map() // id -> { handle, startedAt, remaining }
const start = (id, ms) => {
  timers.set(id, { handle: setTimeout(() => { timers.delete(id); toast.dismiss(id) }, ms), startedAt: Date.now(), remaining: ms })
}
const pause = id => {
  const t = timers.get(id)
  if (!t || paused.has(id)) return
  clearTimeout(t.handle)
  t.remaining -= Date.now() - t.startedAt
  paused.add(id)
}
const resume = item => {
  const t = timers.get(item.id)
  if (!t || !paused.has(item.id)) return
  paused.delete(item.id)
  start(item.id, Math.max(800, t.remaining))
}
watch(() => toast.items.map(t => t.id), ids => {
  for (const item of toast.items) if (!timers.has(item.id)) start(item.id, item.duration)
  for (const [id, t] of timers) if (!ids.includes(id)) { clearTimeout(t.handle); timers.delete(id); paused.delete(id) }
}, { immediate: true })
onUnmounted(() => timers.forEach(t => clearTimeout(t.handle)))

const styles = {
  success: { glyph: CheckCircle2Icon, icon: 'bg-emerald-50 text-emerald-600', border: 'border-emerald-200', bar: 'bg-emerald-500', action: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white' },
  error: { glyph: AlertCircleIcon, icon: 'bg-rose-50 text-rose-600', border: 'border-rose-200', bar: 'bg-rose-500', action: 'bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white' },
  warning: { glyph: AlertTriangleIcon, icon: 'bg-amber-50 text-amber-600', border: 'border-amber-200', bar: 'bg-amber-500', action: 'bg-amber-50 text-amber-700 hover:bg-amber-600 hover:text-white' },
  info: { glyph: InfoIcon, icon: 'bg-brand-50 text-brand-600', border: 'border-brand-200', bar: 'bg-brand-600', action: 'bg-brand-50 text-brand-700 hover:bg-brand-600 hover:text-white' },
}
</script>

<style>
@keyframes toast-timer { from { transform: scaleX(1); } to { transform: scaleX(0); } }
.toast-enter-active { transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1); }
.toast-leave-active { transition: all 0.2s ease-in; position: absolute; }
.toast-enter-from { opacity: 0; transform: translateY(-16px) scale(0.95); }
.toast-leave-to { opacity: 0; transform: translateX(40px); }
.toast-move { transition: transform 0.25s ease; }
</style>
