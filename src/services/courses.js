import api from './api'

export const getCourses = (params = {}) => {
  return api.get('/courses', { params })
}

export const getCourse = (id) => {
  return api.get(`/courses/${id}`)
}
