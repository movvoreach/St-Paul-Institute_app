<template>
  <div class="space-y-6 text-slate-800">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
      <div>
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-xs font-bold text-[#0568a0] mb-2 font-sans">
          <span>CURATED CURRICULUM • វគ្គសិក្សារបស់ខ្ញុំ</span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-sans">
          My Enrolled Courses
        </h1>
        <p class="text-slate-500 text-xs sm:text-sm mt-1 font-sans">
          Pick up where you left off and complete your technical certifications.
        </p>
      </div>

      <!-- Filter Controls (Tabs) -->
      <div class="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200 shadow-2xs">
        <button 
          v-for="tab in ['All', 'In Progress', 'Completed']" 
          :key="tab"
          @click="currentTab = tab"
          class="px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
          :class="[
            currentTab === tab 
              ? 'bg-brand-600 text-white shadow-[0_6px_14px_-6px_rgba(5,104,160,0.7)]' 
              : 'text-slate-600 hover:text-brand-600 hover:bg-brand-50'
          ]"
        >
          {{ tab }} <span class="ml-1 opacity-70">{{ tabCount(tab) }}</span>
        </button>
      </div>
    </div>

    <!-- Search & Category Filters -->
    <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
      <div class="w-full sm:w-80">
        <AppInput 
          id="course-search" 
          v-model="searchQuery" 
          placeholder="Filter courses..." 
          :icon="SearchIcon" 
        />
      </div>

      <div class="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
        <button
          v-for="cat in categories"
          :key="cat"
          @click="selectedCategory = cat"
          class="chip"
          :class="{ 'chip-active': selectedCategory === cat }"
        >
          {{ cat }}
        </button>
      </div>
    </div>

    <div v-if="isLoading && !student.courses.length" class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      <div v-for="i in 3" :key="i" class="card overflow-hidden"><div class="skeleton h-44 rounded-none"></div><div class="space-y-3 p-5"><div class="skeleton h-5 w-3/4"></div><div class="skeleton h-3 w-full"></div><div class="skeleton h-2 w-full"></div></div></div>
    </div>
    
    <div v-else-if="student.error" role="alert" class="p-5 bg-white border border-rose-200 rounded-xl text-rose-700">{{ student.error }} <button @click="student.load" class="ml-3 underline">Try again</button></div>
    <EmptyState
      v-else-if="filteredCourses.length === 0" 
      title="No courses found" 
      description="No courses matched your current filter criteria."
      actionText="Explore Catalog"
      @action="$router.push('/courses')"
    />

    <!-- Courses Grid (Single Horizontal Scrollable Row) -->
 <CourseGrid 
      v-else
      layout="grid"
      :courses="filteredCourses" 
      showProgress
      @select="id => student.openCourse(id, router)"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStudentStore } from '@/stores/student'
import { SearchIcon } from 'lucide-vue-next'
import AppInput from '@/components/common/AppInput.vue'
import CourseGrid from '@/components/course/CourseGrid.vue'
import EmptyState from '@/components/common/EmptyState.vue'
const router = useRouter()
const route = useRoute()
const student = useStudentStore()
const isLoading = computed(() => student.isLoading)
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
