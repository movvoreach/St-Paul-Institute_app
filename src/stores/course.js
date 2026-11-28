import { defineStore } from 'pinia'
import { apiMessage } from '@/utils/errors'
import * as courseService from '@/services/courses'

export const useCourseStore = defineStore('course', {
  state: () => ({
    courses: [],
    currentCourse: null,
    isLoading: false,
    error: null
  }),
  actions: {
    async fetchCourses() {
      this.isLoading = true
      this.error = null
      this.courses = []
      try {
        const response = await courseService.getCourses()
        this.courses = response.data.data
      } catch (err) {
        this.error = apiMessage(err, 'Failed to fetch courses')
      } finally {
        this.isLoading = false
      }
    },
    async fetchCourse(id) {
      this.isLoading = true
      this.error = null
      this.currentCourse = null
      try {
        const response = await courseService.getCourse(id)
        this.currentCourse = response.data.data
      } catch (err) {
        this.error = apiMessage(err, 'Failed to fetch course')
      } finally {
        this.isLoading = false
      }
    }
  }
})
