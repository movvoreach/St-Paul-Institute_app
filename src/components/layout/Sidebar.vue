<template>
  <aside 
    class="flex flex-col bg-[#0c1e5b] text-slate-100 border-r border-slate-800 transition-all duration-300 z-30 relative select-none h-screen shadow-xl"
    :class="isCollapsed ? 'w-20' : 'w-64'"
  >
    <!-- Brand Header -->
    <div class="flex items-center h-16 flex-shrink-0 px-4 border-b border-white/10 justify-between">
      <div 
        class="flex items-center gap-3 cursor-pointer group overflow-hidden" 
        @click="router.push('/')"
      >
        <div class="keep-white bg-white p-1.5 rounded-xl shadow-md flex-shrink-0">
          <img 
            src="/images/SPI-logo-landscape.png" 
            alt="St. Paul Institute" 
            class="h-7 w-auto object-contain"
          />
        </div>
        
        <div v-if="!isCollapsed" class="flex flex-col transition-opacity duration-200">
          <div class="flex items-center gap-1.5">
            <span class="font-bold text-sm text-white tracking-tight font-sans">SPI Portal</span>
            <span class="text-[9px] font-mono px-1.5 py-0.5 rounded bg-blue-400/20 text-sky-200 border border-blue-400/30">v2.0</span>
          </div>
          <span class="text-[10px] text-slate-300 font-sans tracking-wider">St. Paul Institute</span>
        </div>
      </div>

      <!-- Collapse Toggle Button (Desktop only) -->
      <button 
        @click="toggleCollapse"
        class="hidden lg:flex w-7 h-7 rounded-lg items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
        :title="isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'"
      >
        <ChevronLeftIcon v-if="!isCollapsed" class="w-4 h-4" />
        <ChevronRightIcon v-else class="w-4 h-4" />
      </button>
    </div>
    
    <!-- Navigation List -->
    <div class="h-0 flex-1 flex flex-col overflow-y-auto py-4 px-3 space-y-1">
      <div v-if="!isCollapsed" class="px-3 pb-2 text-[10px] font-mono uppercase tracking-widest text-sky-300 font-semibold">
        MENU / ម៉ឺនុយ
      </div>

      <router-link
        v-for="item in navigation"
        :key="item.name"
        :to="item.href"
        class="group flex items-center px-3 py-2.5 text-xs sm:text-sm font-medium rounded-xl transition-all duration-200 relative"
        :class="[
          isActiveRoute(item.href)
            ? 'bg-white/15 text-white font-bold border-l-4 border-sky-400 shadow-sm'
            : 'text-slate-300 hover:text-white hover:bg-white/10'
        ]"
        :title="isCollapsed ? item.name : ''"
      >
        <component
          :is="item.icon"
          class="flex-shrink-0 h-4 w-4 transition-colors duration-200"
          :class="[
            isActiveRoute(item.href) ? 'text-sky-300' : 'text-slate-300 group-hover:text-white',
            isCollapsed ? 'mx-auto' : 'mr-3'
          ]"
          aria-hidden="true"
        />
        <span v-if="!isCollapsed" class="truncate font-sans">{{ item.name }}</span>
        
        <!-- Active indicator pill -->
        <span 
          v-if="isActiveRoute(item.href) && !isCollapsed" 
          class="ml-auto w-1.5 h-1.5 rounded-full bg-sky-400 shadow-xs"
        ></span>
      </router-link>
    </div>
    
    <!-- Bottom User Section -->
    <div class="flex-shrink-0 border-t border-white/10 p-3 bg-[#081540]">
      <div class="flex items-center gap-3 p-2 rounded-xl hover:bg-white/10 transition-colors group">
        <div class="relative flex-shrink-0">
          <div class="w-9 h-9 rounded-full bg-[#0568a0] text-white flex items-center justify-center font-bold text-xs uppercase shadow-md border border-white/20 overflow-hidden">
            <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" class="w-full h-full object-cover">
            <span v-else>{{ userInitial }}</span>
          </div>
          <!-- Online status dot -->
          <span class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0c1e5b]"></span>
        </div>

        <div v-if="!isCollapsed" class="flex-1 min-w-0">
          <div class="flex items-center gap-1.5">
            <p class="text-xs font-bold text-white truncate font-sans">
              {{ authStore.user?.name || 'Student' }}
            </p>
          </div>
          <div class="flex items-center gap-1.5 mt-0.5">
            <span class="text-[9px] font-sans font-semibold px-1.5 py-0.2 rounded bg-sky-400/20 text-sky-200 uppercase">
              Student
            </span>
          </div>
        </div>

        <!-- Quick actions -->
        <div v-if="!isCollapsed" class="flex items-center gap-1">
          <router-link 
            to="/student/profile" 
            class="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            title="Settings & Profile"
          >
            <SettingsIcon class="w-3.5 h-3.5" />
          </router-link>
          <button 
            @click="handleLogout" 
            class="p-1.5 text-slate-300 hover:text-rose-300 hover:bg-rose-500/20 rounded-lg transition-colors cursor-pointer"
            title="Logout"
          >
            <LogOutIcon class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { 
  CpuIcon,
  LayoutDashboardIcon, 
  LibraryIcon, 
  CompassIcon,
  MilestoneIcon,
  HelpCircleIcon,
  FileCheckIcon,
  AwardIcon, 
  TrendingUpIcon,
  BellIcon,
  SettingsIcon, 
  LogOutIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from 'lucide-vue-next'

import { useLangStore } from '@/stores/lang'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const langStore = useLangStore()

const isCollapsed = ref(false)

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

const userInitial = computed(() => {
  return (authStore.user?.name || 'S').charAt(0).toUpperCase()
})

const navigation = computed(() => [
  { name: langStore.isKhmer ? 'ផ្ទាំងគ្រប់គ្រង' : 'Dashboard', href: '/student/dashboard', icon: LayoutDashboardIcon },
  { name: langStore.isKhmer ? 'វគ្គសិក្សារបស់ខ្ញុំ' : 'My Courses', href: '/student/courses', icon: LibraryIcon },
  { name: langStore.isKhmer ? 'ស្វែងរកវគ្គសិក្សា' : 'Explore Courses', href: '/courses', icon: CompassIcon },
  { name: langStore.isKhmer ? 'កម្រងសំណួរ' : 'Quizzes', href: '/student/quizzes', icon: HelpCircleIcon },
  { name: langStore.isKhmer ? 'កិច្ចការអនុវត្ត' : 'Assignments', href: '/student/assignments', icon: FileCheckIcon },
  { name: langStore.isKhmer ? 'វិញ្ញាបនបត្រ' : 'Completion records', href: '/student/certificates', icon: AwardIcon },
  { name: langStore.isKhmer ? 'វឌ្ឍនភាពសិក្សា' : 'Progress', href: '/student/progress', icon: TrendingUpIcon },
  { name: langStore.isKhmer ? 'ការកំណត់' : 'Settings', href: '/student/profile', icon: SettingsIcon },
])

const isActiveRoute = (href) => {
  if (href === '/courses') {
    return route.path === '/courses' || route.path.startsWith('/courses/')
  }
  if (href === '/student/courses') return route.path.startsWith('/student/courses') || route.path.startsWith('/student/learning/')
  if (href === '/student/quizzes') return route.path === href || route.path.startsWith('/student/quiz/')
  if (href === '/student/assignments') return route.path === href || route.path.startsWith('/student/homework/')
  return route.path === href
}

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}
</script>
