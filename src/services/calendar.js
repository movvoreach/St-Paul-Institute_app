import api from './api'

// Personal academic calendar: events for me + my courses' deadlines + semester periods.
export const getCalendar = (params) => api.get('/calendar', { params })
export const getUpcoming = (days = 30) => api.get('/calendar/upcoming', { params: { days } })
export const getCalendarFilters = () => api.get('/calendar/filters')
