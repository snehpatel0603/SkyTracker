<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <button
          type="button"
          class="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-sky-700"
          @click="router.push('/dashboard')"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          Back to dashboard
        </button>
        <p class="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">Admin finance</p>
        <h1 class="mt-2 text-3xl font-semibold text-slate-950">Revenue ledger</h1>
        <p class="mt-2 max-w-2xl text-sm text-slate-500">
          Track every mock payment, who made it, and which cancelled bookings are now marked as refunds.
        </p>
      </div>
      <div class="flex flex-wrap gap-3">
        <BaseSelect v-model="statusFilter" label="View" :options="statusOptions" />
        <BaseInput v-model="searchQuery" label="Search" placeholder="User, email, booking, flight" />
      </div>
    </div>

    <div v-if="isLoading" class="flex justify-center py-20">
      <LoadingSpinner size="lg" />
    </div>

    <template v-else>
      <div class="mb-6 grid gap-4 md:grid-cols-3">
        <article class="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm">
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Collected</p>
          <p class="mt-3 text-3xl font-semibold text-emerald-700">{{ formatCurrency(totals.collected || 0) }}</p>
          <p class="mt-2 text-sm text-slate-500">{{ totals.paymentCount || 0 }} paid booking{{ totals.paymentCount === 1 ? '' : 's' }}</p>
        </article>
        <article class="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm">
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Refunded</p>
          <p class="mt-3 text-3xl font-semibold text-red-600">{{ formatCurrency(totals.refunded || 0) }}</p>
          <p class="mt-2 text-sm text-slate-500">{{ totals.refundCount || 0 }} refund{{ totals.refundCount === 1 ? '' : 's' }}</p>
        </article>
        <article class="rounded-[1.75rem] border border-slate-200 bg-slate-950 p-5 text-white shadow-sm">
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-sky-200">Gross activity</p>
          <p class="mt-3 text-3xl font-semibold">{{ formatCurrency(totals.gross || 0) }}</p>
          <p class="mt-2 text-sm text-slate-300">Payments plus refunded transactions</p>
        </article>
      </div>

      <div v-if="filteredPayments.length" class="space-y-4">
        <article
          v-for="payment in filteredPayments"
          :key="payment._id"
          class="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm"
        >
          <div class="grid gap-5 p-5 lg:grid-cols-[0.9fr_1.1fr_auto] lg:items-center">
            <div class="flex items-start gap-4">
              <div
                class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-base font-semibold text-white"
                :class="isRefund(payment) ? 'bg-red-500' : 'bg-emerald-600'"
              >
                {{ initialsFor(payment.user?.name) }}
              </div>
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <p class="text-lg font-semibold text-slate-950">{{ payment.user?.name || 'Unknown user' }}</p>
                  <BaseBadge :variant="isRefund(payment) ? 'danger' : 'success'">
                    {{ isRefund(payment) ? 'Refunded' : 'Paid' }}
                  </BaseBadge>
                </div>
                <p class="mt-1 text-sm text-slate-500">{{ payment.user?.email || payment.contactEmail }}</p>
                <p class="mt-2 font-mono text-sm font-semibold text-sky-700">{{ payment.bookingReference }}</p>
              </div>
            </div>

            <div class="grid gap-3 sm:grid-cols-3">
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Flight</p>
                <p class="mt-2 font-semibold text-slate-950">{{ payment.flight?.flightNumber || 'N/A' }}</p>
                <p class="mt-1 text-xs text-slate-500">{{ payment.flight?.origin?.code }} to {{ payment.flight?.destination?.code }}</p>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ isRefund(payment) ? 'Refunded on' : 'Paid on' }}</p>
                <p class="mt-2 font-semibold text-slate-950">{{ formatDateTime(isRefund(payment) ? payment.refundedAt : payment.paidAt) }}</p>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Method</p>
                <p class="mt-2 font-semibold text-slate-950">{{ paymentMethodLabel(payment) }}</p>
                <p class="mt-1 text-xs text-slate-500 capitalize">{{ payment.seatClass }} · {{ payment.passengers?.length || 0 }} passenger{{ payment.passengers?.length === 1 ? '' : 's' }}</p>
              </div>
            </div>

            <div class="text-left lg:text-right">
              <p class="text-xs uppercase tracking-[0.18em]" :class="isRefund(payment) ? 'text-red-400' : 'text-emerald-500'">
                {{ isRefund(payment) ? 'Refund amount' : 'Amount paid' }}
              </p>
              <p class="mt-2 text-2xl font-semibold" :class="isRefund(payment) ? 'text-red-600' : 'text-slate-950'">
                {{ isRefund(payment) ? '-' : '' }}{{ formatCurrency(payment.totalPrice) }}
              </p>
              <BaseButton class="mt-4" size="sm" variant="secondary" @click="router.push(`/bookings/${payment._id}`)">
                Details
              </BaseButton>
            </div>
          </div>
        </article>
      </div>

      <EmptyState
        v-else
        title="No payment activity"
        description="No payments or refunds match the current filter."
      />
    </template>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import analyticsService from '@/services/analyticsService'
import socketService from '@/services/socketService'
import { formatCurrency, formatDateTime } from '@/utils/formatters'
import BaseBadge from '@/components/common/BaseBadge.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const router = useRouter()
const isLoading = ref(false)
const payments = ref([])
const totals = ref({})
const searchQuery = ref('')
const statusFilter = ref('all')

const statusOptions = [
  { value: 'all', label: 'All activity' },
  { value: 'paid', label: 'Paid only' },
  { value: 'refunded', label: 'Refunds only' },
]

const isRefund = (payment) => payment.status === 'cancelled' || payment.paymentStatus === 'refunded'

const filteredPayments = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return payments.value.filter((payment) => {
    if (statusFilter.value === 'paid' && isRefund(payment)) return false
    if (statusFilter.value === 'refunded' && !isRefund(payment)) return false
    if (!query) return true

    const haystack = [
      payment.bookingReference,
      payment.user?.name,
      payment.user?.email,
      payment.contactEmail,
      payment.flight?.flightNumber,
      payment.flight?.airline,
      payment.flight?.origin?.code,
      payment.flight?.destination?.code,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return haystack.includes(query)
  })
})

const initialsFor = (name = '') =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '??'

const paymentMethodLabel = (payment) =>
  payment.paymentMethod === 'card'
    ? `Card ending ${payment.cardLast4 || '4242'}`
    : 'PayPal'

const fetchLedger = async () => {
  isLoading.value = true
  try {
    const { data } = await analyticsService.getPayments()
    payments.value = data.data.payments
    totals.value = data.data.totals
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchLedger()
  socketService.onBookingUpdated(fetchLedger)
})

onBeforeUnmount(() => {
  socketService.off('booking:updated', fetchLedger)
})
</script>
