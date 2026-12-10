import api from './api'

export default {
  getBookings() {
    return api.get('/bookings')
  },
  getBooking(id) {
    return api.get(`/bookings/${id}`)
  },
  getDestinationInfo(id) {
    return api.get(`/bookings/${id}/destination-info`)
  },
  getBookingPdf(id) {
    return api.get(`/bookings/${id}/pdf`, { responseType: 'blob' })
  },
  getAllBookings() {
    return api.get('/bookings/all')
  },
  createBooking(data) {
    return api.post('/bookings', data)
  },
  cancelBooking(id) {
    return api.put(`/bookings/${id}/cancel`)
  },
}
