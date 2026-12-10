<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">Admin</p>
        <h1 class="mt-2 text-3xl font-semibold text-slate-950">Active bookings</h1>
        <p class="mt-2 text-sm text-slate-500">See every current booking, the traveler account behind it, and the trip details in one place.</p>
      </div>
      <div class="flex flex-wrap gap-3">
        <div class="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-700">
          {{ activeBookings.length }} active booking{{ activeBookings.length === 1 ? '' : 's' }}
        </div>
        <div class="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-700">
          {{ filteredBookings.length }} shown
        </div>
      </div>
    </div>

    <div class="mb-6 grid gap-4 lg:grid-cols-[1fr_220px]">
      <BaseInput v-model="searchQuery" label="Search" placeholder="Traveler, email, booking ref, flight, or airport" />
      <BaseSelect v-model="statusFilter" label="Status" :options="statusOptions" />
    </div>

    <div v-if="bookingsStore.isLoading" class="flex justify-center py-20">
      <LoadingSpinner size="lg" />
    </div>

    <template v-else>
      <div v-if="filteredBookings.length" class="space-y-4">
        <article
          v-for="booking in filteredBookings"
          :key="booking._id"
          class="rounded-[1.8rem] border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div class="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <div class="rounded-[1.5rem] bg-slate-50 p-5">
              <div class="flex items-start justify-between gap-4">
                <div class="flex items-center gap-4">
                  <div class="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-sky-700 text-base font-semibold text-white">
                    {{ initialsFor(booking.user?.name) }}
                  </div>
                  <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">Booked by</p>
                    <p class="mt-1 text-lg font-semibold text-slate-950">{{ booking.user?.name || 'Unknown user' }}</p>
                    <p class="text-sm text-slate-500">{{ booking.user?.email || 'No email available' }}</p>
                  </div>
                </div>
                <BaseBadge :variant="getStatusColor(booking.status)">
                  {{ getStatusLabel(booking.status) }}
                </BaseBadge>
              </div>

              <div class="mt-5 grid gap-3 sm:grid-cols-2">
                <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                  <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Booking reference</p>
                  <p class="mt-2 font-mono text-base font-semibold text-slate-950">{{ booking.bookingReference }}</p>
                </div>
                <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                  <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Contact email</p>
                  <p class="mt-2 text-base font-semibold text-slate-950">{{ booking.contactEmail }}</p>
                </div>
                <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                  <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Passengers</p>
                  <p class="mt-2 text-base font-semibold text-slate-950">{{ booking.passengers?.length || 0 }}</p>
                </div>
                <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                  <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Total paid</p>
                  <p class="mt-2 text-base font-semibold text-slate-950">{{ formatCurrency(booking.totalPrice) }}</p>
                </div>
                <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                  <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Payment</p>
                  <p class="mt-2 text-base font-semibold text-slate-950">{{ paymentLabel(booking) }}</p>
                </div>
                <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                  <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Baggage</p>
                  <p class="mt-2 text-base font-semibold text-slate-950">{{ baggageLabel(booking) }}</p>
                </div>
              </div>
            </div>

            <div class="flex flex-col justify-between rounded-[1.5rem] border border-slate-200 p-5">
              <div>
                <div class="flex items-center justify-between gap-4">
                  <div>
                    <p class="text-sm font-medium text-slate-500">{{ booking.flight?.airline }}</p>
                    <h2 class="mt-1 text-2xl font-semibold text-slate-950">{{ booking.flight?.flightNumber }}</h2>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <span class="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 capitalize">{{ booking.seatClass }}</span>
                    <span class="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">{{ booking.flight?.aircraft }}</span>
                  </div>
                </div>

                <div class="mt-5 flex items-center gap-4">
                  <div>
                    <p class="text-3xl font-semibold tracking-tight text-slate-950">{{ booking.flight?.origin?.code }}</p>
                    <p class="mt-1 text-sm text-slate-500">{{ booking.flight?.origin?.city }}</p>
                    <p class="mt-3 text-base font-semibold text-slate-900">{{ formatTime(booking.flight?.departureTime) }}</p>
                    <p class="text-sm text-slate-500">{{ formatDate(booking.flight?.departureTime) }}</p>
                  </div>

                  <div class="flex-1">
                    <div class="flex items-center gap-3">
                      <div class="h-px flex-1 bg-slate-200" />
                      <div class="flex h-10 w-10 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                        <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                        </svg>
                      </div>
                      <div class="h-px flex-1 bg-slate-200" />
                    </div>
                    <div class="mt-3 flex items-center justify-between text-sm text-slate-500">
                      <span>{{ formatDuration(booking.flight?.departureTime, booking.flight?.arrivalTime) }}</span>
                      <span>Nonstop</span>
                      <span>{{ booking.flight?.terminal || 'TBD' }} / {{ booking.flight?.gate || 'TBD' }}</span>
                    </div>
                  </div>

                  <div class="text-right">
                    <p class="text-3xl font-semibold tracking-tight text-slate-950">{{ booking.flight?.destination?.code }}</p>
                    <p class="mt-1 text-sm text-slate-500">{{ booking.flight?.destination?.city }}</p>
                    <p class="mt-3 text-base font-semibold text-slate-900">{{ formatTime(booking.flight?.arrivalTime) }}</p>
                    <p class="text-sm text-slate-500">{{ formatDate(booking.flight?.arrivalTime) }}</p>
                  </div>
                </div>
              </div>

              <div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="passenger in booking.passengers || []"
                    :key="`${booking._id}-${passenger.passportNumber}`"
                    class="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700"
                  >
                    {{ passenger.name }} · {{ passenger.seatNumber }}
                  </span>
                </div>
                <BaseButton size="sm" @click="router.push(`/bookings/${booking._id}`)">
                  View details
                </BaseButton>
              </div>
            </div>
          </div>
        </article>
      </div>

      <EmptyState
        v-else
        title="No active bookings"
        description="No current bookings matched your filters."
      />
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBookingsStore } from '@/stores/bookings'
import { formatCurrency, formatDate, formatDuration, formatTime, getStatusColor, getStatusLabel } from '@/utils/formatters'
import BaseBadge from '@/components/common/BaseBadge.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const router = useRouter()
const bookingsStore = useBookingsStore()
const searchQuery = ref('')
const statusFilter = ref('')

const statusOptions = [
  { value: '', label: 'All active statuses' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'checked-in', label: 'Checked In' },
]

const activeBookings = computed(() =>
  (bookingsStore.allBookings || []).filter((booking) => {
    return booking.status !== 'cancelled'
  })
)

const filteredBookings = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return activeBookings.value.filter((booking) => {
    const matchesStatus = !statusFilter.value || booking.status === statusFilter.value
    if (!matchesStatus) return false
    if (!query) return true

    const haystack = [
      booking.bookingReference,
      booking.contactEmail,
      booking.user?.name,
      booking.user?.email,
      booking.flight?.flightNumber,
      booking.flight?.airline,
      booking.flight?.origin?.code,
      booking.flight?.origin?.city,
      booking.flight?.destination?.code,
      booking.flight?.destination?.city,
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

const paymentLabel = (booking) =>
  booking.paymentMethod === 'card'
    ? `Card ending ${booking.cardLast4 || '4242'}`
    : 'PayPal'

const baggageLabel = (booking) => {
  const baggage = booking.baggage || {}
  const summary = [
    `${Number(baggage.cabinBags ?? 1)} cabin`,
    `${Number(baggage.checkedBags ?? 0)} checked`,
  ]

  if (baggage.priorityBoarding) {
    summary.push('priority')
  }

  return summary.join(' - ')
}

onMounted(() => {
  bookingsStore.fetchAllBookings()
})
</script>
