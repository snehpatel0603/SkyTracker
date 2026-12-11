<template>
  <section class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
    <RouterLink
      :to="searchRoute"
      class="inline-flex items-center gap-2 text-sm font-semibold text-sky-800 hover:text-sky-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600"
    >
      <span aria-hidden="true">←</span> Back to flight results
    </RouterLink>

    <div
      v-if="confirmation"
      ref="receipt"
      tabindex="-1"
      class="mt-6 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 focus:outline-none sm:p-8"
    >
      <BaseBadge variant="success">Confirmed</BaseBadge>
      <h1 class="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Demo booking confirmed</h1>
      <p class="mt-2 text-sm leading-6 text-slate-700">
        Your itinerary for {{ confirmation.origin }} to {{ confirmation.destination }} is saved in this browser.
      </p>
      <p class="mt-4 text-sm font-medium text-slate-700">
        Booking reference <strong class="ml-2 rounded-md bg-white px-2 py-1 font-mono text-slate-950">{{ confirmation.reference }}</strong>
      </p>
      <RouterLink
        :to="{ name: 'demo-bookings' }"
        class="mt-6 inline-flex rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
      >
        View my bookings
      </RouterLink>
    </div>

    <div v-else-if="!flight" class="mt-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
      <h1 class="text-3xl font-semibold tracking-tight text-slate-950">Flight unavailable</h1>
      <p class="mt-2 text-sm text-slate-600">Choose a flight from the sample schedule to start a demo booking.</p>
    </div>

    <template v-else>
      <header class="my-6">
        <h1 class="font-serif text-3xl tracking-tight text-slate-950 sm:text-4xl">Review your demo booking</h1>
        <p class="mt-2 text-sm text-slate-600">Travelers are simulated and your itinerary stays in this browser.</p>
      </header>

      <div class="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <div class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 class="text-lg font-semibold text-slate-950">{{ flight.airline }} · {{ flight.flightNumber }}</h2>
          <div class="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-50 p-4">
            <div>
              <p class="text-3xl font-semibold tracking-tight text-slate-950">{{ flight.origin.code }}</p>
              <p class="mt-1 text-sm text-slate-600">{{ flight.origin.city }}</p>
            </div>
            <span aria-label="to" class="text-xl text-sky-700">→</span>
            <div class="text-right">
              <p class="text-3xl font-semibold tracking-tight text-slate-950">{{ flight.destination.code }}</p>
              <p class="mt-1 text-sm text-slate-600">{{ flight.destination.city }}</p>
            </div>
          </div>
          <dl class="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt class="text-slate-500">Departure</dt>
              <dd class="mt-0.5 font-semibold text-slate-950">{{ formatDateTime(flight.departureTime) }}</dd>
            </div>
            <div>
              <dt class="text-slate-500">Cabin</dt>
              <dd class="mt-0.5 font-semibold text-slate-950">{{ cabinLabels[seatClass] }}</dd>
            </div>
            <div>
              <dt class="text-slate-500">Travelers</dt>
              <dd class="mt-0.5 font-semibold text-slate-950">{{ travelers }}</dd>
            </div>
            <div>
              <dt class="text-slate-500">Duration</dt>
              <dd class="mt-0.5 font-semibold text-slate-950">{{ formatDuration(flight.departureTime, flight.arrivalTime) }}</dd>
            </div>
          </dl>
        </div>

        <div class="rounded-3xl bg-slate-950 p-6 text-white shadow-sm">
          <h2 class="text-lg font-semibold">Simulated checkout</h2>
          <dl class="mt-5 space-y-3 text-sm">
            <div class="flex justify-between gap-4 text-slate-300">
              <dt>Fare per traveler</dt>
              <dd>{{ formatCurrency(fare) }}</dd>
            </div>
            <div class="flex justify-between gap-4 border-t border-white/15 pt-4">
              <dt class="font-semibold">Demo total</dt>
              <dd class="text-2xl font-semibold">{{ formatCurrency(total) }}</dd>
            </div>
          </dl>
          <p v-if="travelers > flight.availableSeats" class="mt-4 text-sm text-amber-200">
            Only {{ flight.availableSeats }} seats are available. Return to the results to choose another flight or update your search.
          </p>
          <p v-if="error" role="alert" class="mt-4 text-sm text-amber-200">{{ error }}</p>
          <button
            type="button"
            :disabled="travelers > flight.availableSeats"
            class="mt-5 w-full rounded-xl bg-sky-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
            @click="confirmBooking"
          >
            Confirm demo booking
          </button>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import BaseBadge from '@/components/common/BaseBadge.vue'
import { airportDisplay, cabinLabels, classMultipliers } from '@/utils/flightSearch'
import { formatCurrency, formatDateTime, formatDuration } from '@/utils/formatters'
import { findDemoFlight } from './flights.js'
import { useDemoStore } from './store.js'

const route = useRoute()
const store = useDemoStore()
const confirmation = ref(null)
const receipt = ref(null)
const error = ref('')

const flight = computed(() => findDemoFlight(route.params.flightNumber, route.query.date, store.bookings))
const seatClass = computed(() => Object.hasOwn(cabinLabels, route.query.cabinClass) ? route.query.cabinClass : 'economy')
const travelers = computed(() => {
  const count = Number(route.query.travelers)
  return Number.isInteger(count) && count >= 1 && count <= 6 ? count : 1
})
const fare = computed(() => (flight.value?.price ?? 0) * classMultipliers[seatClass.value])
const total = computed(() => fare.value * travelers.value)
const searchRoute = computed(() => {
  if (!flight.value) return { name: 'flights' }
  return {
    name: 'flights',
    query: {
      from: airportDisplay(flight.value.origin),
      to: airportDisplay(flight.value.destination),
      departureDate: flight.value.departureDate,
      cabinClass: seatClass.value,
      travelers: String(travelers.value),
    },
  }
})

watch(() => route.fullPath, () => {
  confirmation.value = null
  error.value = ''
})

async function confirmBooking() {
  if (!flight.value || confirmation.value || travelers.value > flight.value.availableSeats) return
  const { flightNumber, airline, origin, destination, departureTime } = flight.value
  const booking = store.createBooking({
    flightNumber,
    airline,
    origin: origin.code,
    destination: destination.code,
    departureTime,
    seatClass: seatClass.value,
    travelers: travelers.value,
    total: total.value,
  })

  if (!booking) {
    error.value = 'This booking could not be saved. Check that you are using a passenger account.'
    return
  }
  confirmation.value = booking
  await nextTick()
  receipt.value?.focus()
}
</script>
