<template>
  <header class="sticky top-0 z-20 flex-shrink-0 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 shadow-2xs">
    <!-- Left: Mobile menu toggle & quick search -->
    <div class="flex items-center gap-3 flex-1 max-w-lg">
      <button 
        @click="$emit('toggle-mobile')" 
        class="lg:hidden text-slate-600 hover:text-slate-900 p-2 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none cursor-pointer"
        aria-label="Toggle Navigation"
      >
        <MenuIcon class="h-5 w-5" />
      </button>

      <!-- Global Search Bar -->
      <div class="relative w-full max-w-md hidden sm:block">
        <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <SearchIcon class="h-4 w-4 text-slate-400" />
        </div>
        <input 
          type="text" 
          v-model="searchQuery"
          @keyup.enter="handleSearch"
          placeholder="Search courses..." 
          class="w-full pl-9 pr-14 py-2 rounded-xl bg-slate-100/80 border border-slate-200/80 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#0568a0] focus:ring-2 focus:ring-[#0568a0]/20 transition-all font-sans"
        />
        
      </div>
    </div>

    <!-- Right: Status, Notifications, Language Switcher, Profile -->
    <div class="flex items-center gap-3">
      <!-- Language Switcher (Khmer / English) -->
      <LanguageSwitcher />

      <!-- Light / dark theme -->
      <button @click="ui.toggleTheme()" :title="ui.isDark ? 'Light mode' : 'Dark mode'" :aria-label="ui.isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        class="group relative h-9 w-9 overflow-hidden rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-600">
        <SunIcon class="absolute inset-0 m-auto h-4.5 w-4.5 transition-all duration-500" :class="ui.isDark ? 'rotate-0 scale-100 opacity-100 text-amber-400' : 'rotate-90 scale-0 opacity-0'" />
        <MoonIcon class="absolute inset-0 m-auto h-4.5 w-4.5 transition-all duration-500 group-hover:-rotate-12" :class="ui.isDark ? '-rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'" />
      </button>

      <!-- Notification Bell with Dropdown -->
      <div class="relative" ref="notifMenuRef">
        <button 
          class="text-slate-500 hover:text-[#0568a0] p-2 rounded-xl hover:bg-slate-100 transition-colors relative cursor-pointer focus:outline-none"
          title="Notifications"
          @click="toggleNotifications"
          :aria-label="`Notifications${summary.upcoming.length ? `, ${summary.upcoming.length} items` : ''}`"
        >
          <BellIcon class="h-4.5 w-4.5" :class="{ 'animate-[pop_0.4s_ease]': summary.overdueCount }" />
          <span v-if="summary.upcoming.length" class="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ring-2 ring-white"
            :class="summary.overdueCount ? 'bg-rose-500' : 'bg-brand-600'">{{ summary.upcoming.length }}</span>
        </button>

        <Transition
          enter-active-class="transition duration-150 ease-out"
          enter-from-class="transform scale-95 opacity-0 -translate-y-2"
          enter-to-class="transform scale-100 opacity-100 translate-y-0"
          leave-active-class="transition duration-100 ease-in"
          leave-from-class="transform scale-100 opacity-100 translate-y-0"
          leave-to-class="transform scale-95 opacity-0 -translate-y-2"
        >
          <div 
            v-if="showNotifications"
            class="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl border border-slate-200 p-3 shadow-xl z-50 text-slate-800"
          >
            <div class="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
              <span class="text-xs font-bold text-slate-900">{{ langStore.isKhmer ? 'ការងារត្រូវធ្វើ' : 'Due soon' }}</span>
              <span v-if="summary.overdueCount" class="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">{{ summary.overdueCount }} overdue</span>
            </div>
            <div v-if="summary.isLoading && !summary.data" class="space-y-2 p-1"><div v-for="i in 3" :key="i" class="skeleton h-11"></div></div>
            <p v-else-if="!summary.upcoming.length" class="p-3 text-sm text-slate-500">🎉 {{ langStore.isKhmer ? 'គ្មានការងារត្រូវធ្វើ' : 'You are all caught up.' }}</p>
            <ul v-else class="max-h-80 space-y-1 overflow-y-auto">
              <li v-for="item in summary.upcoming" :key="item.type + item.id">
                <router-link :to="item.type === 'quiz' ? `/student/quiz/${item.id}` : `/student/homework/${item.id}`" @click="showNotifications = false"
                  class="group flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-slate-50">
                  <span class="mt-0.5 h-2 w-2 shrink-0 rounded-full" :class="item.overdue ? 'bg-rose-500' : 'bg-brand-600'"></span>
                  <span class="min-w-0">
                    <span class="block truncate text-sm font-semibold text-slate-800 group-hover:text-brand-600">{{ item.title }}</span>
                    <span class="block text-xs" :class="item.overdue ? 'text-rose-600' : 'text-slate-500'">
                      {{ item.type === 'quiz' ? 'Quiz' : 'Homework' }} · {{ item.overdue ? 'Overdue' : item.due_at ? `Due ${new Date(item.due_at).toLocaleDateString()}` : 'No due date' }}
                    </span>
                  </span>
                </router-link>
              </li>
            </ul>
          </div>
        </Transition>
      </div>

      <!-- User Profile Dropdown Menu Trigger -->
      <div class="relative pl-2 border-l border-slate-200" ref="userMenuRef">
        <button 
          @click="showUserMenu = !showUserMenu" 
          type="button"
          class="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-100 transition-all cursor-pointer group focus:outline-none select-none"
          :class="showUserMenu ? 'bg-slate-100 ring-1 ring-slate-200' : ''"
          aria-haspopup="true"
          :aria-expanded="showUserMenu"
        >
          <div class="relative">
            <div class="h-8 w-8 rounded-full bg-[#0568a0] text-white flex items-center justify-center font-bold text-xs overflow-hidden shadow-xs">
              <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" alt="Avatar" class="h-full w-full object-cover">
              <span v-else>{{ userInitial }}</span>
            </div>
            <span class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"></span>
          </div>
          
          <div class="hidden sm:block text-left">
            <p class="text-xs font-bold text-slate-800 group-hover:text-[#0568a0] transition-colors truncate max-w-[130px]">
              {{ authStore.user?.name || 'Student' }}
            </p>
            <p class="text-[10px] text-slate-500 font-sans leading-none">Online</p>
          </div>

          <ChevronDownIcon 
            class="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 transition-transform duration-200 ml-0.5" 
            :class="showUserMenu ? 'rotate-180 text-[#0568a0]' : ''" 
          />
        </button>

        <!-- Dropdown Menu Box -->
        <Transition
          enter-active-class="transition duration-150 ease-out"
          enter-from-class="transform scale-95 opacity-0 -translate-y-2"
          enter-to-class="transform scale-100 opacity-100 translate-y-0"
          leave-active-class="transition duration-100 ease-in"
          leave-from-class="transform scale-100 opacity-100 translate-y-0"
          leave-to-class="transform scale-95 opacity-0 -translate-y-2"
        >
          <div 
            v-if="showUserMenu" 
            class="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-slate-200 p-2 shadow-xl z-50 animate-fade-in text-slate-800"
          >
            <!-- User Info Header -->
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 mb-2">
              <div class="flex items-center gap-3">
                <div class="h-10 w-10 rounded-full bg-[#0568a0] text-white flex items-center justify-center font-bold text-sm overflow-hidden shadow-xs flex-shrink-0">
                  <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" alt="Avatar" class="h-full w-full object-cover">
                  <span v-else>{{ userInitial }}</span>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-bold text-slate-900 truncate font-sans">
                    {{ authStore.user?.name || 'Student' }}
                  </p>
                  <p class="text-xs text-slate-500 truncate font-mono">
                    {{ authStore.user?.email || 'student@example.com' }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Navigation Links -->
            <div class="space-y-0.5 text-xs font-medium">
              <router-link 
                to="/student/dashboard" 
                @click="showUserMenu = false"
                class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-600 hover:text-[#0568a0] hover:bg-slate-50 transition-colors group"
              >
                <LayoutDashboardIcon class="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span>{{ langStore.t('dashboard') }}</span>
              </router-link>

              <router-link 
                to="/student/courses" 
                @click="showUserMenu = false"
                class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-600 hover:text-[#0568a0] hover:bg-slate-50 transition-colors group"
              >
                <BookOpenIcon class="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span>{{ langStore.t('myCourses') }}</span>
              </router-link>

              <router-link 
                to="/student/progress" 
                @click="showUserMenu = false"
                class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-600 hover:text-[#0568a0] hover:bg-slate-50 transition-colors group"
              >
                <TrendingUpIcon class="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span>{{ langStore.t('progress') }}</span>
              </router-link>

              <router-link 
                to="/student/certificates" 
                @click="showUserMenu = false"
                class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-600 hover:text-[#0568a0] hover:bg-slate-50 transition-colors group"
              >
                <AwardIcon class="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span>{{ langStore.t('certificates') }}</span>
              </router-link>

              <router-link 
                to="/student/profile" 
                @click="showUserMenu = false"
                class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-600 hover:text-[#0568a0] hover:bg-slate-50 transition-colors group"
              >
                <UserIcon class="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span>{{ langStore.t('accountSecurity') }}</span>
              </router-link>
            </div>

            <!-- Divider & Logout -->
            <div class="pt-2 mt-2 border-t border-white/[0.08]">
              <button 
                type="button" 
                @click="handleLogout"
                class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors text-xs font-medium cursor-pointer text-left group"
              >
                <LogOutIcon class="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                <span>{{ langStore.t('signOut') }}</span>
              </button>
            </div>
          </div>
        </Transition>
      </div>

    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useLangStore } from '@/stores/lang'
import { useSummaryStore } from '@/stores/summary'
import { useUiStore } from '@/stores/ui'
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue'
import { 
  MenuIcon, 
  SearchIcon, 
  BellIcon, 
  MessageSquareIcon,
  ChevronDownIcon,
  LayoutDashboardIcon,
  BookOpenIcon,
  TrendingUpIcon,
  AwardIcon,
  UserIcon,
  LogOutIcon,
  SunIcon,
  MoonIcon
} from 'lucide-vue-next'

defineEmits(['toggle-mobile'])

const router = useRouter()
const authStore = useAuthStore()
const langStore = useLangStore()
const searchQuery = ref('')
const showNotifications = ref(false)
const summary = useSummaryStore()
const ui = useUiStore()
const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  if (showNotifications.value) summary.load()
}
const showUserMenu = ref(false)

const userMenuRef = ref(null)
const notifMenuRef = ref(null)

const userInitial = computed(() => {
  const name = authStore.user?.name || 'T'
  return name.charAt(0).toUpperCase()
})

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({ path: '/courses', query: { q: searchQuery.value.trim() } })
  }
}

const handleLogout = async () => {
  showUserMenu.value = false
  await authStore.logout()
  router.push('/login')
}

const handleClickOutside = (e) => {
  if (userMenuRef.value && !userMenuRef.value.contains(e.target)) {
    showUserMenu.value = false
  }
  if (notifMenuRef.value && !notifMenuRef.value.contains(e.target)) {
    showNotifications.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  summary.load()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
