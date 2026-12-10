import api from './api'

export default {
  getFlights(params = {}) {
    return api.get('/flights', { params })
  },
  getFlight(id) {
    return api.get(`/flights/${id}`)
  },
  createFlight(data) {
    return api.post('/flights', data)
  },
  updateFlight(id, data) {
    return api.put(`/flights/${id}`, data)
  },
  deleteFlight(id) {
    return api.delete(`/flights/${id}`)
  },
}
