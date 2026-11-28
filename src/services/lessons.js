import api from './api'

export const getCourseLessons = (courseId) => {
  return api.get(`/courses/${courseId}/lessons`)
}

export const getLesson = (lessonId) => {
  return api.get(`/lessons/${lessonId}`)
}
