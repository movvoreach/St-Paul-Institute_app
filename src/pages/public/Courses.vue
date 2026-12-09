<template>
  <div class="min-h-screen bg-slate-50 pb-20">
    <!-- Hero -->
    <section class="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 py-14 text-white sm:py-16">
      <span class="pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl"></span>
      <span class="pointer-events-none absolute -right-10 bottom-0 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl"></span>
      <div class="relative mx-auto max-w-4xl px-4 text-center animate-fade-up">
        <span class="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-sky-100 backdrop-blur">
          <SparklesIcon class="h-3.5 w-3.5" /> {{ courseStore.courses.length || '—' }} {{ km ? 'វគ្គសិក្សា' : 'courses' }}
        </span>
        <h1 class="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{{ km ? 'បញ្ជីវគ្គសិក្សាទាំងអស់' : 'Explore our courses' }}</h1>
        <p class="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-sky-100">
          {{ km ? 'ស្វែងរក និងសិក្សាវគ្គសិក្សាជំនាញបច្ចេកវិទ្យាព័ត៌មាន និងវិទ្យាសាស្ត្រកុំព្យូទ័រនៅ វិទ្យាស្ថាន សន្តប៉ូល។' : 'Practical IT, business and language courses from St. Paul Institute — learn at your own pace.' }}
        </p>
        <!-- Search -->
        <label class="group relative mx-auto mt-7 flex max-w-xl items-center">
          <span class="sr-only">Search courses</span>
          <SearchIcon class="absolute left-4 h-5 w-5 text-slate-400 transition-colors group-focus-within:text-brand-600" />
          <input v-model="searchQuery" type="search" :placeholder="km ? 'ស្វែងរកវគ្គសិក្សា...' : 'Search by title, code or topic…'"
            class="w-full rounded-2xl border-0 bg-white py-4 pl-12 pr-4 text-sm text-slate-800 shadow-xl outline-none ring-4 ring-white/10 transition-all placeholder:text-slate-400 focus:ring-sky-300/50" />
        </label>
      </div>
    </section>

    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <!-- Filters -->
      <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <!-- Phones: one swipeable row. Wider screens: chips wrap so every category stays visible. -->
        <div role="group" :aria-label="km ? 'ប្រភេទវគ្គសិក្សា' : 'Course categories'"
          class="no-scrollbar -mx-4 flex flex-1 gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          <button v-for="cat in categories" :key="cat.name" type="button" @click="selectedCategory = cat.name"
            class="chip shrink-0" :class="{ 'chip-active': selectedCategory === cat.name }" :aria-pressed="selectedCategory === cat.name">
            {{ cat.name === 'All' ? (km ? 'ទាំងអស់' : 'All') : cat.name }}
            <span class="min-w-5 rounded-full px-1.5 text-center text-[10px] leading-4" :class="selectedCategory === cat.name ? 'bg-white/20' : 'bg-slate-100 text-slate-500'">{{ cat.count }}</span>
          </button>
        </div>
        <label class="flex shrink-0 items-center gap-2 py-1 text-sm text-slate-500">
          <ArrowUpDownIcon class="h-4 w-4" aria-hidden="true" />
          <span class="whitespace-nowrap">{{ km ? 'តម្រៀប' : 'Sort' }}</span>
          <select v-model="sort" class="cursor-pointer rounded-full border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-xs font-semibold text-slate-700 outline-none transition-colors hover:border-brand-600 focus:border-brand-600">
            <option value="new">{{ km ? 'ថ្មីបំផុត' : 'Newest' }}</option>
            <option value="az">{{ km ? 'ឈ្មោះ A–Z' : 'Title A–Z' }}</option>
            <option value="lessons">{{ km ? 'មេរៀនច្រើនបំផុត' : 'Most lessons' }}</option>
            <option value="short">{{ km ? 'ខ្លីបំផុត' : 'Shortest' }}</option>
          </select>
        </label>
      </div>

      <p v-if="!courseStore.isLoading && !courseStore.error" class="mb-4 text-sm text-slate-500">
        {{ km ? `បង្ហាញ ${filteredCourses.length} វគ្គ` : `Showing ${filteredCourses.length} ${filteredCourses.length === 1 ? 'course' : 'courses'}` }}
        <button v-if="searchQuery || selectedCategory !== 'All'" @click="resetFilters" class="ml-2 font-semibold text-brand-600 hover:underline">{{ km ? 'សម្អាត' : 'Clear filters' }}</button>
      </p>

      <!-- Loading skeleton -->
      <div v-if="courseStore.isLoading" class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div v-for="i in 6" :key="i" class="card overflow-hidden"><div class="skeleton h-44 rounded-none"></div><div class="space-y-3 p-5"><div class="skeleton h-5 w-3/4"></div><div class="skeleton h-3 w-full"></div><div class="skeleton h-3 w-2/3"></div></div></div>
      </div>
      <div v-else-if="courseStore.error" role="alert" class="card flex flex-wrap items-center justify-between gap-3 border-rose-200 p-5">
        <p class="text-rose-700">{{ courseStore.error }}</p>
        <AppButton variant="secondary" size="sm" @click="courseStore.fetchCourses">{{ km ? 'ព្យាយាមម្តងទៀត' : 'Try again' }}</AppButton>
      </div>
      <EmptyState v-else-if="filteredCourses.length === 0" :icon="SearchXIcon"
        :title="km ? 'រកមិនឃើញវគ្គសិក្សា' : 'No courses found'"
        :description="km ? 'សូមព្យាយាមស្វែងរកពាក្យគន្លឹះផ្សេងទៀត ឬជ្រើសរើសប្រភេទវគ្គសិក្សាទាំងអស់។' : 'Try another word, or show all categories.'"
        :actionText="km ? 'កំណត់ឡើងវិញ' : 'Clear filters'" @action="resetFilters" />
      <CourseGrid v-else layout="grid" :courses="filteredCourses" @select="id => router.push(`/courses/${id}`)" />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SearchIcon, SearchXIcon, SparklesIcon, ArrowUpDownIcon } from 'lucide-vue-next'
import { useCourseStore } from '@/stores/course'
import { useLangStore } from '@/stores/lang'
import CourseGrid from '@/components/course/CourseGrid.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import AppButton from '@/components/common/AppButton.vue'

const route = useRoute()
const router = useRouter()
const courseStore = useCourseStore()
const km = computed(() => useLangStore().isKhmer)

const searchQuery = ref(route.query.q || '')
const selectedCategory = ref(route.query.category || 'All')
const sort = ref('new')

const categoryOf = course => typeof course.category === 'object' ? course.category?.category_name || course.category?.name : course.category
const categories = computed(() => {
  const counts = {}
  courseStore.courses.forEach(c => { const name = categoryOf(c); if (name) counts[name] = (counts[name] || 0) + 1 })
  return [{ name: 'All', count: courseStore.courses.length }, ...Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }))]
})

const filteredCourses = computed(() => {
  const q = String(searchQuery.value).toLowerCase().trim()
  const list = courseStore.courses.filter(course => {
    const text = `${course.title || course.course_name || ''} ${course.course_code || ''} ${course.description || ''} ${categoryOf(course) || ''}`.toLowerCase()
    return (!q || text.includes(q)) && (selectedCategory.value === 'All' || categoryOf(course) === selectedCategory.value)
  })
  const sorters = {
    new: (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0),
    az: (a, b) => (a.title || '').localeCompare(b.title || ''),
    lessons: (a, b) => (b.lessonsCount || 0) - (a.lessonsCount || 0),
    short: (a, b) => (a.duration || 0) - (b.duration || 0),
  }
  return [...list].sort(sorters[sort.value])
})

// Keep the URL in sync so filtered views can be shared / bookmarked.
watch([searchQuery, selectedCategory], ([q, category]) => {
  router.replace({ query: { ...(q ? { q } : {}), ...(category !== 'All' ? { category } : {}) } })
})
watch(() => route.query, query => { searchQuery.value = query.q || ''; selectedCategory.value = query.category || 'All' })

const resetFilters = () => { searchQuery.value = ''; selectedCategory.value = 'All' }
onMounted(() => { if (!courseStore.courses.length) courseStore.fetchCourses() })
</script>
