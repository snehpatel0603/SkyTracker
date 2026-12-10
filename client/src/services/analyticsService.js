import api from './api'

export default {
  getOverview() {
    return api.get('/analytics/overview')
  },
  getRevenue() {
    return api.get('/analytics/revenue')
  },
  getPayments() {
    return api.get('/analytics/payments')
  },
  getRoutes() {
    return api.get('/analytics/routes')
  },
  getStatusData() {
    return api.get('/analytics/status')
  },
}
