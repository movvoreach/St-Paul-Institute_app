<template>
  <nav class="course-list" :aria-label="title">
    <header>
      <h3>{{ title }}</h3>
      <button :aria-expanded="visible" :aria-label="visible ? (km ? 'បិទបញ្ជី' : 'Collapse list') : (km ? 'បើកបញ្ជី' : 'Expand list')" @click="visible = !visible">
        <SquareMinus v-if="visible" /><SquarePlus v-else />
      </button>
      <button :aria-label="km ? 'បិទគ្រប់ក្រុម' : 'Collapse all groups'" @click="expanded.clear()">
        <SquareChevronLeft />
      </button>
    </header>
    <div v-show="visible">
      <p v-if="student.isLoading" role="status">{{ km ? 'កំពុងផ្ទុក…' : 'Loading…' }}</p>
      <button v-else-if="student.error" @click="student.load()">{{ km ? 'ព្យាយាមម្ដងទៀត' : 'Retry loading courses' }}</button>
      <section v-else v-for="group in groups" :key="group.id">
        <button class="group-title" :aria-expanded="expanded.has(group.id)" @click="toggle(group.id)">
          <ChevronRight aria-hidden="true" />{{ group.label }}
        </button>
        <ul v-show="expanded.has(group.id)">
          <li v-for="course in group.items" :key="course.id">
            <router-link :to="'/student/courses/' + course.id" :class="{ current: String(course.id) === String(route.params.courseId) }">
              <BookOpen aria-hidden="true" /><span>{{ course.title }}</span>
            </router-link>
          </li>
          <li v-if="!group.items.length" class="empty">{{ km ? 'គ្មានវគ្គសិក្សា' : 'No courses' }}</li>
        </ul>
      </section>
      <router-link class="all" to="/student/courses">{{ km ? 'វគ្គសិក្សាទាំងអស់ …' : 'All courses …' }}</router-link>
    </div>
  </nav>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { BookOpen, ChevronRight, SquareMinus, SquarePlus, SquareChevronLeft } from 'lucide-vue-next'
import { useStudentStore } from '@/stores/student'
import { useLangStore } from '@/stores/lang'

const route = useRoute()
const student = useStudentStore()
const lang = useLangStore()
const km = computed(() => lang.isKhmer)
const title = computed(() => km.value ? 'បញ្ជីវគ្គសិក្សា' : 'Filtered course list')
const visible = ref(true)
const expanded = reactive(new Set(['current']))
function toggle(id) {
  if (expanded.has(id)) expanded.delete(id)
  else expanded.add(id)
}
const groups = computed(() => {
  const buckets = { current: [], upcoming: [], other: [] }
  const seen = new Set()
  for (const course of student.courses) {
    if (seen.has(course.id)) continue
    seen.add(course.id)
    const phase = course.semester_phase
    if (course.enrollment_status === 'completed' || course.progress >= 100 || phase === 'finished') buckets.other.push(course)
    else if (phase === 'upcoming') buckets.upcoming.push(course)
    else if (['active', 'studying', 'enrolled'].includes(course.enrollment_status)) buckets.current.push(course)
    else buckets.other.push(course)
  }
  return [
    { id: 'current', label: km.value ? 'វគ្គសិក្សាបច្ចុប្បន្ន' : 'Current courses', items: buckets.current },
    { id: 'upcoming', label: km.value ? 'វគ្គសិក្សាខាងមុខ' : 'Future courses', items: buckets.upcoming },
    { id: 'other', label: km.value ? 'វគ្គសិក្សាផ្សេងទៀត' : 'Other courses', items: buckets.other },
  ]
})
onMounted(() => {
  if (!student.isLoading && !student.courses.length) student.load()
})
</script>

<style scoped>
.course-list { flex: none; padding: 16px; border: 1px solid #dedede; border-radius: 6px; background: #f6f6f6; box-shadow: inset 0 1px 3px #0000000d; color: #006da4; font-size: 15px; line-height: 1.55; }
header, button, a { display: flex; align-items: center; gap: 6px; }
header { color: #68727b; margin-bottom: 8px; }
h3 { flex: 1; font-size: 16px; font-weight: 700; text-transform: uppercase; }
button { cursor: pointer; padding: 4px 0; text-align: left; }
svg { width: 18px; height: 18px; flex: none; color: #858d93; }
.group-title { font-weight: 700; width: 100%; }
.group-title[aria-expanded="true"] svg { transform: rotate(90deg); }
ul { padding: 0 0 4px 12px; margin: 0; list-style: none; }
a { align-items: flex-start; gap: 8px; padding: 5px 0; color: inherit; overflow-wrap: anywhere; }
a svg { margin-top: 3px; }
a:hover, .group-title:hover { text-decoration: underline; }
.current { font-weight: 600; }
.current svg { color: #006da4; }
.empty, p { color: #596775; font-size: 13px; padding-left: 26px; }
.all { padding: 6px 0 0 4px; }
</style>
