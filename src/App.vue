<template>
  <div>
    <!-- Fullscreen Page Preloader (Exact GAEASYS Style Splash Screen) -->
    <Transition
      leave-active-class="transition-opacity duration-700 ease-out"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div 
        v-if="isLoading" 
        class="fixed inset-0 z-[99999] bg-white flex items-center justify-center select-none"
      >
        <div class="flex flex-col items-center justify-center gap-8 px-4">
          <img
            src="/images/SPI-logo-landscape.png"
            alt="St. Paul Institute"
            class="animate-logo-pulse h-14 w-auto object-contain sm:h-20 md:h-24"
          />
          <LoadingDots :size="14" />
        </div>
      </div>
    </Transition>

    <router-view></router-view>
    <ScrollToTop />
    <ToastHost />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import ScrollToTop from '@/components/common/ScrollToTop.vue'
import ToastHost from '@/components/common/ToastHost.vue'
import LoadingDots from '@/components/common/LoadingDots.vue'

// Show the logo splash once per browser session, not on every reload.
let seen = false
try { seen = sessionStorage.getItem('spi-splash') === '1'; sessionStorage.setItem('spi-splash', '1') } catch { seen = false }
const isLoading = ref(!seen)

onMounted(() => {
  if (isLoading.value) setTimeout(() => { isLoading.value = false }, 700)
})
</script>

<style>
@keyframes logoPulse {
  0% {
    opacity: 0.3;
    transform: scale(0.97);
  }
  50% {
    opacity: 1;
    transform: scale(1.02);
  }
  100% {
    opacity: 0.9;
    transform: scale(1);
  }
}

.animate-logo-pulse {
  animation: logoPulse 1.2s ease-in-out infinite alternate;
}
</style>
