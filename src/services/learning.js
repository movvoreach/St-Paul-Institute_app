import api from './api'

// Streak, weekly activity, deadlines, recent results, homework/quiz totals.
export const getLearningSummary = () => api.get('/learning/summary')
