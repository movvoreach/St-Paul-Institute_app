<template>
  <aside class="relative z-20 h-screen shrink-0 flex-col border-r border-slate-200/80 bg-white py-5 transition-[width,padding] duration-200"
    :class="ui.sidebarCollapsed ? 'w-[82px] px-2' : 'w-[264px] px-4'">
    <router-link to="/student/dashboard" class="mb-8 flex h-10 items-center gap-3 overflow-hidden rounded-xl px-2" :class="ui.sidebarCollapsed ? 'justify-center' : ''" aria-label="LearnCore student portal home" title="LearnCore student portal">
      <img src="/images/SPI-logo-landscape.png" alt="St. Paul Institute" class="h-9 shrink-0 object-contain object-left" :class="ui.sidebarCollapsed ? 'w-12' : 'w-[138px]'" />
      <span class="sr-only">LearnCore student portal</span>
    </router-link>

    <p v-if="!ui.sidebarCollapsed" class="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Learning space</p>
    <nav class="min-h-0 flex-1 space-y-1 overflow-y-auto" aria-label="Student navigation">
      <router-link v-for="item in items" :key="item.href" :to="item.href"
        class="group flex min-h-10 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-colors"
        :class="[ui.sidebarCollapsed ? 'justify-center px-0' : '', isActive(item.href) ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900']"
        :title="ui.sidebarCollapsed ? item.name : undefined" :aria-label="item.name"
        >
        <component :is="item.icon" class="h-[18px] w-[18px] shrink-0" :class="isActive(item.href) ? 'text-brand-600' : 'text-slate-400 group-hover:text-slate-600'" />
        <span v-if="!ui.sidebarCollapsed" class="min-w-0 flex-1 truncate">{{ item.name }}</span>
        <span v-if="isActive(item.href) && !ui.sidebarCollapsed" class="h-1.5 w-1.5 rounded-full bg-brand-600" aria-hidden="true"></span>
      </router-link>
    </nav>

    <div v-if="!ui.sidebarCollapsed" class="mt-4 rounded-2xl bg-[#0c1e5b] p-4 text-white">
      <div class="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white/10"><GraduationCapIcon class="h-4 w-4" /></div>
      <p class="text-sm font-semibold">Keep learning</p>
      <p class="mt-1 text-xs leading-5 text-blue-100/75">Your courses and progress are ready whenever you are.</p>
      <router-link to="/student/courses" class="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-blue-100">My learning <ArrowUpRightIcon class="h-3.5 w-3.5" /></router-link>
    </div>

    <div class="mt-4 flex items-center gap-3 border-t border-slate-100 px-2 pt-4" :class="ui.sidebarCollapsed ? 'justify-center px-0' : ''">
      <span class="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-xs font-bold text-slate-600">
        <img v-if="auth.user?.avatar" :src="auth.user.avatar" alt="" class="h-full w-full object-cover" />
        <span v-else>{{ initial }}</span>
      </span>
      <span v-if="!ui.sidebarCollapsed" class="min-w-0 flex-1">
        <span class="block truncate text-xs font-semibold text-slate-800">{{ auth.user?.name || 'Student' }}</span>
        <span class="block truncate text-[11px] text-slate-500">Student portal</span>
      </span>
      <router-link v-if="!ui.sidebarCollapsed" to="/student/profile" class="rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-700" aria-label="Account settings"><Settings2Icon class="h-4 w-4" /></router-link>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useStudentNav } from './studentNav'
import { ArrowUpRightIcon, GraduationCapIcon, Settings2Icon } from 'lucide-vue-next'

const auth = useAuthStore()
const ui = useUiStore()
const { items, isActive } = useStudentNav()
const initial = computed(() => (auth.user?.name || 'S').trim().charAt(0).toUpperCase())
</script>
