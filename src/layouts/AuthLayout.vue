<template>
  <div v-if="route.name === 'Register'" class="min-h-screen flex flex-col bg-[#f5f7fa] font-sans text-slate-800">
    <header class="w-full max-w-6xl mx-auto flex items-center justify-between gap-4 px-5 sm:px-8 py-6">
      <router-link to="/" aria-label="St. Paul Institute home">
        <img src="/images/SPI-logo-landscape.png" alt="St. Paul Institute" class="h-10 sm:h-12 w-auto max-w-[180px] object-contain" />
      </router-link>
      <router-link to="/" class="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#0568a0] transition-colors rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0568a0]">
        <ArrowLeftIcon class="w-4 h-4" />
        <span>Back to home</span>
      </router-link>
    </header>

    <main class="flex-1 flex items-center justify-center px-5 sm:px-8 py-6 sm:py-10">
      <div class="w-full max-w-[960px] grid lg:grid-cols-2 overflow-hidden rounded-3xl bg-white border border-slate-200/80 shadow-[0_12px_48px_-20px_rgba(15,23,42,0.18)]">
        <aside class="hidden lg:flex relative flex-col justify-end bg-[#073d5a] min-h-[580px] p-10 overflow-hidden">
          <img src="/images/SPI-Campus-no-logo-Crop.png" alt="St. Paul Institute campus" class="absolute inset-0 w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-[#032b42] via-[#032b42]/45 to-[#032b42]/10"></div>
          <div class="relative text-white">
            <div class="inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase text-sky-100 mb-5">
              <GraduationCapIcon class="w-5 h-5" />
              St. Paul Institute
            </div>
            <h1 class="text-4xl font-semibold leading-tight tracking-tight">Your next chapter<br />starts here.</h1>
            <p class="mt-4 text-sm leading-7 text-slate-200 max-w-xs">Learn at your own pace, build new skills, and keep your coursework in one place.</p>
            <div class="mt-8 pt-6 border-t border-white/20 flex items-center gap-3 text-sm text-sky-100">
              <BookOpenIcon class="w-5 h-5 shrink-0" />
              <span>Learn. Practice. Grow.</span>
            </div>
          </div>
        </aside>
        <section aria-label="Create an account" class="px-6 py-9 sm:p-10 lg:px-11 lg:py-12 flex items-center">
          <router-view />
        </section>
      </div>
    </main>
    <footer class="px-5 py-6 text-center text-xs text-slate-400">&copy; {{ new Date().getFullYear() }} St. Paul Institute LMS</footer>
  </div>
  <div v-else class="min-h-screen bg-[#06122e] text-slate-100 flex flex-col relative overflow-hidden font-sans selection:bg-[#0568a0] selection:text-white">
    <!-- Ambient Radial Blue Glows -->
    <div class="fixed top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-blue-600/15 blur-[140px] pointer-events-none z-0"></div>
    <div class="fixed bottom-[-10%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-[#0568a0]/20 blur-[150px] pointer-events-none z-0"></div>
    
    <!-- Subtle Campus Pattern Background Overlay -->
    <div class="fixed inset-0 bg-cover bg-center opacity-10 pointer-events-none z-0" style="background-image: url('/images/SPI-Campus-no-logo-Crop.png');"></div>

    <!-- Top Header Navigation -->
    <header class="relative z-20 w-full px-4 sm:px-8 py-5 flex items-center justify-between max-w-7xl mx-auto">
      <router-link to="/" class="flex items-center gap-3 group">
        <div class="bg-white p-2 rounded-xl shadow-lg border border-slate-200 transition-transform group-hover:scale-105">
          <img 
            src="/images/SPI-logo-landscape.png" 
            alt="St. Paul Institute" 
            class="h-8 sm:h-9 w-auto object-contain"
          />
        </div>
      </router-link>

      <router-link 
        to="/" 
        class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-all flex items-center gap-2 group backdrop-blur-md shadow-xs"
      >
        <ArrowLeftIcon class="w-3.5 h-3.5 text-sky-400 group-hover:-translate-x-1 transition-transform" />
        <span>Back to Home / ត្រឡប់ទៅទំព័រដើម</span>
      </router-link>
    </header>

    <!-- Main Auth Section -->
    <main class="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div class="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <!-- Left Hero Column (SPI Institution Showcase) -->
        <div class="hidden lg:flex lg:col-span-6 flex-col justify-center space-y-6 pr-6">
          <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-sky-300 text-xs font-semibold">
            <GraduationCapIcon class="w-4 h-4 text-sky-400" />
            <span>វិទ្យាស្ថាន សន្តប៉ូល • ST. PAUL INSTITUTE</span>
          </div>

          <h1 class="text-3xl xl:text-4xl font-extrabold text-white leading-tight font-sans">
            Empowering Next-Gen <br />
            <span class="bg-gradient-to-r from-sky-300 via-blue-300 to-indigo-300 bg-clip-text text-transparent">
              Technology Leaders
            </span>
          </h1>

          <p class="text-slate-300 text-sm sm:text-base leading-relaxed font-light">
            Welcome to the official Learning Management System of St. Paul Institute. Access accredited IT courses, digital lesson modules, online quizzes, and verified certificates.
          </p>

          <!-- Highlights Cards -->
          <div class="grid grid-cols-2 gap-4 pt-2">
            <div class="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-1">
              <div class="text-lg font-bold text-sky-300 flex items-center gap-2">
                <BookOpenIcon class="w-4 h-4 text-sky-400" />
                <span>+50 Courses</span>
              </div>
              <div class="text-xs text-slate-300 font-light">Practical Curriculum</div>
            </div>
            <div class="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-1">
              <div class="text-lg font-bold text-indigo-300 flex items-center gap-2">
                <AwardIcon class="w-4 h-4 text-indigo-400" />
                <span>1,200+</span>
              </div>
              <div class="text-xs text-slate-300 font-light">Graduates Produced</div>
            </div>
          </div>

          <!-- Bottom Campus Quote -->
          <div class="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-xs text-slate-300 flex items-center gap-3">
            <div class="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-sky-300 flex-shrink-0 font-bold">
              🇰🇭
            </div>
            <div>
              <p class="font-semibold text-white">Higher Educational Institution in Cambodia</p>
              <p class="text-[11px] text-slate-400">Tram Kak, Takeo Province</p>
            </div>
          </div>
        </div>

        <!-- Right Form Column (Auth Card) -->
        <div class="w-full lg:col-span-6 flex justify-center">
          <div class="w-full max-w-md bg-white text-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-100 relative overflow-hidden">
            <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0568a0] via-[#2b7bcf] to-[#0c1e5b]"></div>
            <router-view></router-view>
          </div>
        </div>
      </div>
    </main>

    <!-- Footer Note -->
    <footer class="relative z-10 py-6 text-center text-xs text-slate-400 font-sans border-t border-white/5">
      2026 &copy; St. Paul Institute LMS &middot; All Rights Reserved
    </footer>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { ArrowLeftIcon, GraduationCapIcon, BookOpenIcon, AwardIcon } from 'lucide-vue-next'

const route = useRoute()
</script>
