<template>
  <div class="bg-white">
    <!-- Hero: rotating campus photos, title, search -->
    <section
      id="hero_section"
      class="relative isolate overflow-hidden text-white min-h-[560px] flex items-center"
      @mouseenter="stopHeroTimer"
      @mouseleave="startHeroTimer"
    >
      <div
        v-for="(img, idx) in heroImages"
        :key="img"
        class="absolute inset-0 -z-20 bg-cover bg-center transition-opacity duration-1000 ease-in-out"
        :class="currentHeroIndex === idx ? 'opacity-100' : 'opacity-0'"
        :style="{ backgroundImage: `url('${img}')` }"
        aria-hidden="true"
      ></div>
      <div class="absolute inset-0 -z-10 bg-gradient-to-b from-slate-950/80 via-slate-950/70 to-slate-950/85" aria-hidden="true"></div>

      <div class="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <p class="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-sky-300">St. Paul Institute</p>
        <h1 class="mt-4 text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
          Online Learning Management System
        </h1>
        <p class="mt-5 text-base sm:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed">
          Study Information Technology, Agronomy, Social Work, Tourism Management and English Literature
          with lessons, quizzes and certificates in one place.
        </p>

        <form @submit.prevent="handleSearch" class="mt-9 mx-auto max-w-xl flex items-center gap-2 bg-white rounded-xl p-1.5 shadow-2xl">
          <label for="hero-search" class="sr-only">Search courses</label>
          <SearchIcon class="w-5 h-5 text-slate-400 ml-3 shrink-0" aria-hidden="true" />
          <input
            id="hero-search"
            v-model="searchQuery"
            type="text"
            placeholder="ស្វែងរកវគ្គសិក្សា ឬជំនាញ..."
            class="flex-1 min-w-0 px-2 py-2.5 bg-transparent text-slate-800 placeholder-slate-400 text-sm focus:outline-none"
          />
          <button type="submit" class="px-5 py-2.5 bg-[#0568a0] hover:bg-[#045280] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer">
            ស្វែងរក
          </button>
        </form>

        <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
          <router-link to="/courses" class="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/30 text-white text-sm font-semibold rounded-lg transition-colors">
            Explore courses
            <ArrowRightIcon class="w-4 h-4" aria-hidden="true" />
          </router-link>
          <router-link to="/register" class="px-6 py-3 text-sm font-semibold text-slate-200 hover:text-white transition-colors">
            Create a student account
          </router-link>
        </div>

        <div class="mt-12 flex justify-center gap-2" role="tablist" aria-label="Hero photos">
          <button
            v-for="(img, idx) in heroImages"
            :key="'dot-' + img"
            type="button"
            :aria-label="`Show photo ${idx + 1}`"
            :aria-selected="currentHeroIndex === idx"
            class="h-1.5 rounded-full transition-all cursor-pointer"
            :class="currentHeroIndex === idx ? 'w-8 bg-white' : 'w-3 bg-white/40 hover:bg-white/70'"
            @click="setHeroSlide(idx)"
          ></button>
        </div>
      </div>
    </section>

    <!-- About + key numbers -->
    <section id="aboutUs" class="reveal-on-scroll py-20 lg:py-24 bg-white">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div>
          <p class="section-eyebrow">About SPI</p>
          <h2 class="section-title">Education for established institutions and promising talent</h2>
          <p class="mt-5 text-slate-600 leading-relaxed">
            St. Paul Institute has taught students in Takeo Province since 2009. Our online learning system brings
            every course, lesson, quiz and certificate together, so students can study on a computer, tablet or phone.
          </p>
          <dl class="mt-10 grid grid-cols-3 gap-6 border-t border-slate-200 pt-8">
            <div v-for="stat in stats" :key="stat.label">
              <dt class="text-xs sm:text-sm text-slate-500">{{ stat.label }}</dt>
              <dd class="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0568a0]">{{ stat.value }}</dd>
            </div>
          </dl>
        </div>
        <img
          src="/images/SPI-Campus-no-logo-Crop.png"
          alt="Aerial view of the St. Paul Institute campus"
          class="w-full aspect-[4/3] object-cover rounded-2xl shadow-xl"
          loading="lazy"
        />
      </div>
    </section>

    <!-- Majors -->
    <section id="service" class="reveal-on-scroll py-20 lg:py-24 bg-slate-50 border-y border-slate-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto">
          <p class="section-eyebrow">Our majors</p>
          <h2 class="section-title">Five faculties and departments</h2>
        </div>

        <div class="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <router-link
            v-for="major in majors"
            :key="major.name"
            to="/courses"
            class="group relative h-64 lg:h-80 overflow-hidden rounded-2xl text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0568a0]"
          >
            <img :src="major.image" :alt="''" loading="lazy" class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/10"></div>
            <div class="relative h-full flex flex-col justify-end p-5">
              <component :is="major.icon" class="w-6 h-6 text-sky-300 mb-3" aria-hidden="true" />
              <h3 class="text-lg font-bold leading-snug">{{ major.name }}</h3>
              <span class="mt-2 inline-flex items-center gap-1 text-sm text-slate-200 group-hover:text-white">
                View courses <ArrowRightIcon class="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Popular courses (live from the API) -->
    <section class="reveal-on-scroll py-20 lg:py-24 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p class="section-eyebrow">Featured curriculum</p>
            <h2 class="section-title">Popular and recent courses</h2>
          </div>
          <router-link to="/courses" class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0568a0] hover:text-[#045280]">
            View all courses <ArrowRightIcon class="w-4 h-4" aria-hidden="true" />
          </router-link>
        </div>

        <div v-if="courseStore.isLoading" class="flex gap-5 overflow-hidden pt-2">
          <div v-for="i in 3" :key="i" class="card w-[300px] shrink-0 overflow-hidden"><div class="skeleton h-44 rounded-none"></div><div class="space-y-3 p-5"><div class="skeleton h-5 w-3/4"></div><div class="skeleton h-3 w-full"></div></div></div>
        </div>
        <p v-else-if="courseStore.error" role="alert" class="card p-5 text-rose-700">{{ courseStore.error }} <button @click="courseStore.fetchCourses" class="ml-2 font-semibold underline">Try again</button></p>
        <CourseGrid
          v-else
          :courses="displayCourses"
          @select="id => $router.push(`/courses/${id}`)"
        />
      </div>
    </section>

    <!-- Why SPI -->
    <section class="reveal-on-scroll py-20 lg:py-24 bg-slate-50 border-y border-slate-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto">
          <p class="section-eyebrow">Why choose SPI LMS</p>
          <h2 class="section-title">Everything you need to learn, in one place</h2>
        </div>

        <div class="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div v-for="feature in features" :key="feature.title" class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div class="w-11 h-11 rounded-xl flex items-center justify-center" :class="feature.tint">
              <component :is="feature.icon" class="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 class="mt-5 text-base font-bold text-slate-900">{{ feature.title }}</h3>
            <p class="mt-2 text-sm text-slate-600 leading-relaxed">{{ feature.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Real academic partners -->
    <section id="clients" class="reveal-on-scroll py-20 bg-white">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto">
          <p class="section-eyebrow">Institutional partners</p>
          <h2 class="section-title">International academic and technology partners</h2>
        </div>
        <ul class="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
          <li v-for="partner in partners" :key="partner.name" class="h-32 flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/60 p-6">
            <img :src="partner.logo" :alt="partner.name" loading="lazy" class="max-h-20 max-w-full w-auto object-contain" />
          </li>
        </ul>
      </div>
    </section>

    <!-- Call to action + contact -->
    <section id="contact" class="reveal-on-scroll bg-[#0568a0] text-white">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight">Ready to start learning?</h2>
          <p class="mt-4 text-sky-100 leading-relaxed max-w-lg">
            Browse our courses, or create a student account to enroll and track your progress.
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <router-link to="/courses" class="px-6 py-3 bg-white text-[#0568a0] hover:bg-sky-50 text-sm font-semibold rounded-lg transition-colors">
              Explore courses
            </router-link>
            <router-link to="/register" class="px-6 py-3 border border-white/40 hover:bg-white/10 text-sm font-semibold rounded-lg transition-colors">
              Create an account
            </router-link>
          </div>
        </div>

        <div class="lg:justify-self-end w-full max-w-sm space-y-5 bg-white/10 rounded-2xl p-6 border border-white/15">
          <div class="flex gap-4">
            <MailIcon class="w-5 h-5 text-sky-200 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p class="text-xs uppercase tracking-wider text-sky-200">Email</p>
              <a href="mailto:info@spi.edu.kh" class="font-semibold hover:underline">info@spi.edu.kh</a>
            </div>
          </div>
          <div class="flex gap-4">
            <MapPinIcon class="w-5 h-5 text-sky-200 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p class="text-xs uppercase tracking-wider text-sky-200">Campus</p>
              <p class="font-semibold">St. Paul Institute</p>
              <p class="text-sm text-sky-100">#54, National Road 2, Tram Kak, Takeo Province, Cambodia</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import {
  SearchIcon,
  ArrowRightIcon,
  BookOpenIcon,
  UserCheckIcon,
  AwardIcon,
  TrendingUpIcon,
  MonitorIcon,
  LanguagesIcon,
  SproutIcon,
  HeartHandshakeIcon,
  PlaneIcon,
  MailIcon,
  MapPinIcon
} from 'lucide-vue-next'
import CourseGrid from '@/components/course/CourseGrid.vue'

const router = useRouter()
const courseStore = useCourseStore()
const searchQuery = ref('')
let scrollObserver = null

const heroImages = [
  '/images/SPI-Campus-no-logo-Crop.png',
  '/images/Commencement-2022-1.jpg',
  '/images/Slider-scaled.jpg',
  '/images/IMG_3229-scaled.jpg',
  '/images/img1-scaled.jpg',
  '/images/Commencement-Day-2025-51-scaled.jpg'
]

const currentHeroIndex = ref(0)
let heroTimer = null

const nextHeroSlide = () => {
  currentHeroIndex.value = (currentHeroIndex.value + 1) % heroImages.length
}

const setHeroSlide = (idx) => {
  currentHeroIndex.value = idx
}

const startHeroTimer = () => {
  stopHeroTimer()
  heroTimer = setInterval(nextHeroSlide, 5000)
}

const stopHeroTimer = () => {
  if (heroTimer) {
    clearInterval(heroTimer)
    heroTimer = null
  }
}

const stats = [
  { label: 'Years teaching', value: '15+' },
  { label: 'Courses', value: '50+' },
  { label: 'Graduates', value: '1,200+' }
]

// Majors are faculties, not course categories (categories are things like
// "Mobile Development"), so each card opens the full course list.
const majors = [
  { name: 'Faculty of Information Technology', image: '/images/IT-L-scaled.jpg', icon: MonitorIcon },
  { name: 'Department of English Literature', image: '/images/IMG_6411-1-scaled.jpg', icon: LanguagesIcon },
  { name: 'Department of Agronomy', image: '/images/AG-scaled.jpg', icon: SproutIcon },
  { name: 'Department of Social Work', image: '/images/IMG_3229-scaled.jpg', icon: HeartHandshakeIcon },
  { name: 'Department of Tourism Management', image: '/images/Commencement-2022-1.jpg', icon: PlaneIcon }
]

const features = [
  { title: 'Structured curricula', text: 'Lessons organised into modules that follow international standards and what employers need.', icon: BookOpenIcon, tint: 'bg-sky-100 text-[#0568a0]' },
  { title: 'Expert professors', text: 'Guidance from experienced university lecturers and industry specialists.', icon: UserCheckIcon, tint: 'bg-indigo-100 text-indigo-700' },
  { title: 'Verified certificates', text: 'Earn an official certificate when you complete a course.', icon: AwardIcon, tint: 'bg-emerald-100 text-emerald-700' },
  { title: 'Progress tracking', text: 'See your lessons, quiz scores and homework in one dashboard, on any device.', icon: TrendingUpIcon, tint: 'bg-amber-100 text-amber-700' }
]

const partners = [
  { name: 'Universitas Atma Jaya Yogyakarta', logo: '/images/UAJY.png' },
  { name: 'Cisco Networking Academy', logo: '/images/CISCO.png' },
  { name: 'Assumption University', logo: '/images/AU.png' },
  { name: "St. Teresa's College", logo: '/images/StTeresa.png' }
]

onMounted(() => {
  startHeroTimer()

  // Start the scroll animations first: sections are hidden until observed, so they
  // must not wait for the course list (or stay blank if the API is down).
  scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('reveal-active')
    })
  }, { root: null, rootMargin: '0px 0px -20px 0px', threshold: 0.08 })
  document.querySelectorAll('.reveal-on-scroll').forEach((el) => scrollObserver.observe(el))

  if (!courseStore.courses.length) courseStore.fetchCourses()
})

onUnmounted(() => {
  stopHeroTimer()
  if (scrollObserver) scrollObserver.disconnect()
})

const displayCourses = computed(() => courseStore.courses.slice(0, 6))

const handleSearch = () => {
  const q = searchQuery.value.trim()
  router.push({ path: '/courses', query: q ? { q } : {} })
}
</script>

<style scoped>
.section-eyebrow {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #0568a0;
}
.section-title {
  margin-top: 0.5rem;
  font-size: clamp(1.75rem, 1.2rem + 1.6vw, 2.5rem);
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.01em;
  color: #0f172a;
}
</style>
