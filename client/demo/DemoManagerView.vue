<template>
  <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
    <header class="flex flex-wrap items-end justify-between gap-5">
      <div class="max-w-2xl">
        <h1 class="font-serif text-4xl tracking-tight text-slate-950 sm:text-5xl">Manager dashboard</h1>
        <p class="mt-3 leading-7 text-slate-600">
          Review fictional reservations and the bookings created in this browser.
        </p>
      </div>
      <RouterLink
        :to="{ name: 'demo-account' }"
        class="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 hover:border-sky-300 hover:bg-sky-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700"
      >
        Switch demo account
      </RouterLink>
    </header>

    <dl class="mt-8 grid gap-3 sm:grid-cols-3">
      <div class="rounded-2xl bg-slate-950 p-5 text-white sm:p-6">
        <dt class="text-sm font-medium text-sky-200">Confirmed bookings</dt>
        <dd class="mt-2 text-3xl font-semibold">{{ confirmedBookings.length }}</dd>
      </div>
      <div class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <dt class="text-sm font-medium text-slate-600">Seats reserved</dt>
        <dd class="mt-2 text-3xl font-semibold text-slate-950">{{ seatsReserved }}</dd>
      </div>
      <div class="rounded-2xl border border-amber-100 bg-amber-50 p-5 sm:p-6">
        <dt class="text-sm font-medium text-amber-900">Demo sales</dt>
        <dd class="mt-2 text-3xl font-semibold text-slate-950">{{ formatCurrency(demoSales) }}</dd>
      </div>
    </dl>

    <section aria-labelledby="manager-bookings" class="mt-8 rounded-3xl border border-white/80 bg-white/90 shadow-sm">
      <div class="flex flex-wrap items-end justify-between gap-4 px-5 py-5 sm:px-6">
        <div>
          <h2 id="manager-bookings" class="text-xl font-semibold text-slate-950">Bookings</h2>
          <p aria-live="polite" class="mt-1 text-sm text-slate-600">
            {{ filteredBookings.length }} of {{ store.bookings.length }} shown
          </p>
        </div>
        <div class="grid w-full gap-3 sm:w-auto sm:grid-cols-[minmax(14rem,20rem)_9rem]">
          <label class="grid gap-1.5 text-sm font-medium text-slate-700">
            Search bookings
            <input
              v-model.trim="search"
              type="search"
              placeholder="Reference, profile, or flight"
              class="min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-950 placeholder:text-slate-500 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-700/20"
            />
          </label>
          <label class="grid gap-1.5 text-sm font-medium text-slate-700">
            Status
            <select
              v-model="status"
              class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-950 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-700/20"
            >
              <option value="">All statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
        </div>
      </div>

      <div v-if="filteredBookings.length">
        <table class="w-full table-fixed border-t border-slate-200 text-left text-xs sm:table-auto sm:text-sm">
          <caption class="sr-only">Fictional and browser-local bookings</caption>
          <thead class="bg-slate-50 text-slate-600">
            <tr>
              <th scope="col" class="w-1/2 px-3 py-3 font-medium sm:w-auto sm:px-6">Booking</th>
              <th scope="col" class="hidden px-3 py-3 font-medium sm:table-cell">Route</th>
              <th scope="col" class="hidden px-3 py-3 font-medium sm:table-cell">Travelers</th>
              <th scope="col" class="px-2 py-3 font-medium sm:px-3">Status</th>
              <th scope="col" class="px-3 py-3 text-right font-medium sm:px-6">Total</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            <tr v-for="booking in filteredBookings" :key="booking.reference">
              <th scope="row" class="px-3 py-4 font-semibold text-slate-950 [overflow-wrap:anywhere] sm:px-6">
                {{ booking.reference }}
                <span class="mt-1 block font-normal text-slate-600">{{ booking.accountName }}</span>
                <span class="mt-1 block font-normal text-slate-600 sm:hidden">
                  {{ airport(booking.origin) }} → {{ airport(booking.destination) }} · {{ booking.travelers }} seats
                </span>
              </th>
              <td class="hidden px-3 py-4 sm:table-cell">
                <span class="whitespace-nowrap font-medium text-slate-950">{{ airport(booking.origin) }} → {{ airport(booking.destination) }}</span>
                <span class="mt-1 block text-slate-600">{{ booking.flightNumber }} · {{ formatDate(booking.departureTime) }}</span>
              </td>
              <td class="hidden px-3 py-4 text-slate-700 sm:table-cell">{{ booking.travelers }}</td>
              <td class="px-2 py-4 sm:px-3">
                <BaseBadge :variant="getStatusColor(bookingStatus(booking))">
                  {{ getStatusLabel(bookingStatus(booking)) }}
                </BaseBadge>
              </td>
              <td class="px-3 py-4 text-right font-medium tabular-nums text-slate-950 sm:px-6">
                {{ formatCurrency(booking.total) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="border-t border-slate-200 px-5 py-10 text-center text-sm text-slate-600">
        No bookings match those filters.
      </p>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import BaseBadge from '@/components/common/BaseBadge.vue'
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from '@/utils/formatters'
import { useDemoStore } from './store.js'

const store = useDemoStore()
const search = ref('')
const status = ref('')

function bookingStatus(booking) {
  const value = booking.status.toLowerCase()
  return value === 'canceled' ? 'cancelled' : value
}

function airport(value) {
  return typeof value === 'string' ? value : value?.code || '—'
}

const confirmedBookings = computed(() =>
  store.bookings.filter(booking => bookingStatus(booking) === 'confirmed')
)
const seatsReserved = computed(() =>
  confirmedBookings.value.reduce((sum, booking) => sum + booking.travelers, 0)
)
const demoSales = computed(() =>
  confirmedBookings.value.reduce((sum, booking) => sum + booking.total, 0)
)
const filteredBookings = computed(() => {
  const query = search.value.toLowerCase()

  return store.bookings
    .filter(booking => {
      if (status.value && bookingStatus(booking) !== status.value) return false
      const text = [
        booking.reference,
        booking.accountName,
        booking.airline,
        booking.flightNumber,
        airport(booking.origin),
        airport(booking.destination),
      ].join(' ').toLowerCase()
      return text.includes(query)
    })
    .sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt))
})
</script>
