import api from './api'

export const getCertificates = () => {
  return api.get('/certificates')
}

export const getCertificate = (id) => {
  return api.get(`/certificates/${id}`)
}
