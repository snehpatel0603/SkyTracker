import { defineStore } from 'pinia'
import { ref, reactive } from 'vue'
import flightService from '@/services/flightService'
import socketService from '@/services/socketService'
import { waitForMinimumLoad } from '@/utils/loadingDelay'

export const useFlightsStore = defineStore('flights', () => {
  const flights = ref([])
  const currentFlight = ref(null)
  const isLoading = ref(false)
  const pagination = reactive({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0,
  })
  const filters = reactive({
    search: '',
    status: '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'departureTime',
    sortOrder: 'asc',
  })
  const isRealtimeReady = ref(false)

  const ensureRealtime = () => {
    if (isRealtimeReady.value) return

    socketService.onFlightUpdated((flight) => {
      const existingIndex = flights.value.findIndex((item) => item._id === flight._id)
      if (existingIndex !== -1) {
        flights.value[existingIndex] = {
          ...flights.value[existingIndex],
          ...flight,
        }
      }

      if (currentFlight.value?._id === flight._id) {
        currentFlight.value = {
          ...currentFlight.value,
          ...flight,
        }
      }
    })

    isRealtimeReady.value = true
  }

  const fetchFlights = async (params = {}) => {
    ensureRealtime()
    const startedAt = Date.now()
    isLoading.value = true
    try {
      const queryParams = {
        ...filters,
        page: pagination.page,
        limit: pagination.limit,
        ...params,
      }
      Object.keys(queryParams).forEach((k) => {
        if (queryParams[k] === '') delete queryParams[k]
      })
      const { data } = await flightService.getFlights(queryParams)
      flights.value = data.data
      Object.assign(pagination, data.pagination)
    } finally {
      await waitForMinimumLoad(startedAt)
      isLoading.value = false
    }
  }

  const fetchFlight = async (id) => {
    ensureRealtime()
    const startedAt = Date.now()
    isLoading.value = true
    try {
      const { data } = await flightService.getFlight(id)
      currentFlight.value = data.data
    } finally {
      await waitForMinimumLoad(startedAt)
      isLoading.value = false
    }
  }

  const createFlight = async (flightData) => {
    ensureRealtime()
    const { data } = await flightService.createFlight(flightData)
    return data.data
  }

  const updateFlight = async (id, flightData) => {
    ensureRealtime()
    const { data } = await flightService.updateFlight(id, flightData)
    const idx = flights.value.findIndex((f) => f._id === id)
    if (idx !== -1) flights.value[idx] = data.data
    return data.data
  }

  const deleteFlight = async (id) => {
    ensureRealtime()
    await flightService.deleteFlight(id)
    flights.value = flights.value.filter((f) => f._id !== id)
  }

  const setFilters = (newFilters) => {
    Object.assign(filters, newFilters)
    pagination.page = 1
  }

  return {
    flights,
    currentFlight,
    isLoading,
    pagination,
    filters,
    ensureRealtime,
    fetchFlights,
    fetchFlight,
    createFlight,
    updateFlight,
    deleteFlight,
    setFilters,
  }
})
