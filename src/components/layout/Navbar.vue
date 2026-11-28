<template>
  <nav class="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm transition-all duration-200">
    <div class="w-full px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between h-16 items-center">
        <!-- Logo (FAR LEFT - Official SPI Logo Image) -->
        <div class="flex-shrink-0 flex items-center cursor-pointer group mr-6 lg:mr-12" @click="router.push('/')">
          <img 
            src="/images/SPI-logo-landscape.png" 
            alt="St. Paul Institute" 
            class="h-9 sm:h-10 w-auto object-contain transition-transform group-hover:scale-105"
          />
        </div>
        
        <!-- Nav Links & Actions (FAR RIGHT - Flush Right Alignment) -->
        <div class="hidden md:flex items-center justify-end flex-1 gap-2.5 lg:gap-4 xl:gap-5 font-sans ml-auto">
          <!-- HOME -->
          <a 
            @click.prevent="navigateToSection('#hero_section')" 
            href="#hero_section"
            class="text-[11px] lg:text-xs font-bold tracking-[0.1em] lg:tracking-[0.14em] uppercase py-5 text-slate-500 hover:text-[#0568a0] transition-colors cursor-pointer whitespace-nowrap"
          >
            HOME
          </a>

          <!-- ABOUT -->
          <a 
            @click.prevent="navigateToSection('#aboutUs')" 
            href="#aboutUs"
            class="text-[11px] lg:text-xs font-bold tracking-[0.1em] lg:tracking-[0.14em] uppercase py-5 text-slate-500 hover:text-[#0568a0] transition-colors cursor-pointer whitespace-nowrap"
          >
            ABOUT
          </a>

          <!-- OUR EXPERTISE -->
          <a 
            @click.prevent="navigateToSection('#service')" 
            href="#service"
            class="text-[11px] lg:text-xs font-bold tracking-[0.1em] lg:tracking-[0.14em] uppercase py-5 text-slate-500 hover:text-[#0568a0] transition-colors cursor-pointer whitespace-nowrap"
          >
            OUR EXPERTISE
          </a>

          <!-- CLIENTS & PARTNERS -->
          <a 
            @click.prevent="navigateToSection('#clients')" 
            href="#clients"
            class="text-[11px] lg:text-xs font-bold tracking-[0.1em] lg:tracking-[0.14em] uppercase py-5 text-slate-500 hover:text-[#0568a0] transition-colors cursor-pointer whitespace-nowrap"
          >
            CLIENTS &amp; PARTNERS
          </a>

          <!-- WORK WITH US -->
          <a 
            @click.prevent="navigateToSection('#contact')" 
            href="#contact"
            class="text-[11px] lg:text-xs font-bold tracking-[0.1em] lg:tracking-[0.14em] uppercase py-5 text-slate-500 hover:text-[#0568a0] transition-colors cursor-pointer whitespace-nowrap"
          >
            WORK WITH US
          </a>

          <!-- ALL COURSES -->
          <router-link 
            to="/courses" 
            v-slot="{ isActive }"
            custom
          >
            <a 
              @click="router.push('/courses')"
              :class="[
                'relative text-[11px] lg:text-xs font-bold tracking-[0.1em] lg:tracking-[0.14em] uppercase py-5 transition-colors cursor-pointer whitespace-nowrap',
                isActive ? 'text-[#0568a0] font-extrabold' : 'text-slate-500 hover:text-[#0568a0]'
              ]"
            >
              <span v-if="isActive" class="absolute -top-[1px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-slate-700"></span>
              ALL COURSES
            </a>
          </router-link>

          <!-- Action Buttons & Language Switcher Grouped on Far Right -->
          <div class="flex items-center gap-2 pl-2 border-l border-slate-200">
            <LanguageSwitcher />

            <template v-if="authStore.isAuthenticated">
              <!-- User Profile Dropdown Menu -->
              <div class="relative" ref="userMenuRef">
                <button 
                  type="button" 
                  @click="showUserMenu = !showUserMenu"
                  class="flex items-center gap-2 p-1.5 pl-3 rounded-xl bg-slate-100/90 border border-slate-200/80 hover:bg-slate-200/70 transition-all cursor-pointer shadow-2xs"
                >
                  <span class="text-xs font-semibold text-slate-700 max-w-[160px] lg:max-w-[220px] truncate">
                    {{ authStore.user?.name || 'Student' }}
                  </span>
                  <div class="h-6 w-6 rounded-md bg-[#0568a0] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {{ userInitial }}
                  </div>
                  <ChevronDownIcon class="w-3 h-3 text-slate-500 transition-transform duration-200" :class="{ 'rotate-180': showUserMenu }" />
                </button>

                <!-- Dropdown Panel -->
                <Transition
                  enter-active-class="transition duration-150 ease-out"
                  enter-from-class="transform scale-95 opacity-0 -translate-y-2"
                  enter-to-class="transform scale-100 opacity-100 translate-y-0"
                  leave-active-class="transition duration-100 ease-in"
                  leave-from-class="transform scale-100 opacity-100 translate-y-0"
                  leave-to-class="transform scale-95 opacity-0 -translate-y-2"
                >
                  <div 
                    v-show="showUserMenu"
                    class="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-50"
                  >
                    <!-- User Header -->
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

                    <!-- Navigation items inside Profile Dropdown -->
                    <div class="space-y-0.5 text-xs font-medium">
                      <router-link 
                        to="/student/profile" 
                        @click="showUserMenu = false"
                        class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors group"
                      >
                        <UserIcon class="w-4 h-4 text-blue-600" />
                        <div class="flex flex-col text-left">
                          <span class="font-semibold text-slate-900">
                            {{ langStore.isKhmer ? 'ប្រវត្តិរូប' : 'View Profile' }}
                          </span>
                          <span class="text-[10px] text-slate-500">
                            {{ langStore.isKhmer ? 'ការកំណត់គណនី' : 'Account Settings' }}
                          </span>
                        </div>
                      </router-link>

                      <router-link 
                        to="/student/dashboard" 
                        @click="showUserMenu = false"
                        class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors group"
                      >
                        <LayoutDashboardIcon class="w-4 h-4 text-blue-600" />
                        <span>{{ langStore.t('dashboard') }}</span>
                      </router-link>

                      <router-link 
                        to="/student/courses" 
                        @click="showUserMenu = false"
                        class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors group"
                      >
                        <BookOpenIcon class="w-4 h-4 text-blue-600" />
                        <span>{{ langStore.t('myCourses') }}</span>
                      </router-link>

                      <!-- BACKEND ADMIN Link inside Dropdown -->
                      <a 
                        href="http://127.0.0.1:8000/courses" 
                        target="_blank"
                        @click="showUserMenu = false"
                        class="flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors group"
                      >
                        <div class="flex items-center gap-3">
                          <ShieldCheckIcon class="w-4 h-4 text-emerald-600" />
                          <span class="font-semibold text-slate-900 group-hover:text-emerald-700">
                            {{ langStore.isKhmer ? 'គ្រប់គ្រងប្រព័ន្ធ (Backend)' : 'Backend Admin' }}
                          </span>
                        </div>
                        <ExternalLinkIcon class="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600" />
                      </a>
                    </div>

                    <!-- Sign Out -->
                    <div class="pt-2 mt-2 border-t border-slate-100">
                      <button 
                        type="button" 
                        @click="handleLogout"
                        class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors text-xs font-medium cursor-pointer text-left"
                      >
                        <LogOutIcon class="w-4 h-4" />
                        <span>{{ langStore.t('signOut') }}</span>
                      </button>
                    </div>
                  </div>
                </Transition>
              </div>
            </template>

            <template v-else>
              <button 
                @click="router.push('/login')"
                class="px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-[#0568a0] transition-colors cursor-pointer"
              >
                {{ langStore.t('login') }}
              </button>
              <button 
                @click="router.push('/register')"
                class="px-4 py-2 text-xs font-extrabold tracking-wider uppercase rounded-md bg-[#2b7bcf] text-white hover:bg-[#0568a0] transition-all shadow-sm cursor-pointer"
              >
                {{ langStore.t('register') }}
              </button>
            </template>
          </div>
        </div>

        <!-- Mobile Menu Hamburger -->
        <div class="flex items-center sm:hidden gap-2">
          <LanguageSwitcher />
          <button 
            @click="mobileMenuOpen = !mobileMenuOpen" 
            class="inline-flex items-center justify-center p-2 rounded-xl text-slate-600 hover:bg-slate-100 focus:outline-none cursor-pointer"
          >
            <MenuIcon v-if="!mobileMenuOpen" class="block h-6 w-6" />
            <XIcon v-else class="block h-6 w-6" />
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile menu panel -->
    <div v-show="mobileMenuOpen" class="sm:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-5 space-y-2 shadow-lg">
      <a 
        @click.prevent="navigateToSection('#hero_section'); mobileMenuOpen = false" 
        href="#hero_section"
        class="block px-3 py-2 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-100"
      >
        HOME
      </a>
      <a 
        @click.prevent="navigateToSection('#aboutUs'); mobileMenuOpen = false" 
        href="#aboutUs"
        class="block px-3 py-2 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-100"
      >
        ABOUT
      </a>
      <a 
        @click.prevent="navigateToSection('#service'); mobileMenuOpen = false" 
        href="#service"
        class="block px-3 py-2 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-100"
      >
        OUR EXPERTISE
      </a>
      <a 
        @click.prevent="navigateToSection('#clients'); mobileMenuOpen = false" 
        href="#clients"
        class="block px-3 py-2 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-100"
      >
        CLIENTS &amp; PARTNERS
      </a>
      <a 
        @click.prevent="navigateToSection('#contact'); mobileMenuOpen = false" 
        href="#contact"
        class="block px-3 py-2 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-100"
      >
        WORK WITH US
      </a>
      <router-link 
        to="/courses" 
        @click="mobileMenuOpen = false"
        class="block px-3 py-2 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-100"
      >
        ALL COURSES
      </router-link>

      <div class="pt-4 border-t border-slate-200 flex flex-col gap-2">
        <template v-if="authStore.isAuthenticated">
          <button @click="router.push('/student/dashboard'); mobileMenuOpen = false" class="w-full py-2.5 rounded-xl bg-blue-50 text-blue-700 font-semibold text-sm">
            {{ langStore.t('dashboard') }}
          </button>
          <button @click="handleLogout(); mobileMenuOpen = false" class="w-full py-2.5 rounded-xl bg-rose-50 text-rose-600 font-semibold text-sm">
            {{ langStore.t('logout') }}
          </button>
        </template>
        <template v-else>
          <button @click="router.push('/login'); mobileMenuOpen = false" class="w-full py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm">
            {{ langStore.t('login') }}
          </button>
          <button @click="router.push('/register'); mobileMenuOpen = false" class="w-full py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm">
            {{ langStore.t('register') }}
          </button>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useLangStore } from '@/stores/lang'
import { 
  GraduationCapIcon, 
  LayoutDashboardIcon, 
  MenuIcon, 
  XIcon,
  ChevronDownIcon,
  UserIcon,
  BookOpenIcon,
  LogOutIcon,
  ShieldCheckIcon,
  ExternalLinkIcon
} from 'lucide-vue-next'
import LanguageSwitcher from '../common/LanguageSwitcher.vue'

const router = useRouter()
const authStore = useAuthStore()
const langStore = useLangStore()
const mobileMenuOpen = ref(false)
const showUserMenu = ref(false)
const userMenuRef = ref(null)

const userInitial = computed(() => {
  const name = authStore.user?.name || 'S'
  return name.charAt(0).toUpperCase()
})

const navigateToSection = (sectionId) => {
  if (router.currentRoute.value.path !== '/') {
    router.push({ path: '/', hash: sectionId })
  } else {
    const el = document.querySelector(sectionId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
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
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
