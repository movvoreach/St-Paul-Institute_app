<template>
  <!-- One shared look for every auth page (login, register, forgot / reset password). -->
  <div class="min-h-screen flex flex-col bg-[#f5f7fa] font-sans text-slate-800">
    <header class="w-full max-w-6xl mx-auto flex items-center justify-between gap-4 px-5 sm:px-8 py-6">
      <router-link to="/" aria-label="St. Paul Institute home">
        <img src="/images/SPI-logo-landscape.png" alt="St. Paul Institute" class="h-10 sm:h-12 w-auto max-w-[180px] object-contain" />
      </router-link>
      <router-link to="/" class="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#0568a0] transition-colors rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0568a0]">
        <ArrowLeftIcon class="w-4 h-4" />
        <span>ទំព័រដើម <span class="hidden sm:inline">/ Back to home</span></span>
      </router-link>
    </header>

    <main class="flex-1 flex items-center justify-center px-5 sm:px-8 py-6 sm:py-10">
      <div class="w-full max-w-[960px] grid lg:grid-cols-2 overflow-hidden rounded-3xl bg-white border border-slate-200/80 shadow-[0_12px_48px_-20px_rgba(15,23,42,0.18)]">
        <aside class="hidden lg:flex relative flex-col justify-end bg-[#073d5a] min-h-[580px] p-10 overflow-hidden">
          <img src="/images/SPI-Campus-no-logo-Crop.png" alt="" class="absolute inset-0 w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-[#032b42] via-[#032b42]/45 to-[#032b42]/10"></div>
          <div class="relative text-white">
            <div class="inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase text-sky-100 mb-5">
              <GraduationCapIcon class="w-5 h-5" />
              វិទ្យាស្ថាន សន្តប៉ូល · St. Paul Institute
            </div>
            <h1 class="text-4xl font-semibold leading-tight tracking-tight">{{ copy.title }}</h1>
            <p class="mt-4 text-sm leading-7 text-slate-200 max-w-xs">{{ copy.text }}</p>
            <div class="mt-8 pt-6 border-t border-white/20 flex items-center gap-3 text-sm text-sky-100">
              <BookOpenIcon class="w-5 h-5 shrink-0" />
              <span>រៀន · អនុវត្ត · រីកចម្រើន — Learn. Practice. Grow.</span>
            </div>
          </div>
        </aside>
        <section :aria-label="copy.label" class="px-6 py-9 sm:p-10 lg:px-11 lg:py-12 flex items-center">
          <router-view />
        </section>
      </div>
    </main>
    <footer class="px-5 py-6 text-center text-xs text-slate-400">&copy; {{ new Date().getFullYear() }} St. Paul Institute LMS</footer>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeftIcon, GraduationCapIcon, BookOpenIcon } from 'lucide-vue-next'

const route = useRoute()

const COPY = {
  Login: { label: 'Sign in', title: 'Welcome back.', text: 'Pick up where you left off — your courses, lessons, quizzes and certificates are waiting.' },
  Register: { label: 'Create an account', title: 'Your next chapter starts here.', text: 'Learn at your own pace, build new skills, and keep your coursework in one place.' },
  ForgotPassword: { label: 'Reset your password', title: 'Locked out?', text: 'It happens. We will send a reset link to your email so you can get back to learning.' },
  ResetPassword: { label: 'Choose a new password', title: 'Almost there.', text: 'Choose a new password and you will be back in your courses in a moment.' }
}

const copy = computed(() => COPY[route.name] || COPY.Login)
</script>
