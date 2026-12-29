import api from './api'

export const login = (credentials) => api.post('/login', credentials)
export const register = (data) => api.post('/register', data)
export const logout = () => api.post('/logout')
export const getMe = () => api.get('/me')
export const saveEducation = (section, data) => api.put(`/me/education/${section}`, data)

// Emails the account a new temporary password; the next sign-in then asks for a new one (/change-password).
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
