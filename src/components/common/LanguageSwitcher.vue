<template>
  <div class="relative" ref="dropdownRef">
    <!-- Dropdown Trigger Button -->
    <button
      type="button"
      @click="isOpen = !isOpen"
      class="flex h-10 items-center gap-2 rounded-full px-3 text-slate-600 transition-colors hover:bg-slate-100 hover:text-brand-600 cursor-pointer select-none" :class="{ 'bg-slate-100': isOpen }"
    >
      <!-- Circular Flag Badge -->
      <div class="w-6 h-6 rounded-full bg-brand-50 flex items-center justify-center text-[10px] font-bold text-brand-700 overflow-hidden">
        <span>{{ currentLangObj.flag }}</span>
      </div>
      <span class="text-sm font-bold">
        {{ currentLangObj.label }}
      </span>
      <ChevronDownIcon 
        class="w-4 h-4 text-slate-400 transition-transform duration-200" 
        :class="{ 'rotate-180': isOpen }" 
      />
    </button>

    <!-- Dropdown Menu Panel -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="transform scale-95 opacity-0 -translate-y-2"
      enter-to-class="transform scale-100 opacity-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="transform scale-100 opacity-100 translate-y-0"
      leave-to-class="transform scale-95 opacity-0 -translate-y-2"
    >
      <div
        v-show="isOpen"
        class="absolute right-0 mt-2 w-36 rounded-xl bg-white border border-slate-200 shadow-xl p-1 z-50 overflow-hidden"
      >
        <button
          v-for="lang in languages"
          :key="lang.code"
          type="button"
          @click="selectLang(lang.code)"
          class="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          :class="langStore.currentLang === lang.code 
            ? 'bg-brand-50 text-brand-700 font-bold' 
            : 'text-slate-700 hover:bg-slate-100'"
        >
          <div class="flex items-center gap-2">
            <div class="w-6 h-6 rounded-full bg-brand-50 flex items-center justify-center text-[10px] font-bold text-brand-700 overflow-hidden">
              <span>{{ lang.flag }}</span>
            </div>
            <span>{{ lang.label }}</span>
          </div>
          <CheckIcon v-if="langStore.currentLang === lang.code" class="w-3.5 h-3.5 text-[#0568a0]" />
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useLangStore } from '@/stores/lang'
import { ChevronDownIcon, CheckIcon } from 'lucide-vue-next'

const langStore = useLangStore()
const isOpen = ref(false)
const dropdownRef = ref(null)

const languages = [
  { code: 'km', label: 'ខ្មែរ', flag: '🇰🇭', title: 'ភាសាខ្មែរ' },
  { code: 'en', label: 'EN', flag: '🇬🇧', title: 'English' }
]

const currentLangObj = computed(() => {
  return languages.find(l => l.code === langStore.currentLang) || languages[0]
})

const selectLang = (code) => {
  langStore.setLang(code)
  isOpen.value = false
}

const handleClickOutside = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
