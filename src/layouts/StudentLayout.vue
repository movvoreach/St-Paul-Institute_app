<template>
  <div class="portal flex h-screen overflow-hidden bg-[#f5f7fa] font-sans text-slate-800 selection:bg-brand-500/20 selection:text-brand-700">
    <!-- Mobile drawer -->
    <MobileMenu :isOpen="mobileMenuOpen" @close="mobileMenuOpen = false" />

    <div class="flex min-w-0 flex-1 flex-col overflow-hidden">
      <Transition name="slide-y"><TopHeader v-if="!ui.focusMode" @toggle-mobile="mobileMenuOpen = true" /></Transition>
      <main ref="mainRef" class="relative flex-1 overflow-y-auto scroll-smooth bg-[#f5f7fa] focus:outline-none">
        <div class="w-full px-4 py-6 sm:px-6 sm:py-8 xl:px-10">
          <router-view v-slot="{ Component, route }">
            <Transition name="page" mode="out-in">
              <component :is="Component" :key="route.path" />
            </Transition>
          </router-view>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import TopHeader from '@/components/layout/TopHeader.vue'
import MobileMenu from '@/components/layout/MobileMenu.vue'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'

onMounted(() => useAuthStore().refreshUser())

const mobileMenuOpen = ref(false)
const ui = useUiStore()


// The portal scrolls inside <main>, not the window, so reset it on page change.
const route = useRoute()
const mainRef = ref(null)
watch(() => route.path, () => { mainRef.value?.scrollTo({ top: 0 }); mobileMenuOpen.value = false })
</script>

<style scoped>
.slide-y-enter-active, .slide-y-leave-active { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.slide-y-enter-from, .slide-y-leave-to { margin-top: -4.5rem; opacity: 0; }
</style>
