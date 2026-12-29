<template>
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="opacity-0 translate-y-4 scale-90"
    enter-to-class="opacity-100 translate-y-0 scale-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="opacity-100 translate-y-0 scale-100"
    leave-to-class="opacity-0 translate-y-4 scale-90"
  >
    <button
      v-show="showButton"
      @click="scrollToTop"
      type="button"
      :aria-label="tr('Scroll to top', 'ឡើងទៅលើ')"
      class="fixed bottom-6 right-6 z-50 w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-[#0c1e5b] hover:bg-[#07133b] text-white shadow-xl flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 border border-white/10"
    >
      <ChevronUpIcon class="w-5 h-5 stroke-[2.5]" />
    </button>
  </Transition>
</template>

<script setup>
import { tr } from '@/utils/tr'
import { ref, onMounted, onUnmounted } from 'vue'
import { ChevronUpIcon } from 'lucide-vue-next'

const showButton = ref(false)

const handleScroll = () => {
  showButton.value = window.scrollY > 250
}

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>
