import api from './api'

export default {
  login(data) {
    return api.post('/auth/login', data)
  },
  register(data) {
    return api.post('/auth/register', data)
  },
  verifyEmail(token) {
    return api.post('/auth/verify-email', { token })
  },
  resendVerification(email) {
    return api.post('/auth/resend-verification', { email })
  },
  getMe() {
    return api.get('/auth/me')
  },
  updateMe(data) {
    return api.patch('/auth/me', data)
  },
  getUsers() {
    return api.get('/auth/users')
  },
  updateUserRole(id, role) {
    return api.patch(`/auth/users/${id}/role`, { role })
  },
  deleteUser(id) {
    return api.delete(`/auth/users/${id}`)
  },
}
