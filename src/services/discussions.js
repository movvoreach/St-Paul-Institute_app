import api from './api'

// Course discussion forum (questions & discussions). Every action is permission-checked by the server.
export const getForumCourses = () => api.get('/discussions/courses')
export const getDiscussions = (params = {}) => api.get('/discussions', { params })
export const getDiscussion = (id) => api.get(`/discussions/${id}`)
export const createDiscussion = (data) => api.post('/discussions', data)
export const updateDiscussion = (id, data) => api.put(`/discussions/${id}`, data)
export const deleteDiscussion = (id) => api.delete(`/discussions/${id}`)
export const replyToDiscussion = (id, body, parentCommentId = null) =>
  api.post(`/discussions/${id}/comments`, { body, parent_comment_id: parentCommentId })
export const updateComment = (id, body) => api.put(`/discussion-comments/${id}`, { body })
export const deleteComment = (id) => api.delete(`/discussion-comments/${id}`)
export const resolveDiscussion = (id, acceptedCommentId = null, solved = true) =>
  api.post(`/discussions/${id}/resolve`, { accepted_comment_id: acceptedCommentId, solved })
export const reportDiscussion = (id, reason, details) => api.post(`/discussions/${id}/report`, { reason, details })
export const reportComment = (id, reason, details) => api.post(`/discussion-comments/${id}/report`, { reason, details })

export const REPORT_REASONS = [
  { value: 'spam', km: 'សារឥតបានការ', en: 'Spam' },
  { value: 'abuse', km: 'ពាក្យសម្ដីមិនសមរម្យ', en: 'Abusive or offensive' },
  { value: 'off_topic', km: 'ក្រៅប្រធានបទ', en: 'Off-topic' },
  { value: 'other', km: 'ផ្សេងៗ', en: 'Other' },
]
