import { tr } from '@/utils/tr'
import { defineStore } from 'pinia'
import { apiMessage } from '@/utils/errors'
import { getEnrollments } from '@/services/enrollments'

export const useStudentStore = defineStore('student', {
  state: () => ({ courses: [], isLoading: false, error: '', openingId: null }),
  getters: {
    completedCourses: state => state.courses.filter(course => course.progress === 100),
    completedLessons: state => state.courses.reduce((sum, course) => sum + Number(course.completed_count || 0), 0),
    totalLessons: state => state.courses.reduce((sum, course) => sum + Number(course.total_lessons || 0), 0),
    completedHours: state => Math.round(state.courses.reduce((sum, course) => sum + Number(course.completed_minutes || 0), 0) / 60 * 10) / 10,
  },
  actions: {
    async load() {
      this.isLoading = true
      this.error = ''
      try {
        const response = await getEnrollments()
        this.courses = response.data.data || []
      } catch (error) {
        this.courses = []
        this.error = apiMessage(error, tr('Unable to load your courses. Check the backend connection and try again.', 'មិនអាចផ្ទុកវគ្គសិក្សារបស់អ្នកបានទេ។ សូមព្យាយាមម្តងទៀត។'))
      } finally {
        this.isLoading = false
      }
    },
    async openCourse(id, router) {
      const course = this.courses.find(course => String(course.id) === String(id))
      if (!course?.next_lesson_id) {
        await router.push(`/student/courses/${id}`)
        return
      }
      await router.push(`/student/learning/${id}/${course.next_lesson_id}`)
    },
  },
})
