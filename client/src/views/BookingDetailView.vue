<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div v-if="bookingsStore.isLoading" class="flex justify-center py-20">
      <LoadingSpinner size="lg" />
    </div>

    <template v-else-if="booking">
      <button @click="router.push('/bookings')" class="mb-6 flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        Back to bookings
      </button>

      <div class="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">Destination information</p>
            <h1 class="mt-2 text-3xl font-semibold text-slate-950">
              {{ booking.flight.destination.city }} ({{ booking.flight.destination.code }})
            </h1>
            <p class="mt-2 text-sm text-slate-500">
              {{ booking.flight.origin.city }} to {{ booking.flight.destination.city }} · {{ booking.flight.flightNumber }} · {{ formatDate(booking.flight.departureTime) }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <BaseBadge :variant="getStatusColor(booking.status)">{{ getStatusLabel(booking.status) }}</BaseBadge>
            <span class="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">{{ booking.bookingReference }}</span>
            <button
              type="button"
              class="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-sky-200 hover:text-sky-700"
              @click="openBookingPdf"
            >
              View PDF
            </button>
            <BaseButton
              v-if="booking.status === 'confirmed'"
              variant="danger"
              size="sm"
              :loading="isCancelling"
              @click="handleCancel"
            >
              Cancel Booking
            </BaseButton>
          </div>
        </div>
      </div>

      <div class="mt-6 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div class="space-y-6">
          <div class="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">Booking details</p>
            <div class="mt-4 grid gap-4 sm:grid-cols-2">
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Cabin</p>
                <p class="mt-2 text-base font-semibold text-slate-900 capitalize">{{ booking.seatClass }}</p>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Total paid</p>
                <p class="mt-2 text-base font-semibold text-sky-700">{{ formatCurrency(booking.totalPrice) }}</p>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Aircraft</p>
                <p class="mt-2 text-base font-semibold text-slate-900">{{ booking.flight.aircraft }}</p>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Account email</p>
                <p class="mt-2 text-base font-semibold text-slate-900">{{ booking.contactEmail }}</p>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Payment</p>
                <p class="mt-2 text-base font-semibold text-slate-900">{{ paymentLabel }}</p>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Baggage</p>
                <p class="mt-2 text-base font-semibold text-slate-900">{{ baggageLabel }}</p>
              </div>
            </div>
            <div class="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Booking PDF</p>
                  <p class="mt-2 text-sm text-slate-600">Open the generated itinerary and confirmation file for this booking.</p>
                </div>
                <button
                  type="button"
                  class="inline-flex items-center justify-center rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                  @click="openBookingPdf"
                >
                  Open itinerary PDF
                </button>
              </div>
            </div>
          </div>

          <div class="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between gap-3">
              <div>
                <p class="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">Weather widget</p>
                <h3 class="mt-2 text-xl font-semibold text-slate-950">5-day forecast</h3>
              </div>
              <span class="text-xs text-slate-500">{{ weatherSourceLabel }}</span>
            </div>
            <div v-if="(destinationInfo?.weather || []).length" class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div
                v-for="day in destinationInfo?.weather || []"
                :key="day.date"
                class="rounded-2xl bg-slate-50 p-4 text-center"
              >
                <p class="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">{{ day.label }}</p>
                <div class="mx-auto mt-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-sky-600">
                  <span v-html="weatherIcon(day.icon)" />
                </div>
                <p class="mt-3 text-lg font-semibold text-slate-900">{{ day.temperature }}°C</p>
                <p class="mt-1 text-xs text-slate-500 capitalize">{{ day.description }}</p>
              </div>
            </div>
            <p v-else class="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
              Weather data is temporarily unavailable for this destination.
            </p>
          </div>

        </div>

        <div class="space-y-6">
          <PriceHeatmap :data="destinationInfo?.bestTimeToFly || []" />

          <div class="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between gap-3">
              <div>
                <p class="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">Destination profile</p>
                <h3 class="mt-2 text-xl font-semibold text-slate-950">{{ destinationInfo?.airport?.city || booking.flight.destination.city }}</h3>
              </div>
              <span class="text-xs text-slate-500">{{ destinationInfo?.airport?.code || booking.flight.destination.code }}</span>
            </div>
            <div class="mt-5 grid gap-4 sm:grid-cols-2">
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Airport</p>
                <p class="mt-2 text-base font-semibold text-slate-900">
                  {{ destinationInfo?.airport?.city || booking.flight.destination.city }} ({{ destinationInfo?.airport?.code || booking.flight.destination.code }})
                </p>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Country</p>
                <p class="mt-2 text-base font-semibold text-slate-900">{{ destinationInfo?.airport?.country || 'Unavailable' }}</p>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Local time zone</p>
                <p class="mt-2 text-base font-semibold text-slate-900">{{ localAirportTimezone }}</p>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Coordinates</p>
                <p class="mt-2 text-base font-semibold text-slate-900">{{ airportCoordinates }}</p>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Currency</p>
                <p class="mt-2 text-base font-semibold text-slate-900">{{ countryInfo.currency }}</p>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Languages</p>
                <p class="mt-2 text-base font-semibold text-slate-900">{{ countryInfo.languages }}</p>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Country time zones</p>
                <div class="mt-2 flex flex-wrap gap-2">
                  <span
                    v-for="timezone in timezoneList"
                    :key="timezone"
                    class="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 ring-1 ring-slate-200"
                  >
                    {{ timezone }}
                  </span>
                </div>
              </div>
              <div class="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Visa requirements</p>
                <p class="mt-2 text-sm font-semibold text-slate-900">{{ countryInfo.visaRequirements }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useBookingsStore } from '@/stores/bookings'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import BaseBadge from '@/components/common/BaseBadge.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import PriceHeatmap from '@/components/bookings/PriceHeatmap.vue'
import bookingService from '@/services/bookingService'
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from '@/utils/formatters'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const bookingsStore = useBookingsStore()
const isCancelling = ref(false)
const countryInfo = ref({
  currency: 'Unavailable',
  languages: 'Unavailable',
  timezones: 'Unavailable',
  visaRequirements: 'Check the destination embassy or consulate. REST Countries does not provide passport-specific visa rules.',
})

const booking = computed(() => bookingsStore.currentBooking)
const destinationInfo = computed(() => bookingsStore.destinationInfo)
const timezoneList = computed(() =>
  String(countryInfo.value.timezones || 'Unavailable')
    .split(',')
    .map((timezone) => timezone.trim())
    .filter(Boolean)
)
const weatherSourceLabel = computed(() => destinationInfo.value?.weather?.length ? 'Live forecast' : 'Weather unavailable')
const localAirportTimezone = computed(() => destinationInfo.value?.airport?.timezone || 'Unavailable')
const paymentLabel = computed(() => {
  if (!booking.value) return 'Unavailable'
  return booking.value.paymentMethod === 'card'
    ? `Card ending ${booking.value.cardLast4 || '4242'}`
    : 'PayPal'
})
const baggageLabel = computed(() => {
  const baggage = booking.value?.baggage
  if (!baggage) return '1 cabin bag'

  const parts = [
    `${baggage.cabinBags ?? 1} cabin bag${Number(baggage.cabinBags ?? 1) === 1 ? '' : 's'}`,
    `${baggage.checkedBags ?? 0} checked bag${Number(baggage.checkedBags ?? 0) === 1 ? '' : 's'}`,
  ]

  if (baggage.priorityBoarding) {
    parts.push('priority boarding')
  }

  return parts.join(' - ')
})
const airportCoordinates = computed(() => {
  const airport = destinationInfo.value?.airport
  if (!airport?.lat || !airport?.lng) return 'Unavailable'
  return `${airport.lat.toFixed(2)}, ${airport.lng.toFixed(2)}`
})

const weatherIcon = (iconCode) => {
  const iconMap = {
    '01d': '<svg viewBox="0 0 24 24" class="h-7 w-7"><circle cx="12" cy="12" r="4" fill="currentColor"/><g stroke="currentColor" stroke-width="1.8"><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/><path d="M4.9 4.9l2.2 2.2"/><path d="M16.9 16.9l2.2 2.2"/><path d="M4.9 19.1l2.2-2.2"/><path d="M16.9 7.1l2.2-2.2"/></g></svg>',
    '02d': '<svg viewBox="0 0 24 24" class="h-7 w-7"><circle cx="9" cy="9" r="3.5" fill="currentColor"/><path d="M8 18h8a3 3 0 000-6 4.5 4.5 0 00-8.7-1.4A3.5 3.5 0 008 18z" fill="currentColor" opacity="0.65"/></svg>',
    '09d': '<svg viewBox="0 0 24 24" class="h-7 w-7"><path d="M8 17h8a3 3 0 000-6 4.5 4.5 0 00-8.7-1.4A3.5 3.5 0 008 17z" fill="currentColor"/><path d="M9 19l-1 3M13 19l-1 3M17 19l-1 3" stroke="currentColor" stroke-width="1.8"/></svg>',
    '10d': '<svg viewBox="0 0 24 24" class="h-7 w-7"><path d="M8 15h8a3 3 0 000-6 4.5 4.5 0 00-8.7-1.4A3.5 3.5 0 008 15z" fill="currentColor"/><path d="M12 17l-1.5 4" stroke="currentColor" stroke-width="1.8"/><path d="M15 18l-1 3" stroke="currentColor" stroke-width="1.8"/></svg>',
  }

  return iconMap[iconCode] || iconMap['01d']
}

const loadCountryInfo = async () => {
  const countryName = destinationInfo.value?.airport?.country
  if (!countryName) return

  try {
    const response = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}?fullText=true`)
    const data = await response.json()
    const country = data?.[0]
    if (!country) return

    countryInfo.value = {
      currency: Object.values(country.currencies || {}).map((item) => `${item.name} (${item.symbol || ''})`).join(', ') || 'Unavailable',
      languages: Object.values(country.languages || {}).join(', ') || 'Unavailable',
      timezones: (country.timezones || []).join(', ') || 'Unavailable',
      visaRequirements: 'Check the destination embassy or consulate. REST Countries does not provide passport-specific visa rules.',
    }
  } catch {
    countryInfo.value = {
      currency: 'Unavailable',
      languages: 'Unavailable',
      timezones: 'Unavailable',
      visaRequirements: 'Check the destination embassy or consulate. REST Countries does not provide passport-specific visa rules.',
    }
  }
}

const handleCancel = async () => {
  if (!booking.value || booking.value.status !== 'confirmed') return

  isCancelling.value = true

  try {
    await bookingsStore.cancelBooking(booking.value._id)
    toast.success('Booking cancelled successfully')
  } catch (error) {
    toast.error(error.response?.data?.message || 'Failed to cancel booking')
  } finally {
    isCancelling.value = false
  }
}

const openBookingPdf = async () => {
  try {
    const response = await bookingService.getBookingPdf(route.params.id)
    const blobUrl = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }))
    window.open(blobUrl, '_blank', 'noopener,noreferrer')
    window.setTimeout(() => window.URL.revokeObjectURL(blobUrl), 60000)
  } catch (error) {
    toast.error(error.response?.data?.message || 'Failed to open booking PDF')
  }
}

onMounted(async () => {
  await bookingsStore.fetchBooking(route.params.id)
  await bookingsStore.fetchDestinationInfo(route.params.id)
  await loadCountryInfo()
})
</script>
