import { defineStore } from 'pinia'
import { ref } from 'vue'
import bookingService from '@/services/bookingService'
import socketService from '@/services/socketService'
import { useAuthStore } from '@/stores/auth'
import { waitForMinimumLoad } from '@/utils/loadingDelay'

export const useBookingsStore = defineStore('bookings', () => {
  const bookings = ref([])
  const allBookings = ref([])
  const currentBooking = ref(null)
  const destinationInfo = ref(null)
  const isLoading = ref(false)
  const isRealtimeReady = ref(false)

  const upsertBooking = (listRef, nextBooking) => {
    const existingIndex = listRef.value.findIndex((booking) => booking._id === nextBooking._id)
    if (existingIndex === -1) {
      listRef.value.unshift(nextBooking)
      return
    }

    listRef.value[existingIndex] = {
      ...listRef.value[existingIndex],
      ...nextBooking,
    }
  }

  const ensureRealtime = () => {
    if (isRealtimeReady.value) return

    socketService.onBookingUpdated((booking) => {
      const authStore = useAuthStore()
      const bookingUserId =
        booking?.user?._id ||
        booking?.user?.id ||
        booking?.user

      if (authStore.user?.id && authStore.user.id === bookingUserId) {
        upsertBooking(bookings, booking)
      }

      if (authStore.isAdmin) {
        upsertBooking(allBookings, booking)
      }

      if (currentBooking.value?._id === booking._id) {
        currentBooking.value = booking
      }
    })

    isRealtimeReady.value = true
  }

  const fetchBookings = async () => {
    ensureRealtime()
    const startedAt = Date.now()
    isLoading.value = true
    try {
      const { data } = await bookingService.getBookings()
      bookings.value = data.data
    } finally {
      await waitForMinimumLoad(startedAt)
      isLoading.value = false
    }
  }

  const fetchAllBookings = async () => {
    ensureRealtime()
    const startedAt = Date.now()
    isLoading.value = true
    try {
      const { data } = await bookingService.getAllBookings()
      allBookings.value = data.data
      return data.data
    } finally {
      await waitForMinimumLoad(startedAt)
      isLoading.value = false
    }
  }

  const createBooking = async (bookingData) => {
    ensureRealtime()
    const { data } = await bookingService.createBooking(bookingData)
    bookings.value.unshift(data.data)
    return data.data
  }

  const fetchBooking = async (id) => {
    ensureRealtime()
    const startedAt = Date.now()
    isLoading.value = true
    try {
      const { data } = await bookingService.getBooking(id)
      currentBooking.value = data.data
      return data.data
    } finally {
      await waitForMinimumLoad(startedAt)
      isLoading.value = false
    }
  }

  const fetchDestinationInfo = async (id) => {
    ensureRealtime()
    const { data } = await bookingService.getDestinationInfo(id)
    destinationInfo.value = data.data
    return data.data
  }

  const cancelBooking = async (id) => {
    ensureRealtime()
    const { data } = await bookingService.cancelBooking(id)
    const idx = bookings.value.findIndex((b) => b._id === id)
    if (idx !== -1) bookings.value[idx] = data.data
    const adminIdx = allBookings.value.findIndex((b) => b._id === id)
    if (adminIdx !== -1) allBookings.value[adminIdx] = data.data
    if (currentBooking.value?._id === id) {
      currentBooking.value = data.data
    }
    return data.data
  }

  return {
    bookings,
    allBookings,
    currentBooking,
    destinationInfo,
    isLoading,
    ensureRealtime,
    fetchBookings,
    fetchAllBookings,
    fetchBooking,
    fetchDestinationInfo,
    createBooking,
    cancelBooking,
  }
})
