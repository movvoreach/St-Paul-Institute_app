<template>
  <div v-if="isOpen" class="relative z-50 lg:hidden" role="dialog" aria-modal="true">
    <div 
      class="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity" 
      @click="$emit('close')"
    ></div>

    <div class="fixed inset-0 flex z-50">
      <div class="relative flex-1 flex flex-col max-w-xs w-full bg-[#0b1120] border-r border-white/[0.08]">
        <div class="absolute top-0 right-0 -mr-12 pt-2">
          <button 
            @click="$emit('close')"
            class="ml-1 flex items-center justify-center h-10 w-10 rounded-xl bg-slate-900/80 text-white border border-white/10 focus:outline-none"
          >
            <span class="sr-only">Close sidebar</span>
            <XIcon class="h-5 w-5" />
          </button>
        </div>

        <!-- Header -->
        <div class="flex-shrink-0 flex items-center px-4 h-16 border-b border-white/[0.08]">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 via-sky-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/25 border border-cyan-400/40">
              <CpuIcon class="w-4 h-4" />
            </div>
            <span class="text-white font-extrabold text-lg tracking-tight font-sans">Learn<span class="text-cyan-400">Core</span></span>
          </div>
        </div>

        <!-- Links -->
        <div class="flex-1 h-0 pt-4 pb-4 overflow-y-auto px-3 space-y-1">
          <router-link
            v-for="item in navigation"
            :key="item.name"
            :to="item.href"
            @click="$emit('close')"
            class="group flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all"
            :class="[
              $route.path === item.href 
                ? 'bg-cyan-500/15 text-cyan-300 border-l-2 border-cyan-400' 
                : 'text-slate-300 hover:bg-white/[0.04] hover:text-white'
            ]"
          >
            <component
              :is="item.icon"
              class="mr-3 flex-shrink-0 h-4 w-4"
              :class="$route.path === item.href ? 'text-cyan-400' : 'text-slate-400 group-hover:text-white'"
              aria-hidden="true"
            />
            {{ item.name }}
          </router-link>
        </div>
        
        <!-- User Footer -->
        <div class="flex-shrink-0 bg-slate-950/60 p-4 border-t border-white/[0.08]">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-xs uppercase overflow-hidden border border-white/20">
                <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" class="w-full h-full object-cover">
                <span v-else>{{ (authStore.user?.name || 'S').charAt(0) }}</span>
              </div>
              <div class="min-w-0">
                <p class="text-sm font-semibold text-white truncate">
                  {{ authStore.user?.name || 'Student' }}
                </p>
                <p class="text-xs text-cyan-400 font-mono">Student Account</p>
              </div>
            </div>
            <button 
              @click="handleLogout" 
              class="text-slate-400 hover:text-rose-400 p-2 rounded-lg hover:bg-rose-500/10 transition-colors"
              title="Logout"
            >
              <LogOutIcon class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { 
  CpuIcon,
  LayoutDashboardIcon, 
  LibraryIcon, 
  CompassIcon,
  MilestoneIcon,
  AwardIcon, 
  TrendingUpIcon,
  UserIcon,
  LogOutIcon,
  XIcon
} from 'lucide-vue-next'

defineProps({
  isOpen: {
    type: Boolean,
    required: true
  }
})

const emit = defineEmits(['close'])

const authStore = useAuthStore()
const router = useRouter()
const handleLogout = async () => { await authStore.logout(); emit('close'); router.push('/login') }

const navigation = [
  { name: 'Dashboard', href: '/student/dashboard', icon: LayoutDashboardIcon },
  { name: 'My Courses', href: '/student/courses', icon: LibraryIcon },
  { name: 'Explore Courses', href: '/courses', icon: CompassIcon },
  { name: 'Quizzes', href: '/student/quizzes', icon: LibraryIcon },
  { name: 'Assignments', href: '/student/assignments', icon: MilestoneIcon },
  { name: 'Completion records', href: '/student/certificates', icon: AwardIcon },
  { name: 'Progress', href: '/student/progress', icon: TrendingUpIcon },
  { name: 'Profile', href: '/student/profile', icon: UserIcon },
]
</script>
