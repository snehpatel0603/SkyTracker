<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-slate-900">Dashboard</h1>
      <p class="text-slate-500 mt-1">
        {{ authStore.isAuthenticated ? `Welcome back, ${authStore.user?.name}` : 'Overview of all flight operations' }}
      </p>
    </div>

    <!-- Loading -->
    <div v-if="analyticsStore.isLoading" class="flex justify-center py-20">
      <LoadingSpinner size="lg" />
    </div>

    <template v-else>
      <!-- Stat Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Flights" :value="overview?.totalFlights || 0" interactive @click="router.push('/admin/flights')">
          <template #icon>
            <svg class="w-5 h-5 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
            </svg>
          </template>
        </StatCard>
        <StatCard title="Active Bookings" :value="overview?.totalBookings || 0" interactive @click="router.push('/admin/bookings')">
          <template #icon>
            <svg class="w-5 h-5 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
            </svg>
          </template>
        </StatCard>
        <StatCard
          title="Total Revenue"
          :value="authStore.isAdmin ? formatCurrency(overview?.totalRevenue || 0) : 'N/A'"
          interactive
          @click="router.push('/admin/revenue')"
        >
          <template #icon>
            <svg class="w-5 h-5 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </template>
        </StatCard>
        <StatCard title="Registered Users" :value="overview?.totalUsers || 0" interactive @click="router.push('/admin/users')">
          <template #icon>
            <svg class="w-5 h-5 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"/>
            </svg>
          </template>
        </StatCard>
      </div>

      <!-- Charts Row -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <RevenueChart :data="formattedRevenue" />
        <StatusChart :data="analyticsStore.statusData" />
      </div>

      <!-- Top Routes -->
      <div class="mb-8">
        <TopRoutesChart :data="formattedRoutes" />
      </div>

      <!-- Live Flight Updates -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div class="flex items-center gap-2 mb-4">
          <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <h3 class="text-lg font-semibold text-slate-900">Live Flight Updates</h3>
        </div>
        <div v-if="flightUpdates.length" class="space-y-3 max-h-64 overflow-y-auto scrollbar-thin">
          <div
            v-for="(update, i) in flightUpdates"
            :key="i"
            class="flex items-center justify-between p-3 bg-slate-50 rounded-lg cursor-pointer transition hover:bg-sky-50"
            @click="update._id && router.push(`/flights/${update._id}`)"
          >
            <div class="flex items-center gap-3">
              <span class="text-sm font-semibold text-slate-900">{{ update.flightNumber }}</span>
              <span class="text-sm text-slate-500">
                {{ update.origin?.code }} → {{ update.destination?.code }}
              </span>
            </div>
            <BaseBadge :variant="getStatusColor(update.status)">
              {{ getStatusLabel(update.status) }}
            </BaseBadge>
          </div>
        </div>
        <p v-else class="text-sm text-slate-400 text-center py-8">
          Waiting for live flight updates...
        </p>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAnalyticsStore } from '@/stores/analytics'
import { formatCurrency, getStatusColor, getStatusLabel } from '@/utils/formatters'
import socketService from '@/services/socketService'
import StatCard from '@/components/common/StatCard.vue'
import BaseBadge from '@/components/common/BaseBadge.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import RevenueChart from '@/components/dashboard/RevenueChart.vue'
import StatusChart from '@/components/dashboard/StatusChart.vue'
import TopRoutesChart from '@/components/dashboard/TopRoutesChart.vue'

const authStore = useAuthStore()
const router = useRouter()
const analyticsStore = useAnalyticsStore()
const flightUpdates = socketService.flightUpdates

const overview = computed(() => analyticsStore.overview)

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const formattedRevenue = computed(() =>
  analyticsStore.revenue.map((r) => ({
    month: `${months[r.month - 1]} ${r.year}`,
    revenue: r.revenue,
  }))
)

const formattedRoutes = computed(() =>
  analyticsStore.routes.map((r) => ({
    route: `${r.origin.code} → ${r.destination.code}`,
    count: r.bookingCount,
  }))
)

const refreshAnalytics = () => {
  analyticsStore.fetchAll()
}

onMounted(() => {
  analyticsStore.fetchAll()
  socketService.onBookingUpdated(refreshAnalytics)
})

onBeforeUnmount(() => {
  socketService.off('booking:updated', refreshAnalytics)
})
</script>
