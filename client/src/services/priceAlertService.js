import api from './api'

export default {
  getAlerts() {
    return api.get('/price-alerts')
  },
  createAlert(data) {
    return api.post('/price-alerts', data)
  },
  deleteAlert(id) {
    return api.delete(`/price-alerts/${id}`)
  },
  getAvailableRoutes() {
    return api.get('/price-alerts/routes')
  },
}
