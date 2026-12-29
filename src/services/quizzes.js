import api from './api'

// Quizzes for the courses the student is enrolled in.
export const getQuizzes = () => api.get('/quizzes')

// One quiz with its questions (no answers for students).
export const getQuiz = (quizId) => api.get(`/quizzes/${quizId}?preview=1`)
export const startQuiz = quizId => api.post(`/quizzes/${quizId}/start`)

// answers: [{ question_id, selected_index }]
export const submitQuiz = (quizId, answers, durationSeconds) =>
  api.post(`/quizzes/${quizId}/attempts`, { answers, duration_seconds: durationSeconds })
