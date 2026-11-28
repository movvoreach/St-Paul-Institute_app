import api from './api'

export const getHomeworkList = () => api.get('/homework')
export const getHomework = (id) => api.get(`/homework/${id}`)

// Text answer and/or a file (one of them is required).
export const submitHomework = (id, { answerText, file }) => {
  const form = new FormData()
  if (answerText) form.append('answer_text', answerText)
  if (file) form.append('file', file)
  return api.post(`/homework/${id}/submit`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
}
