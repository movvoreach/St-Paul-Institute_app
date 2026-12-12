<template>
  <div class="text-slate-800">
    <!-- Brand title band with underline tabs. Negative margins match the layout's
         padding (px-4 / sm:px-6 / xl:px-10, py-6 / sm:py-8) so it runs edge to edge. -->
    <section class="relative -mx-4 -mt-6 mb-8 overflow-hidden bg-brand-900 px-4 pt-10 text-white sm:-mx-6 sm:-mt-8 sm:px-6 xl:-mx-10 xl:px-10">
      <span class="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-600/30 blur-3xl" aria-hidden="true"></span>
      <div class="relative">
        <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">{{ km ? 'ការសិក្សារបស់ខ្ញុំ' : 'My learning' }}</h1>
        <div class="mt-8 flex gap-6 overflow-x-auto" role="tablist">
          <button v-for="tab in tabs" :key="tab.key" role="tab" :aria-selected="currentTab === tab.key" @click="currentTab = tab.key"
            class="relative shrink-0 pb-3 text-sm font-bold transition-colors"
            :class="currentTab === tab.key ? 'text-white' : 'text-brand-200 hover:text-white'">
            {{ tab.label }} <span class="ml-1 font-normal opacity-70">{{ tabCount(tab.key) }}</span>
            <span v-if="currentTab === tab.key" class="absolute inset-x-0 bottom-0 h-1 rounded-t-full bg-white"></span>
          </button>
        </div>
      </div>
    </section>

    <!-- Filters -->
    <div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end">
      <div class="flex-1 overflow-x-auto">
        <p class="mb-2 text-xs font-bold text-slate-900">{{ km ? 'ប្រភេទ' : 'Filter by category' }}</p>
        <div class="flex gap-2 pb-1">
          <button v-for="cat in categories" :key="cat" @click="selectedCategory = cat"
            class="shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors"
            :class="selectedCategory === cat ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:text-brand-700'">
            {{ cat === 'All' ? (km ? 'ទាំងអស់' : 'All') : cat }}
          </button>
        </div>
      </div>
      <label class="relative w-full sm:w-72">
        <span class="sr-only">Search my courses</span>
        <input v-model="searchQuery" type="search" :placeholder="km ? 'ស្វែងរកវគ្គរបស់ខ្ញុំ' : 'Search my courses'"
          class="h-11 w-full rounded-lg border border-slate-200 bg-white pl-4 pr-11 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15" />
        <span class="absolute inset-y-1 right-1 flex w-9 items-center justify-center rounded-md bg-brand-600 text-white"><SearchIcon class="h-4 w-4" /></span>
      </label>
    </div>

    <div v-if="isLoading && !student.courses.length" class="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <div v-for="i in 4" :key="i"><div class="skeleton aspect-video"></div><div class="mt-3 space-y-2"><div class="skeleton h-4 w-5/6"></div><div class="skeleton h-3 w-1/2"></div><div class="skeleton h-1 w-full"></div></div></div>
    </div>

    <div v-else-if="student.error" role="alert" class="rounded-lg border border-rose-200 bg-white p-5 text-rose-700">{{ student.error }} <button @click="student.load" class="ml-3 underline">Try again</button></div>

    <EmptyState v-else-if="filteredCourses.length === 0"
      :title="km ? 'រកមិនឃើញវគ្គសិក្សា' : 'No courses found'"
      :description="km ? 'គ្មានវគ្គសិក្សាត្រូវនឹងតម្រងរបស់អ្នកទេ' : 'No courses matched your current filters.'"
      :actionText="km ? 'ស្វែងរកវគ្គសិក្សា' : 'Browse courses'"
      @action="router.push('/courses')" />

    <CourseGrid v-else layout="grid" :courses="filteredCourses" showProgress @select="id => student.openCourse(id, router)" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStudentStore } from '@/stores/student'
import { useLangStore } from '@/stores/lang'
import { SearchIcon } from 'lucide-vue-next'
import CourseGrid from '@/components/course/CourseGrid.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const router = useRouter()
const route = useRoute()
const student = useStudentStore()
const lang = useLangStore()
const km = computed(() => lang.isKhmer)
const isLoading = computed(() => student.isLoading)

const tabs = computed(() => [
  { key: 'All', label: km.value ? 'វគ្គទាំងអស់' : 'All courses' },
  { key: 'In Progress', label: km.value ? 'កំពុងសិក្សា' : 'In progress' },
  { key: 'Completed', label: km.value ? 'បានបញ្ចប់' : 'Completed' },
])
const currentTab = ref('All')
const searchQuery = ref(route.query.q || '')
const selectedCategory = ref('All')

const categoryName = course => typeof course.category === 'object' ? course.category?.category_name || course.category?.name || 'Uncategorized' : course.category || 'Uncategorized'
const categories = computed(() => ['All', ...new Set(student.courses.map(categoryName))])
const tabCount = tab => student.courses.filter(c => tab === 'All' || (tab === 'Completed' ? c.progress >= 100 : c.progress < 100)).length
const filteredCourses = computed(() => student.courses.filter(course => {
  if (currentTab.value === 'In Progress' && course.progress >= 100) return false
  if (currentTab.value === 'Completed' && course.progress < 100) return false
  if (selectedCategory.value !== 'All' && categoryName(course) !== selectedCategory.value) return false
  const query = searchQuery.value.trim().toLowerCase()
  return `${course.title || ''} ${course.description || ''}`.toLowerCase().includes(query)
}))
onMounted(() => student.load())
</script>
