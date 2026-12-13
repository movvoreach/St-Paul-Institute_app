import api from './api'

export const getCourseProgress = (courseId) => {
  return api.get(`/courses/${courseId}/progress`)
}

export const startLesson = (lessonId) => {
  return api.post(`/lessons/${lessonId}/start`)
}

export const completeLesson = (lessonId, watchedPercent) => {
  return api.post(`/lessons/${lessonId}/complete`, { watched_percent: watchedPercent })
}
