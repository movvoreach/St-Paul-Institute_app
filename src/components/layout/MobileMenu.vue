<template>
  <Transition enter-active-class="transition duration-200" enter-from-class="opacity-0" leave-active-class="transition duration-150" leave-to-class="opacity-0">
    <div v-if="isOpen" class="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
      <div class="absolute inset-0 bg-slate-900/60" @click="$emit('close')"></div>

      <div class="relative flex h-full w-full max-w-xs flex-col bg-white text-slate-800 shadow-2xl">
        <!-- User -->
        <div class="flex items-center gap-3 border-b border-slate-200 bg-slate-50 p-4">
          <span class="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-900 font-bold text-white">
            <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" alt="" class="h-full w-full object-cover">
            <span v-else>{{ (authStore.user?.name || 'S').charAt(0).toUpperCase() }}</span>
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-bold text-slate-900">{{ authStore.user?.name || 'Student' }}</p>
            <p class="truncate text-xs text-slate-500">{{ authStore.user?.email }}</p>
          </div>
          <button @click="$emit('close')" class="rounded-full p-2 text-slate-500 hover:bg-slate-200" aria-label="Close menu">
            <XIcon class="h-5 w-5" />
          </button>
        </div>

        <!-- Links -->
        <nav class="flex-1 overflow-y-auto py-2">
          <router-link v-for="item in items" :key="item.href" :to="item.href" @click="$emit('close')"
            class="flex items-center gap-3 border-l-[3px] px-4 py-3 text-sm transition-colors"
            :class="isActive(item.href) ? 'border-brand-600 bg-brand-50 font-bold text-brand-700' : 'border-transparent text-slate-700 hover:bg-slate-50'">
            <component :is="item.icon" class="h-4.5 w-4.5" :class="isActive(item.href) ? 'text-brand-600' : 'text-slate-400'" />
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
