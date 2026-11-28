import { defineStore } from 'pinia'
import * as quizService from '@/services/quizzes'
import { apiMessage } from '@/utils/errors'

export const useQuizStore = defineStore('quiz', {
  state: () => ({
    currentQuiz: null,
    result: null,
    isLoading: false,
    isSubmitting: false,
    error: null,
  }),
  actions: {
    async fetchQuiz(quizId) {
      this.isLoading = true
      this.error = null
      this.result = null
      this.currentQuiz = null
      try {
        const response = await quizService.getQuiz(quizId)
        this.currentQuiz = response.data.data
      } catch (err) {
        this.error = apiMessage(err, 'Unable to load this quiz. Please try again.')
      } finally {
        this.isLoading = false
      }
    },
    // answers: { [questionId]: selectedIndex }
    async submitQuiz(quizId, answers, durationSeconds) {
      if (this.isSubmitting) return false
      this.error = null
      this.isSubmitting = true
      try {
        const payload = Object.entries(answers).map(([questionId, index]) => ({ question_id: Number(questionId), selected_index: index }))
        const response = await quizService.submitQuiz(quizId, payload, durationSeconds)
        this.result = response.data.data
        return true
      } catch (err) {
        this.error = apiMessage(err, 'Failed to submit quiz')
        return false
      } finally {
        this.isSubmitting = false
      }
    },
  },
})
