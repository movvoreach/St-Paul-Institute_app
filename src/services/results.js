import api from './api'

// My academic record: results per year / semester with GPA, CGPA and credits (same rules as the transcript).
export const getMyResults = () => api.get('/my/results')
