<template>
  <!-- Khmer / English dropdown, same look as the one in the admin. -->
  <div ref="root" class="lang-switch" :class="{ 'is-compact': compact }" @keydown.esc="close">
    <button ref="trigger" type="button" class="lang-trigger" :aria-expanded="isOpen" :aria-label="`ភាសា / Language: ${current.label}`" @click="isOpen = !isOpen">
      <img :src="current.flag" alt="" /><span class="lang-name">{{ current.label }}</span><span class="lang-caret" aria-hidden="true"></span>
    </button>
    <div v-if="isOpen" class="lang-menu">
      <button v-for="lang in languages" :key="lang.code" type="button" :lang="lang.code"
        :class="{ 'is-active': lang.code === current.code }" :aria-current="lang.code === current.code ? 'true' : undefined" @click="select(lang.code)">
        <img :src="lang.flag" alt="" /><span>{{ lang.label }}</span><span v-if="lang.code === current.code" class="lang-tick" aria-hidden="true">✓</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useLangStore } from '@/stores/lang'

// compact: phones show only the flag (for the crowded top bar).
defineProps({ compact: { type: Boolean, default: false } })

const languages = [
  { code: 'km', label: 'ខ្មែរ', flag: '/images/flags/km.png' },
  { code: 'en', label: 'English', flag: '/images/flags/en.png' },
]
const langStore = useLangStore()
const isOpen = ref(false)
const root = ref(null)
const trigger = ref(null)
const current = computed(() => languages.find(l => l.code === langStore.currentLang) || languages[0])

const close = () => {
  if (!isOpen.value) return
  isOpen.value = false
  trigger.value?.focus()
}
const select = code => { langStore.setLang(code); close() }

const onOutside = event => { if (!root.value?.contains(event.target)) isOpen.value = false }
onMounted(() => document.addEventListener('click', onOutside))
onUnmounted(() => document.removeEventListener('click', onOutside))
</script>

<style scoped>
.lang-switch { position: relative; display: inline-block; text-align: left; }
.lang-trigger { display: flex; align-items: center; gap: 8px; min-height: 38px; padding: 4px 10px; border: 1px solid #dbe3ea; border-radius: 8px; background: #fff; color: #374151; font-size: 14px; cursor: pointer; user-select: none; }
.lang-trigger:hover, .lang-trigger[aria-expanded="true"] { background: #f4f7fa; }
.lang-switch button:focus-visible { outline: 2px solid #0568a0; outline-offset: 1px; }
.lang-switch img { width: 24px; height: 16px; flex: 0 0 24px; max-width: none; object-fit: cover; border-radius: 2px; box-shadow: 0 0 0 1px rgba(15, 23, 42, .12); }
.lang-caret { margin-top: 4px; border: 4px solid transparent; border-top-color: #9ca3af; }
.lang-menu { position: absolute; top: calc(100% + 6px); right: 0; z-index: 60; min-width: 160px; padding: 6px; border: 1px solid #e5e7eb; border-radius: 10px; background: #fff; box-shadow: 0 10px 25px rgba(15, 23, 42, .12); }
.lang-menu button { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 40px; padding: 6px 10px; border-radius: 7px; color: #374151; font-size: 14px; text-align: left; cursor: pointer; }
.lang-menu button:hover { background: #f4f7fa; }
.lang-menu button.is-active { background: #eef7fc; color: #045280; font-weight: 600; }
.lang-tick { margin-left: auto; }

@media (max-width: 639.98px) {
  .is-compact .lang-name, .is-compact .lang-caret { display: none; }
  .is-compact .lang-trigger { padding: 4px 8px; }
}

/* Dark mode exists only inside the student portal. */
:global(.dark .portal .lang-trigger), :global(.dark .portal .lang-menu) { border-color: #2a3a57; background: #111b2e; color: #cbd5e1; }
:global(.dark .portal .lang-menu button) { color: #cbd5e1; }
:global(.dark .portal .lang-trigger:hover), :global(.dark .portal .lang-trigger[aria-expanded="true"]), :global(.dark .portal .lang-menu button:hover) { background: #1a2944; }
:global(.dark .portal .lang-menu button.is-active) { background: rgba(21, 132, 196, .2); color: #5cb8ea; }
</style>
