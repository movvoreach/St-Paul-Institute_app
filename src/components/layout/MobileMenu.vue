<template>
  <Transition enter-active-class="transition duration-200" enter-from-class="opacity-0" leave-active-class="transition duration-150" leave-to-class="opacity-0">
    <div v-if="isOpen" class="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" :aria-label="tr('Navigation', 'ម៉ឺនុយ')">
      <div class="absolute inset-0 bg-slate-900/60" @click="$emit('close')"></div>

      <div class="relative flex h-full w-full max-w-xs flex-col bg-white text-slate-800 shadow-2xl">
        <!-- User -->
        <div class="flex items-center gap-3 mx-3 mt-4 rounded-2xl bg-gradient-to-r from-[#0c1e5b] to-[#20498c] p-3">
          <span class="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/15 ring-2 ring-blue-200 font-bold text-white">
            <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" alt="" class="h-full w-full object-cover">
            <span v-else>{{ (authStore.user?.name || 'S').charAt(0).toUpperCase() }}</span>
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-bold leading-6 text-white">{{ authStore.user?.name || tr('Student', 'និស្សិត') }}</p>
            <p class="truncate text-xs text-blue-100">{{ authStore.user?.email }}</p>
          </div>
          <button @click="$emit('close')" class="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20" :aria-label="tr('Close menu', 'បិទម៉ឺនុយ')">
            <XIcon class="h-5 w-5" />
          </button>
        </div>

        <!-- Links -->
        <nav class="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
          <router-link v-for="item in items" :key="item.href" :to="item.href" @click="$emit('close')"
            class="flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2 text-sm leading-7 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500"
            :class="isActive(item.href) ? 'bg-[#163e89] font-semibold text-white shadow-sm' : 'text-slate-700 hover:bg-blue-50'">
            <component :is="item.icon" class="h-5 w-5 shrink-0" :class="isActive(item.href) ? 'text-white' : 'text-slate-500'" />
            {{ item.name }}
          </router-link>
        </nav>

        <div class="border-t border-slate-200 p-3">
          <button @click="confirmLogout = true" class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-rose-50 hover:text-rose-600">
            <LogOutIcon class="h-4 w-4" /> {{ km ? 'ចាកចេញ' : 'Log out' }}
          </button>
        </div>
      </div>
      <LogoutConfirm :open="confirmLogout" :busy="loggingOut" @confirm="handleLogout" @cancel="confirmLogout = false" />
    </div>
  </Transition>
</template>

<script setup>
import { tr } from '@/utils/tr'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import LogoutConfirm from '@/components/common/LogoutConfirm.vue'
import { useAuthStore } from '@/stores/auth'
import { LogOutIcon, XIcon } from 'lucide-vue-next'
import { useStudentNav } from './studentNav'

defineProps({ isOpen: { type: Boolean, required: true } })
const emit = defineEmits(['close'])

const authStore = useAuthStore()
const router = useRouter()
const { items, isActive, km } = useStudentNav()
const confirmLogout = ref(false)
const loggingOut = ref(false)
const handleLogout = async () => {
  loggingOut.value = true
  try {
    await authStore.logout()
    emit('close')
    router.push('/login')
  } finally {
    loggingOut.value = false
    confirmLogout.value = false
  }
}
</script>
