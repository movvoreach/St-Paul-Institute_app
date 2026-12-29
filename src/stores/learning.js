import { tr } from '@/utils/tr'
import { defineStore } from 'pinia'
import { apiMessage } from '@/utils/errors'
import * as lessons from '@/services/lessons'
import * as progress from '@/services/progress'

export const useLearningStore = defineStore('learning', {
  state: () => ({ lessons: [], currentLesson: null, courseId: null, progress: {}, loadVersion: 0, isLoading: false, isCompleting: false, error: '' }),
  getters: {
    completedLessons: state => state.progress.completed_lessons || [],
    courseProgressPercentage: state => state.progress.percentage || 0,
  },
  actions: {
    async loadCourse(courseId, lessonId) {
      const version = ++this.loadVersion
      this.isLoading = true
      this.error = ''
      this.currentLesson = null
      this.lessons = []
      this.progress = {}
      this.courseId = courseId
      try {
        const [lessonResponse, progressResponse] = await Promise.all([lessons.getCourseLessons(courseId), progress.getCourseProgress(courseId)])
        if (version !== this.loadVersion) return
        this.lessons = lessonResponse.data.data || []
        this.progress = progressResponse.data.data || {}
        if (!this.lessons.some(lesson => String(lesson.id) === String(lessonId))) {
          throw new Error(this.lessons.length ? tr('This lesson does not belong to this course.', 'មេរៀននេះមិនមែនជារបស់វគ្គនេះទេ។') : tr('No lessons are available for this course yet.', 'វគ្គនេះមិនទាន់មានមេរៀនទេ។'))
        }
        const response = await lessons.getLesson(lessonId)
        if (version !== this.loadVersion) return
        this.currentLesson = response.data.data
        // Recording "started" is best-effort: a failure here must not hide the lesson.
        progress.startLesson(lessonId).catch(error => {
          if (version === this.loadVersion && error.response?.status === 403) this.error = error.response.data?.message || tr('Enrol in this course to save your progress.', 'សូមចុះឈ្មោះក្នុងវគ្គនេះ ដើម្បីរក្សាទុកវឌ្ឍនភាព។')
        })
      } catch (error) {
        if (version !== this.loadVersion) return
        this.currentLesson = null
        this.error = error.isAxiosError ? apiMessage(error, tr('Unable to load this lesson.', 'មិនអាចផ្ទុកមេរៀននេះបានទេ។')) : (error.message || tr('Unable to load this lesson.', 'មិនអាចផ្ទុកមេរៀននេះបានទេ។'))
      } finally {
        if (version === this.loadVersion) this.isLoading = false
      }
    },
    async completeCurrentLesson(watchedPercent) {
      if (!this.currentLesson || this.isCompleting) return false
      const courseId = this.courseId
      const lessonId = this.currentLesson.id
      this.isCompleting = true
      this.error = ''
      try {
        await progress.completeLesson(lessonId, watchedPercent)
        const response = await progress.getCourseProgress(courseId)
        if (String(this.courseId) === String(courseId)) this.progress = response.data.data
        return true
      } catch (error) {
        this.error = apiMessage(error, tr('Unable to save lesson completion. Please try again.', 'មិនអាចរក្សាទុកការបញ្ចប់មេរៀន។ សូមព្យាយាមម្តងទៀត។'))
        return false
      } finally {
        this.isCompleting = false
      }
    },
  },
})
