<template>
  <header class="relative z-30 flex-shrink-0 border-b border-slate-200 bg-white">
    <div class="flex h-16 w-full items-center gap-1 px-3 sm:gap-3 sm:px-6 xl:px-10">
      <!-- Mobile menu toggle -->
      <button @click="$emit('toggle-mobile')" class="rounded-xl p-2 text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand-600 xl:hidden" :aria-label="tr('Open navigation', 'បើកម៉ឺនុយ')">
        <MenuIcon class="h-5 w-5" />
      </button>

      <!-- Logo -->
      <router-link to="/student/dashboard" class="flex shrink-0 items-center sm:pr-2 lg:pr-4" :aria-label="tr('Dashboard', 'ផ្ទាំងគ្រប់គ្រង')">
        <img src="/images/SPI-logo-landscape.png" alt="St. Paul Institute" class="h-7 w-auto sm:h-11" />
      </router-link>

      <!-- Main nav (same row) -->
      <nav class="hidden h-full min-w-0 flex-1 items-stretch gap-1 xl:flex" :aria-label="tr('Student navigation', 'ម៉ឺនុយនិស្សិត')">
        <router-link v-for="item in primaryItems" :key="item.href" :to="item.href"
          class="group relative inline-flex shrink-0 items-center px-3 text-base font-bold transition-colors"
          :class="isActive(item.href) ? 'text-brand-700' : 'text-slate-600 hover:text-slate-900'">
          {{ item.name }}
          <span class="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full transition-colors" :class="isActive(item.href) ? 'bg-brand-600' : 'bg-transparent group-hover:bg-slate-200'"></span>
        </router-link>

        <div class="relative flex" ref="moreRef">
          <button type="button" @click="moreOpen = !moreOpen" :aria-expanded="moreOpen"
            class="group relative inline-flex items-center gap-1 px-3 text-base font-bold transition-colors"
            :class="moreActive ? 'text-brand-700' : 'text-slate-600 hover:text-slate-900'">
            {{ km ? 'ផ្សេងៗ' : 'More' }}
            <ChevronDownIcon class="h-4 w-4 transition-transform" :class="moreOpen ? 'rotate-180' : ''" />
            <span class="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full transition-colors" :class="moreActive ? 'bg-brand-600' : 'bg-transparent group-hover:bg-slate-200'"></span>
          </button>
          <Transition enter-active-class="transition duration-150 ease-out" enter-from-class="opacity-0 -translate-y-1" leave-active-class="transition duration-100 ease-in" leave-to-class="opacity-0 -translate-y-1">
            <div v-if="moreOpen" class="absolute left-0 top-full z-50 mt-1 w-56 rounded-lg border border-slate-200 bg-white py-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]">
              <router-link v-for="item in moreItems" :key="item.href" :to="item.href" @click="moreOpen = false"
                class="block px-4 py-2.5 text-base transition-colors hover:bg-slate-50"
                :class="isActive(item.href) ? 'font-semibold text-brand-700' : 'text-slate-700'">
                {{ item.name }}
              </router-link>
            </div>
          </Transition>
        </div>
      </nav>
      <div class="flex-1 xl:hidden"></div>

      <!-- Right icons -->
      <div class="flex shrink-0 items-center gap-0.5 sm:gap-1">
        <div class="relative" ref="searchRef">
          <button type="button" @click="openSearch" :aria-expanded="showSearch" :aria-label="km ? 'ស្វែងរក' : 'Search'" :title="km ? 'ស្វែងរក' : 'Search'"
            class="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-brand-600" :class="showSearch ? 'bg-slate-100 text-brand-600' : ''">
            <SearchIcon class="h-5 w-5" />
          </button>
          <Transition enter-active-class="transition duration-150 ease-out" enter-from-class="opacity-0 -translate-y-1" leave-active-class="transition duration-100 ease-in" leave-to-class="opacity-0 -translate-y-1">
            <form v-if="showSearch" role="search" @submit.prevent="handleSearch"
              class="absolute right-0 top-full z-50 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] rounded-lg border border-slate-200 bg-white p-2 shadow-[0_8px_24px_rgba(15,23,42,0.16)]">
              <div class="relative">
                <SearchIcon class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input ref="searchInput" v-model="searchQuery" type="search" :placeholder="km ? 'ស្វែងរកវគ្គសិក្សា...' : 'Search courses'" :aria-label="tr('Search courses', 'ស្វែងរកវគ្គសិក្សា')" @keydown.esc="showSearch = false"
                  class="h-10 w-full rounded-md border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-500 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/15" />
              </div>
            </form>
          </Transition>
        </div>

        <LanguageSwitcher compact />

        <button @click="ui.toggleTheme()" :aria-label="ui.isDark ? tr('Switch to light mode', 'ប្តូរទៅផ្ទៃភ្លឺ') : tr('Switch to dark mode', 'ប្តូរទៅផ្ទៃងងឹត')" :title="ui.isDark ? tr('Light mode', 'ផ្ទៃភ្លឺ') : tr('Dark mode', 'ផ្ទៃងងឹត')"
          class="group relative h-10 w-10 overflow-hidden rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-brand-600">
          <SunIcon class="absolute inset-0 m-auto h-5 w-5 transition-all duration-500" :class="ui.isDark ? 'scale-100 opacity-100 text-amber-400' : 'rotate-90 scale-0 opacity-0'" />
          <MoonIcon class="absolute inset-0 m-auto h-5 w-5 transition-all duration-500" :class="ui.isDark ? '-rotate-90 scale-0 opacity-0' : 'scale-100 opacity-100'" />
        </button>

        <!-- Notifications -->
        <div class="relative" ref="notifMenuRef">
          <button @click="toggleNotifications" :title="km ? 'ការជូនដំណឹង' : 'Notifications'"
            :aria-label="`${tr('Notifications', 'ការជូនដំណឹង')}${badgeCount ? `, ${badgeCount} ${tr('new', 'ថ្មី')}` : ''}`" :aria-expanded="showNotifications"
            class="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-brand-600">
            <BellIcon class="h-5 w-5" />
            <span v-if="badgeCount" class="absolute right-1 top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ring-2 ring-white"
              :class="notifications.unread || summary.overdueCount ? 'bg-rose-500' : 'bg-brand-600'">{{ badgeCount > 9 ? '9+' : badgeCount }}</span>
          </button>

          <Transition enter-active-class="transition duration-150 ease-out" enter-from-class="opacity-0 -translate-y-1" leave-active-class="transition duration-100 ease-in" leave-to-class="opacity-0 -translate-y-1">
            <div v-if="showNotifications" class="absolute right-0 top-full z-50 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] rounded-lg border border-slate-200 bg-white text-slate-800 shadow-[0_8px_24px_rgba(15,23,42,0.16)]">
              <div class="flex border-b border-slate-200 text-sm font-semibold" role="tablist">
                <button v-for="t in ['news', 'due']" :key="t" role="tab" :aria-selected="bellTab === t" @click="bellTab = t"
                  class="flex-1 px-4 py-3 transition-colors" :class="bellTab === t ? 'border-b-2 border-brand-600 text-slate-900' : 'text-slate-500 hover:text-slate-800'">
                  {{ t === 'news' ? (km ? 'ការជូនដំណឹង' : 'Notifications') : (km ? 'ការងារត្រូវធ្វើ' : 'Due soon') }}
                  <span v-if="t === 'news' && notifications.unread" class="ml-1 rounded-full bg-rose-500 px-1.5 text-[10px] text-white">{{ notifications.unread }}</span>
                  <span v-if="t === 'due' && summary.upcoming.length" class="ml-1 rounded-full bg-slate-200 px-1.5 text-[10px] text-slate-700">{{ summary.upcoming.length }}</span>
                </button>
              </div>

              <template v-if="bellTab === 'news'">
                <div v-if="notifications.isLoading && !notifications.items.length" class="space-y-2 p-3"><div v-for="i in 3" :key="i" class="skeleton h-11"></div></div>
                <p v-else-if="!notifications.items.length" class="p-4 text-sm text-slate-500">{{ km ? 'មិនទាន់មានការជូនដំណឹងទេ' : 'No notifications yet.' }}</p>
                <ul v-else class="max-h-80 overflow-y-auto py-1">
                  <li v-for="n in notifications.items" :key="n.id">
                    <button type="button" @click="openNotification(n)" class="group flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors hover:bg-slate-50" :class="n.read ? '' : 'bg-brand-50/60'">
                      <span class="mt-1.5 h-2 w-2 shrink-0 rounded-full" :class="n.read ? 'bg-slate-200' : 'bg-brand-600'"></span>
                      <span class="min-w-0">
                        <span class="block truncate text-sm font-semibold text-slate-800 group-hover:text-brand-600">{{ n.title }}</span>
                        <span class="line-clamp-2 block text-xs text-slate-500">{{ n.body }}</span>
                      </span>
                    </button>
                  </li>
                </ul>
                <div class="flex justify-between border-t border-slate-200 px-4 py-2.5 text-xs font-semibold">
                  <button v-if="notifications.unread" @click="notifications.markAll()" class="text-slate-500 hover:text-brand-600">{{ km ? 'អានទាំងអស់' : 'Mark all read' }}</button><span v-else></span>
                  <router-link to="/student/notifications" @click="showNotifications = false" class="text-brand-600">{{ km ? 'មើលទាំងអស់ →' : 'See all →' }}</router-link>
                </div>
              </template>

              <template v-else>
                <div v-if="summary.isLoading && !summary.data" class="space-y-2 p-3"><div v-for="i in 3" :key="i" class="skeleton h-11"></div></div>
                <p v-else-if="!summary.upcoming.length" class="p-4 text-sm text-slate-500">🎉 {{ km ? 'គ្មានការងារត្រូវធ្វើ' : 'You are all caught up.' }}</p>
                <ul v-else class="max-h-80 overflow-y-auto py-1">
                  <li v-for="item in summary.upcoming" :key="item.type + item.id">
                    <router-link :to="item.type === 'quiz' ? `/student/quiz/${item.id}` : `/student/homework/${item.id}`" @click="showNotifications = false"
                      class="group flex items-start gap-3 px-4 py-2.5 transition-colors hover:bg-slate-50">
                      <span class="mt-1.5 h-2 w-2 shrink-0 rounded-full" :class="item.overdue ? 'bg-rose-500' : 'bg-brand-600'"></span>
                      <span class="min-w-0">
                        <span class="block truncate text-sm font-semibold text-slate-800 group-hover:text-brand-600">{{ item.title }}</span>
                        <span class="block text-xs" :class="item.overdue ? 'text-rose-600' : 'text-slate-500'">
                          {{ item.type === 'quiz' ? tr('Quiz', 'តេស្ត') : tr('Homework', 'កិច្ចការ') }} · {{ item.overdue ? tr('Overdue', 'ហួសកំណត់') : item.due_at ? `${tr('Due', 'កំណត់')} ${dateOnly(item.due_at)}` : tr('No due date', 'គ្មានកាលកំណត់') }}
                        </span>
                      </span>
                    </router-link>
                  </li>
                </ul>
                <div class="border-t border-slate-200 px-4 py-2.5 text-right text-xs font-semibold">
                  <router-link to="/student/calendar" @click="showNotifications = false" class="text-brand-600">{{ km ? 'បើកប្រតិទិន →' : 'Open calendar →' }}</router-link>
                </div>
              </template>
            </div>
          </Transition>
        </div>

        <span class="mx-2 hidden h-6 w-px bg-slate-200 sm:block" aria-hidden="true"></span>

        <!-- Avatar menu -->
        <div class="relative" ref="userMenuRef">
          <button @click="showUserMenu = !showUserMenu" type="button" aria-haspopup="true" :aria-expanded="showUserMenu" :aria-label="tr('Account menu', 'ម៉ឺនុយគណនី')"
            class="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-brand-900 text-sm font-bold text-white ring-offset-2 transition hover:ring-2 hover:ring-brand-500"
            :class="showUserMenu ? 'ring-2 ring-brand-500' : ''">
            <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" alt="" class="h-full w-full object-cover">
            <span v-else>{{ userInitial }}</span>
          </button>

          <Transition enter-active-class="transition duration-150 ease-out" enter-from-class="opacity-0 -translate-y-1" leave-active-class="transition duration-100 ease-in" leave-to-class="opacity-0 -translate-y-1">
            <div v-if="showUserMenu" class="absolute right-0 top-full z-50 mt-2 w-72 rounded-lg border border-slate-200 bg-white text-slate-800 shadow-[0_8px_24px_rgba(15,23,42,0.16)]">
              <router-link to="/student/profile" @click="showUserMenu = false" class="group flex items-center gap-3 border-b border-slate-200 p-4">
                <span class="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-900 text-lg font-bold text-white">
                  <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" alt="" class="h-full w-full object-cover">
                  <span v-else>{{ userInitial }}</span>
                </span>
                <span class="min-w-0">
                  <span class="block truncate font-bold text-slate-900 group-hover:text-brand-600">{{ authStore.user?.name || tr('Student', 'និស្សិត') }}</span>
                  <span class="block truncate text-xs text-slate-500">{{ authStore.user?.email }}</span>
                </span>
              </router-link>

              <div class="py-2 text-sm">
                <router-link v-for="item in items" :key="item.href" :to="item.href" @click="showUserMenu = false"
                  class="flex items-center gap-3 px-4 py-2 text-slate-700 transition-colors hover:bg-slate-50 hover:text-brand-600"
                  :class="{ 'xl:hidden': item.primary }">
                  <component :is="item.icon" class="h-4 w-4 text-slate-400" /> {{ item.name }}
                </router-link>
              </div>

              <div class="border-t border-slate-200 py-2">
                <button type="button" @click="askLogout" class="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-600">
                  <LogOutIcon class="h-4 w-4" /> {{ langStore.t('signOut') }}
                </button>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </div>
    <LogoutConfirm :open="confirmLogout" :busy="loggingOut" @confirm="handleLogout" @cancel="confirmLogout = false" />
  </header>
</template>

<script setup>
import { tr, dateOnly } from '@/utils/tr'
import { ref, computed, nextTick, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useLangStore } from '@/stores/lang'
import { useSummaryStore } from '@/stores/summary'
import { useUiStore } from '@/stores/ui'
import { useNotificationStore } from '@/stores/notifications'
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue'
import LogoutConfirm from '@/components/common/LogoutConfirm.vue'
import { useStudentNav } from './studentNav'
import { MenuIcon, SearchIcon, ChevronDownIcon, BellIcon, LogOutIcon, SunIcon, MoonIcon } from 'lucide-vue-next'

defineEmits(['toggle-mobile'])

const router = useRouter()
const authStore = useAuthStore()
const langStore = useLangStore()
const summary = useSummaryStore()
const ui = useUiStore()
const notifications = useNotificationStore()
const bellTab = ref('news')
const badgeCount = computed(() => notifications.unread + summary.overdueCount)
const { items, km, isActive } = useStudentNav()
// Main links sit in the header; the rest go under "More". Notifications and
// Settings are left out because the bell and the avatar menu already open them.
const primaryItems = computed(() => items.value.filter(i => i.primary))
const moreItems = computed(() => items.value.filter(i => !i.primary && !['/student/notifications', '/student/profile'].includes(i.href)))
const moreActive = computed(() => moreItems.value.some(i => isActive(i.href)))
const moreOpen = ref(false)
const moreRef = ref(null)
const showSearch = ref(false)
const searchRef = ref(null)
const searchInput = ref(null)
const openSearch = async () => {
  showSearch.value = !showSearch.value
  if (showSearch.value) { await nextTick(); searchInput.value?.focus() }
}
const route = useRoute()
watch(() => route.fullPath, () => { moreOpen.value = false; showSearch.value = false })

const searchQuery = ref('')
const showNotifications = ref(false)
const showUserMenu = ref(false)
const userMenuRef = ref(null)
const notifMenuRef = ref(null)

const userInitial = computed(() => (authStore.user?.name || 'S').charAt(0).toUpperCase())

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  if (showNotifications.value) { summary.load(); notifications.load({ force: true }) }
}

const openNotification = async n => {
  showNotifications.value = false
  await notifications.markRead(n)
  if (n.link && n.link.startsWith('/')) router.push(n.link)
}

const handleSearch = () => {
  const q = searchQuery.value.trim()
  if (q) { showSearch.value = false; router.push({ path: '/courses', query: { q } }) }
}

const confirmLogout = ref(false)
const loggingOut = ref(false)
const askLogout = () => { showUserMenu.value = false; confirmLogout.value = true }
const handleLogout = async () => {
  loggingOut.value = true
  try {
    notifications.reset()
    await authStore.logout()
    router.push('/login')
  } finally {
    loggingOut.value = false
    confirmLogout.value = false
  }
}

const handleClickOutside = e => {
  if (userMenuRef.value && !userMenuRef.value.contains(e.target)) showUserMenu.value = false
  if (notifMenuRef.value && !notifMenuRef.value.contains(e.target)) showNotifications.value = false
  if (moreRef.value && !moreRef.value.contains(e.target)) moreOpen.value = false
  if (searchRef.value && !searchRef.value.contains(e.target)) showSearch.value = false
}

onMounted(() => { document.addEventListener('click', handleClickOutside); summary.load(); notifications.startPolling() })
onUnmounted(() => { document.removeEventListener('click', handleClickOutside); notifications.stopPolling() })
</script>
