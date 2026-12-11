<template>
  <section class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
    <header class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="font-serif text-3xl tracking-tight text-slate-950 sm:text-4xl">My demo bookings</h1>
        <p class="mt-2 text-sm text-slate-600">Sample itineraries for {{ store.account?.name }}, saved in this browser.</p>
      </div>
      <RouterLink
        :to="{ name: 'flights' }"
        class="inline-flex rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
      >
        Find flights
      </RouterLink>
    </header>

    <p class="sr-only" role="status">{{ announcement }}</p>

    <div v-if="!store.myBookings.length" class="rounded-3xl border border-slate-200 bg-white">
      <EmptyState
        title="No demo bookings yet"
        description="Select a sample flight to reserve an itinerary and view it here."
      />
    </div>

    <ul v-else class="space-y-4" aria-label="Your demo itineraries">
      <li v-for="booking in store.myBookings" :key="booking.reference">
        <article class="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <header class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p class="font-mono text-xs font-medium tracking-wide text-slate-600">{{ booking.reference }}</p>
              <h2 class="mt-1 text-xl font-semibold text-slate-950">{{ booking.origin }} → {{ booking.destination }}</h2>
              <p class="mt-1 text-sm text-slate-600">{{ booking.airline }} · {{ booking.flightNumber }}</p>
            </div>
            <BaseBadge :variant="booking.status === 'confirmed' ? 'success' : 'neutral'">
              {{ getStatusLabel(booking.status) }}
            </BaseBadge>
          </header>
          <dl class="mt-5 grid gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt class="text-slate-500">Departure</dt>
              <dd class="mt-0.5 font-semibold text-slate-950">{{ formatDateTime(booking.departureTime) }}</dd>
            </div>
            <div>
              <dt class="text-slate-500">Cabin</dt>
              <dd class="mt-0.5 font-semibold text-slate-950">{{ cabinLabels[booking.seatClass] }}</dd>
            </div>
            <div>
              <dt class="text-slate-500">Travelers</dt>
              <dd class="mt-0.5 font-semibold text-slate-950">{{ booking.travelers }}</dd>
            </div>
            <div>
              <dt class="text-slate-500">Demo fare</dt>
              <dd class="mt-0.5 font-semibold text-slate-950">{{ formatCurrency(booking.total) }}</dd>
            </div>
          </dl>
          <div v-if="booking.status === 'confirmed'" class="mt-5 flex flex-wrap items-center gap-3">
            <button
              v-if="pendingCancellation !== booking.reference"
              type="button"
              :aria-label="`Cancel booking ${booking.reference}`"
              class="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              @click="pendingCancellation = booking.reference"
            >
              Cancel booking
            </button>
            <template v-else>
              <p class="basis-full text-sm text-slate-700">Cancel this demo itinerary?</p>
              <button
                type="button"
                class="rounded-xl bg-rose-700 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                @click="cancelBooking(booking.reference)"
              >
                Confirm cancellation
              </button>
              <button
                type="button"
                class="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                @click="pendingCancellation = null"
              >
                Keep booking
              </button>
            </template>
          </div>
        </article>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import BaseBadge from '@/components/common/BaseBadge.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { cabinLabels } from '@/utils/flightSearch'
import { formatCurrency, formatDateTime, getStatusLabel } from '@/utils/formatters'
import { useDemoStore } from './store.js'

const store = useDemoStore()
const pendingCancellation = ref(null)
const announcement = ref('')

function cancelBooking(reference) {
  announcement.value = store.cancelBooking(reference)
    ? `Booking ${reference} cancelled.`
    : 'This booking could not be cancelled.'
  pendingCancellation.value = null
}
</script>
