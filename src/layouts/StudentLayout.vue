<template>
  <div class="portal h-screen flex overflow-hidden bg-slate-100/70 text-slate-800 font-sans relative selection:bg-blue-500/20 selection:text-blue-700">
    <!-- Desktop Sidebar -->
    <Transition name="slide-x"><Sidebar v-if="!ui.focusMode" class="hidden lg:flex" /></Transition>

    <!-- Mobile Drawer -->
    <MobileMenu :isOpen="mobileMenuOpen" @close="mobileMenuOpen = false" />

    <div class="flex flex-col w-0 flex-1 overflow-hidden relative z-10">
      <!-- Top header -->
      <Transition name="slide-y"><TopHeader v-if="!ui.focusMode" @toggle-mobile="mobileMenuOpen = true" /></Transition>

      <!-- Main content container -->
      <main ref="mainRef" class="flex-1 relative z-10 overflow-y-auto focus:outline-none scroll-smooth">
        <div class="mx-auto px-4 py-8 sm:px-6 lg:px-8" :class="ui.focusMode ? 'max-w-[1500px]' : 'max-w-7xl'">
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
import Sidebar from '@/components/layout/Sidebar.vue'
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
.slide-x-enter-active, .slide-x-leave-active, .slide-y-enter-active, .slide-y-leave-active { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.slide-x-enter-from, .slide-x-leave-to { margin-left: -16rem; opacity: 0; }
.slide-y-enter-from, .slide-y-leave-to { margin-top: -4rem; opacity: 0; }
</style>
