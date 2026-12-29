import { tr } from '@/utils/tr'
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
        this.error = apiMessage(err, tr('Failed to fetch courses', 'មិនអាចផ្ទុកវគ្គសិក្សាបានទេ។'))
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
        this.error = apiMessage(err, tr('Failed to fetch course', 'មិនអាចផ្ទុកវគ្គសិក្សានេះបានទេ។'))
      } finally {
        this.isLoading = false
      }
    }
  }
})
