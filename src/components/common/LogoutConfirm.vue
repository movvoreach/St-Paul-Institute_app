<template>
  <Teleport to="body">
    <Transition enter-active-class="transition duration-150 ease-out" enter-from-class="opacity-0" leave-active-class="transition duration-100 ease-in" leave-to-class="opacity-0">
      <div v-if="open" class="fixed inset-0 z-[100] flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-labelledby="logout-title" aria-describedby="logout-desc" @keydown.esc="!busy && $emit('cancel')">
        <div class="absolute inset-0 bg-slate-900/50" @click="!busy && $emit('cancel')"></div>

        <div class="portal relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-[0_24px_48px_-12px_rgba(15,23,42,0.35)]">
          <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <LogOutIcon class="h-6 w-6" />
          </span>
          <h2 id="logout-title" class="mt-4 text-lg font-bold text-slate-900">{{ km ? 'ចាកចេញពីគណនី?' : 'Log out?' }}</h2>
          <p id="logout-desc" class="mt-1.5 text-sm text-slate-500">
            {{ km ? 'តើអ្នកពិតជាចង់ចាកចេញមែនទេ? អ្នកនឹងត្រូវចូលម្តងទៀតដើម្បីបន្តការសិក្សា។' : 'Are you sure you want to log out? You will need to sign in again to continue learning.' }}
          </p>

          <div class="mt-6 grid grid-cols-2 gap-3">
            <button ref="cancelBtn" type="button" :disabled="busy" @click="$emit('cancel')"
              class="h-11 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50">
              {{ km ? 'បោះបង់' : 'Cancel' }}
            </button>
            <button type="button" :disabled="busy" @click="$emit('confirm')"
              class="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 text-sm font-bold text-white transition-colors hover:bg-rose-700 disabled:opacity-70">
              <span v-if="busy" class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
              {{ km ? 'ចាកចេញ' : 'Log out' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { LogOutIcon } from 'lucide-vue-next'
import { useLangStore } from '@/stores/lang'

const props = defineProps({
  open: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
})
defineEmits(['confirm', 'cancel'])

const lang = useLangStore()
const km = computed(() => lang.isKhmer)

// Focus "Cancel" when the dialog opens, so Enter or Space never logs out by accident.
const cancelBtn = ref(null)
watch(() => props.open, async v => { if (v) { await nextTick(); cancelBtn.value?.focus() } })
</script>
