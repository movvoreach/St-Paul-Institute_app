import api from './api'

export const login = (credentials) => api.post('/login', credentials)
export const register = (data) => api.post('/register', data)
export const logout = () => api.post('/logout')
export const getMe = () => api.get('/me')

// Emails a link to /reset-password?token=…&email=… (mail goes to storage/logs/laravel.log locally).
export const forgotPassword = (email) => api.post('/forgot-password', { email })
export const resetPassword = (data) => api.post('/reset-password', data)

// Backend: PUT /me needs first_name (+ optional last_name, *_latin).
export const updateProfile = data => api.put('/me', data)
export const updatePassword = data => api.put('/me/password', data)
export const uploadAvatar = file => {
  const form = new FormData()
  form.append('avatar', file)
  return api.post('/me/avatar', form, { headers: { 'Content-Type': 'multipart/form-data' } })
}
export const deleteAvatar = () => api.delete('/me/avatar')
