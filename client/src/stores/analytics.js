import { defineStore } from 'pinia'
import { ref } from 'vue'
import analyticsService from '@/services/analyticsService'
import { waitForMinimumLoad } from '@/utils/loadingDelay'

export const useAnalyticsStore = defineStore('analytics', () => {
  const overview = ref(null)
  const revenue = ref([])
  const routes = ref([])
  const statusData = ref([])
  const isLoading = ref(false)

  const fetchOverview = async () => {
    const { data } = await analyticsService.getOverview()
    overview.value = data.data
  }

  const fetchRevenue = async () => {
    try {
      const { data } = await analyticsService.getRevenue()
      revenue.value = data.data
    } catch {
      revenue.value = []
    }
  }

  const fetchRoutes = async () => {
    const { data } = await analyticsService.getRoutes()
    routes.value = data.data
  }

  const fetchStatusData = async () => {
    const { data } = await analyticsService.getStatusData()
    statusData.value = data.data
  }

  const fetchAll = async () => {
    const startedAt = Date.now()
    isLoading.value = true
    try {
      await Promise.all([fetchOverview(), fetchRevenue(), fetchRoutes(), fetchStatusData()])
    } finally {
      await waitForMinimumLoad(startedAt)
      isLoading.value = false
    }
  }

  return {
    overview,
    revenue,
    routes,
    statusData,
    isLoading,
    fetchOverview,
    fetchRevenue,
    fetchRoutes,
    fetchStatusData,
    fetchAll,
  }
})
