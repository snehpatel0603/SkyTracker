<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Price Alerts</h1>
        <p class="text-slate-500 mt-1">Get notified when flight prices drop to your target</p>
      </div>
      <BaseButton @click="showCreateModal = true">
        <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        New Alert
      </BaseButton>
    </div>

    <!-- Loading -->
    <div v-if="isLoading && !alerts.length" class="flex justify-center py-20">
      <LoadingSpinner size="lg" />
    </div>

    <template v-else>
      <!-- Status filters -->
      <div class="flex items-center gap-2 mb-6">
        <button
          v-for="tab in statusTabs"
          :key="tab.value"
          @click="activeTab = tab.value"
          :class="[
            'px-3 py-1.5 text-sm font-medium rounded-lg transition-colors',
            activeTab === tab.value
              ? 'bg-sky-100 text-sky-700'
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
          ]"
        >
          {{ tab.label }}
          <span class="ml-1 text-xs opacity-70">({{ tabCounts[tab.value] }})</span>
        </button>
        <!-- Polling indicator -->
        <div class="ml-auto flex items-center gap-1.5 text-xs text-slate-400">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Auto-refreshing
        </div>
      </div>

      <!-- Alert Cards -->
      <div v-if="filteredAlerts.length" class="space-y-4">
        <div
          v-for="alert in filteredAlerts"
          :key="alert._id"
          class="bg-white rounded-xl shadow-sm border border-slate-200 p-6"
        >
          <div class="flex flex-col sm:flex-row gap-4">
            <!-- Route & Status -->
            <div class="flex-1">
              <div class="flex items-center gap-3 mb-3">
                <span class="text-lg font-bold text-slate-900">
                  {{ alert.originCode }} → {{ alert.destinationCode }}
                </span>
                <BaseBadge :variant="alertStatusVariant(alert.status)">
                  {{ alertStatusLabel(alert.status) }}
                </BaseBadge>
              </div>

              <!-- Price comparison -->
              <div class="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <p class="text-xs text-slate-500 mb-0.5">Target Price</p>
                  <p class="text-xl font-bold text-emerald-600">{{ formatCurrency(alert.targetPrice) }}</p>
                </div>
                <div>
                  <p class="text-xs text-slate-500 mb-0.5">Current Price</p>
                  <p
                    class="text-xl font-bold"
                    :class="alert.currentPrice && alert.currentPrice <= alert.targetPrice ? 'text-emerald-600' : 'text-slate-900'"
                  >
                    {{ alert.currentPrice ? formatCurrency(alert.currentPrice) : 'N/A' }}
                  </p>
                </div>
              </div>

              <!-- Price progress bar -->
              <div v-if="alert.currentPrice" class="mb-3">
                <div class="flex items-center justify-between text-xs text-slate-500 mb-1">
                  <span>{{ pricePercentText(alert) }}</span>
                  <span>Expires {{ formatDate(alert.expiresAt) }}</span>
                </div>
                <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all duration-500"
                    :class="alert.currentPrice <= alert.targetPrice ? 'bg-emerald-500' : 'bg-sky-500'"
                    :style="{ width: `${Math.min(100, (alert.targetPrice / alert.currentPrice) * 100)}%` }"
                  />
                </div>
              </div>

              <p class="text-xs text-slate-400">
                Created {{ formatDate(alert.createdAt) }}
                <span v-if="alert.triggeredAt"> · Triggered {{ formatDate(alert.triggeredAt) }}</span>
              </p>
            </div>

            <!-- Sparkline -->
            <div class="w-full sm:w-48 flex flex-col items-center justify-center">
              <p class="text-xs text-slate-500 mb-1">Price History</p>
              <SparkLine
                v-if="alert.priceHistory && alert.priceHistory.length > 1"
                :data="alert.priceHistory"
                :target="alert.targetPrice"
                :width="180"
                :height="60"
              />
              <p v-else class="text-xs text-slate-400 italic">Not enough data</p>
            </div>

            <!-- Delete -->
            <div class="flex sm:flex-col items-center justify-end gap-2">
              <button
                @click="handleDelete(alert._id)"
                class="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete alert"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <EmptyState
        v-else
        title="No alerts found"
        :description="activeTab === 'all' ? 'Set up a price alert to get notified when prices drop.' : `No ${activeTab} alerts.`"
        :actionText="activeTab === 'all' ? 'Create Alert' : ''"
        @action="showCreateModal = true"
      />
    </template>

    <!-- Create Alert Modal -->
    <BaseModal v-model="showCreateModal" title="Set Price Alert" size="md">
      <form @submit.prevent="handleCreate" class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseSelect
            v-model="createForm.route"
            label="Route"
            :options="routeOptions"
            placeholder="Select route"
          />
          <BaseInput
            v-model="createForm.targetPrice"
            label="Target Price ($)"
            type="number"
            placeholder="200"
          />
        </div>
        <BaseInput
          v-model="createForm.expiresAt"
          label="Alert Expires"
          type="date"
        />
        <div v-if="selectedRouteInfo" class="p-3 bg-sky-50 rounded-lg text-sm">
          <p class="text-slate-600">
            Current lowest price: <strong class="text-sky-700">{{ formatCurrency(selectedRouteInfo.minPrice) }}</strong>
          </p>
        </div>
      </form>
      <template #footer>
        <div class="flex justify-end gap-3">
          <BaseButton variant="secondary" @click="showCreateModal = false">Cancel</BaseButton>
          <BaseButton :loading="isCreating" @click="handleCreate">Create Alert</BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useToast } from 'vue-toastification'
import priceAlertService from '@/services/priceAlertService'
import { formatCurrency, formatDate } from '@/utils/formatters'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseBadge from '@/components/common/BaseBadge.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import SparkLine from '@/components/dashboard/SparkLine.vue'

const toast = useToast()

const alerts = ref([])
const availableRoutes = ref([])
const isLoading = ref(true)
const isCreating = ref(false)
const showCreateModal = ref(false)
const activeTab = ref('all')

let pollInterval = null

const statusTabs = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'triggered', label: 'Triggered' },
  { value: 'expired', label: 'Expired' },
]

const tabCounts = computed(() => {
  const counts = { all: alerts.value.length, active: 0, triggered: 0, expired: 0 }
  alerts.value.forEach((a) => { counts[a.status]++ })
  return counts
})

const filteredAlerts = computed(() => {
  if (activeTab.value === 'all') return alerts.value
  return alerts.value.filter((a) => a.status === activeTab.value)
})

const routeOptions = computed(() =>
  availableRoutes.value.map((r) => ({
    value: `${r.originCode}-${r.destinationCode}`,
    label: `${r.originCode} → ${r.destinationCode} (from ${formatCurrency(r.minPrice)})`,
  }))
)

const selectedRouteInfo = computed(() => {
  if (!createForm.route) return null
  const [origin, dest] = createForm.route.split('-')
  return availableRoutes.value.find(
    (r) => r.originCode === origin && r.destinationCode === dest
  )
})

const createForm = reactive({
  route: '',
  targetPrice: '',
  expiresAt: '',
})

const alertStatusVariant = (status) => {
  return { active: 'info', triggered: 'success', expired: 'neutral' }[status] || 'neutral'
}

const alertStatusLabel = (status) => {
  return { active: 'Active', triggered: 'Triggered!', expired: 'Expired' }[status] || status
}

const pricePercentText = (alert) => {
  if (!alert.currentPrice) return ''
  const diff = alert.currentPrice - alert.targetPrice
  if (diff <= 0) return 'Target reached!'
  return `$${Math.round(diff)} above target`
}

const fetchAlerts = async () => {
  try {
    const { data } = await priceAlertService.getAlerts()
    alerts.value = data.data
  } catch {
    // Silently fail on poll
  }
}

const fetchRoutes = async () => {
  try {
    const { data } = await priceAlertService.getAvailableRoutes()
    availableRoutes.value = data.data
  } catch {
    availableRoutes.value = []
  }
}

const handleCreate = async () => {
  if (!createForm.route || !createForm.targetPrice || !createForm.expiresAt) {
    toast.error('Please fill in all fields')
    return
  }
  const [originCode, destinationCode] = createForm.route.split('-')
  isCreating.value = true
  try {
    await priceAlertService.createAlert({
      originCode,
      destinationCode,
      targetPrice: Number(createForm.targetPrice),
      expiresAt: new Date(createForm.expiresAt).toISOString(),
    })
    toast.success('Price alert created!')
    showCreateModal.value = false
    createForm.route = ''
    createForm.targetPrice = ''
    createForm.expiresAt = ''
    await fetchAlerts()
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to create alert')
  } finally {
    isCreating.value = false
  }
}

const handleDelete = async (id) => {
  try {
    await priceAlertService.deleteAlert(id)
    alerts.value = alerts.value.filter((a) => a._id !== id)
    toast.success('Alert deleted')
  } catch (err) {
    toast.error('Failed to delete alert')
  }
}

onMounted(async () => {
  await Promise.all([fetchAlerts(), fetchRoutes()])
  isLoading.value = false

  // Poll for updates every 30 seconds
  pollInterval = setInterval(fetchAlerts, 30000)
})

onUnmounted(() => {
  if (pollInterval) clearInterval(pollInterval)
})
</script>
