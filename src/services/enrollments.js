import api from './api'

export const getEnrollments = () => {
  return api.get('/enrollments')
}

export const enroll = (courseId) => {
  return api.post(`/courses/${courseId}/enroll`)
}
