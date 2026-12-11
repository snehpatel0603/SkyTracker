<template>
  <div class="min-h-screen bg-[linear-gradient(180deg,#f6f1e7_0%,#efe7d8_20%,#fffaf3_44%,#f8fafc_100%)] text-slate-950">
    <section class="relative overflow-hidden text-white">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(14,116,144,0.12),_transparent_28%),radial-gradient(circle_at_82%_12%,_rgba(180,83,9,0.16),_transparent_24%),linear-gradient(180deg,_#082032_0%,_#11324a_100%)]" />
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div
          class="relative rounded-[2rem] border border-white/10 bg-white/8 p-5 backdrop-blur xl:p-6"
          :class="{ '[&_label]:text-slate-200': demo }"
        >
          <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.24em] text-sky-200">Search results</p>
              <h1 class="mt-2 font-serif text-4xl leading-tight text-white">{{ demo ? 'Compare sample flights.' : 'Refine the route and compare real flights.' }}</h1>
              <p class="mt-2 max-w-2xl text-sm text-slate-300">{{ searchSummary }}</p>
            </div>
            <button
              type="button"
              class="inline-flex items-center justify-center rounded-2xl border border-white/15 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10"
              @click="router.push('/')"
            >
              New search
            </button>
          </div>

          <div class="mt-6 grid gap-4 lg:grid-cols-[1fr_auto_1fr]">
            <div
              class="relative"
              @focusin="handleFieldFocus('from')"
              @focusout="scheduleSuggestionClose"
            >
              <BaseInput v-model="fromAirportQuery" label="From" placeholder="City or airport code" />
              <div v-if="showFromSuggestions" class="absolute z-20 mt-2 w-full overflow-hidden rounded-[1.35rem] border border-slate-200 bg-white text-slate-900 shadow-[0_18px_50px_rgba(15,23,42,0.14)]">
                <button
                  v-for="airport in fromSuggestions"
                  :key="airport.code"
                  type="button"
                  class="block w-full border-b border-slate-100 px-4 py-3 text-left last:border-b-0 hover:bg-sky-50"
                  @mousedown.prevent
                  @click="selectFromAirport(airport)"
                >
                  <span class="block text-sm font-semibold">{{ airport.city }} ({{ airport.code }})</span>
                  <span class="block text-xs text-slate-500">{{ airport.country }}</span>
                </button>
              </div>
            </div>
            <button
              type="button"
              aria-label="Swap origin and destination"
              class="mt-7 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-white transition hover:border-sky-300 hover:bg-white/15"
              @click="swapAirports"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M7 16h10M7 16l3 3m-3-3l3-3M17 8H7m10 0l-3-3m3 3l-3 3" />
              </svg>
            </button>
            <div
              class="relative"
              @focusin="handleFieldFocus('to')"
              @focusout="scheduleSuggestionClose"
            >
              <BaseInput v-model="toAirportQuery" label="To" placeholder="City or airport code" />
              <div v-if="showToSuggestions" class="absolute z-20 mt-2 w-full overflow-hidden rounded-[1.35rem] border border-slate-200 bg-white text-slate-900 shadow-[0_18px_50px_rgba(15,23,42,0.14)]">
                <button
                  v-for="airport in toSuggestions"
                  :key="airport.code"
                  type="button"
                  class="block w-full border-b border-slate-100 px-4 py-3 text-left last:border-b-0 hover:bg-sky-50"
                  @mousedown.prevent
                  @click="selectToAirport(airport)"
                >
                  <span class="block text-sm font-semibold">{{ airport.city }} ({{ airport.code }})</span>
                  <span class="block text-xs text-slate-500">{{ airport.country }}</span>
                </button>
              </div>
            </div>
          </div>

          <div class="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <BaseInput v-model="departureDate" type="date" label="Departure" />
            <BaseSelect v-model="travelers" label="Travelers" :options="travelerOptions" />
            <BaseSelect v-model="selectedClass" label="Cabin class" :options="classOptions" />
            <BaseSelect v-model="sortBy" label="Sort by" :options="sortOptions" />
            <BaseInput v-model="searchQuery" label="Search" placeholder="Flight no., city, or airport code" />
          </div>

          <div class="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-2">
            <BaseSelect v-model="airlineFilter" label="Airline" :options="airlineOptions" />
            <BaseInput v-model="maxPrice" type="number" label="Max fare" placeholder="Any budget" />
          </div>

          <div class="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              class="inline-flex items-center justify-center rounded-2xl border border-white/15 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10"
              @click="resetFilters"
            >
              Reset
            </button>
            <button
              type="button"
              class="inline-flex items-center justify-center rounded-2xl bg-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
              @click="applySearch"
            >
              Update search
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-5 flex flex-col gap-4 rounded-[1.75rem] border border-white/70 bg-white/86 p-5 shadow-sm backdrop-blur md:flex-row md:items-center md:justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">Matched flights</p>
          <h2 class="mt-2 text-2xl font-semibold text-slate-950" aria-live="polite">
            {{ filteredFlights.length }} {{ filteredFlights.length === 1 ? 'flight' : 'flights' }} found
          </h2>
          <p class="mt-1 text-sm text-slate-500">{{ searchSummary }}</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <span class="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">{{ travelers }} traveler{{ Number(travelers) > 1 ? 's' : '' }}</span>
          <span class="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">{{ cabinLabels[selectedClass] }}</span>
          <span class="rounded-full bg-sky-50 px-3 py-1.5 text-sm font-medium text-sky-700">From {{ cheapestFilteredFare }}</span>
        </div>
      </div>

      <div v-if="flightsStore.isLoading" class="flex justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>

      <template v-else>
        <div v-if="paginatedFlights.length" class="space-y-4">
          <article
            v-for="flight in paginatedFlights"
            :key="flight._id"
            class="group overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/92 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-lg"
          >
            <div class="border-b border-slate-100 bg-[linear-gradient(135deg,#fffaf0,#f8fafc)] px-5 py-4">
              <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div class="flex items-center gap-4">
                  <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
                    <span class="text-sm font-semibold">{{ airlineCode(flight.airline) }}</span>
                  </div>
                  <div>
                    <p class="text-sm font-medium text-slate-500">{{ flight.airline }}</p>
                    <div class="mt-1 flex flex-wrap items-center gap-2">
                      <h3 class="text-xl font-semibold text-slate-950">{{ flight.flightNumber }}</h3>
                      <BaseBadge :variant="getStatusColor(flight.status)">
                        {{ getStatusLabel(flight.status) }}
                      </BaseBadge>
                    </div>
                  </div>
                </div>
                <div class="flex flex-wrap items-center gap-2 text-sm">
                  <span class="rounded-full bg-white px-3 py-1.5 font-medium text-slate-600 ring-1 ring-slate-200">{{ flight.aircraft }}</span>
                  <span class="rounded-full bg-white px-3 py-1.5 font-medium text-slate-600 ring-1 ring-slate-200">{{ seatPitchLabel(flight.availableSeats) }}</span>
                </div>
              </div>
            </div>

            <div class="px-5 py-5">
              <div class="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
                <div>
                  <div class="flex items-center gap-4">
                    <div>
                      <p class="text-3xl font-semibold tracking-tight text-slate-950">{{ flight.origin.code }}</p>
                      <p class="mt-1 text-sm text-slate-500">{{ flight.origin.city }}</p>
                      <p class="mt-3 text-xl font-semibold text-slate-900">{{ formatTime(flight.departureTime) }}</p>
                      <p class="text-sm text-slate-500">{{ formatDate(flight.departureTime) }}</p>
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
                        <span>{{ formatDuration(flight.departureTime, flight.arrivalTime) }}</span>
                        <span>Nonstop</span>
                        <span>Gate {{ flight.gate || 'TBD' }}</span>
                      </div>
                    </div>

                    <div class="text-right">
                      <p class="text-3xl font-semibold tracking-tight text-slate-950">{{ flight.destination.code }}</p>
                      <p class="mt-1 text-sm text-slate-500">{{ flight.destination.city }}</p>
                      <p class="mt-3 text-xl font-semibold text-slate-900">{{ formatTime(flight.arrivalTime) }}</p>
                      <p class="text-sm text-slate-500">{{ formatDate(flight.arrivalTime) }}</p>
                    </div>
                  </div>

                  <div class="mt-5 flex flex-wrap gap-2">
                    <span class="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-600">Terminal {{ flight.terminal || 'TBD' }}</span>
                    <span class="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-600">{{ flight.availableSeats }} seats left</span>
                    <span class="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-600">{{ cabinLabels[selectedClass] }} fare</span>
                  </div>
                </div>

                <div class="flex flex-col justify-between rounded-[1.5rem] bg-slate-950 p-5 text-white">
                  <div>
                    <p class="text-xs uppercase tracking-[0.2em] text-sky-200">Selected cabin</p>
                    <p class="mt-2 text-2xl font-semibold">{{ cabinLabels[selectedClass] }}</p>
                    <p class="mt-2 text-sm leading-6 text-slate-300">{{ cabinDescriptions[selectedClass] }}</p>
                  </div>

                  <div class="mt-6">
                    <div class="flex items-end justify-between gap-3">
                      <div>
                        <p class="text-sm text-slate-300">Total for {{ travelers }} traveler{{ Number(travelers) > 1 ? 's' : '' }}</p>
                        <p class="mt-1 text-4xl font-semibold text-white">{{ cabinPrice(flight) }}</p>
                      </div>
                      <p class="text-sm text-sky-200">{{ perTravelerPrice(flight) }} each</p>
                    </div>
                    <button
                      v-if="!demo"
                      type="button"
                      class="mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-sky-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
                      @click="router.push(`/flights/${flight._id}`)"
                    >
                      Review and book
                    </button>
                    <RouterLink
                      v-else
                      :to="{
                        name: 'demo-book',
                        params: { flightNumber: flight.flightNumber },
                        query: { date: flight.departureDate, cabinClass: selectedClass, travelers },
                      }"
                      class="mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-sky-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                    >
                      Review demo booking
                    </RouterLink>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>

        <EmptyState
          v-else
          title="No matching flights"
          description="Try another airport pair, broaden the date, or clear a fare filter to see more options."
        />

        <div v-if="filteredFlights.length" class="mt-6">
          <Pagination
            :current-page="currentPage"
            :total-pages="totalPages"
            :total-items="filteredFlights.length"
            @page-change="handlePageChange"
          />
        </div>
      </template>
    </section>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BaseBadge from '@/components/common/BaseBadge.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import Pagination from '@/components/common/Pagination.vue'
import { useFlightsStore } from '@/stores/flights'
import { formatCurrency, formatDate, formatDuration, formatTime, getStatusColor, getStatusLabel } from '@/utils/formatters'
import BaseSelect from '@/components/common/BaseSelect.vue'
import { airportDisplay, cabinDescriptions, cabinLabels, classMultipliers, classOptions, sortOptions, travelerOptions, findAirportMatches, resolveAirport } from '@/utils/flightSearch'

const route = useRoute()
const router = useRouter()
const flightsStore = useFlightsStore()
const props = defineProps({ demo: Boolean })

const tripType = ref(props.demo ? 'one-way' : 'round-trip')
const fromAirportQuery = ref('')
const toAirportQuery = ref('')
const departureDate = ref('')
const travelers = ref('1')
const selectedClass = ref('economy')
const searchQuery = ref('')
const airlineFilter = ref('')
const maxPrice = ref('')
const sortBy = ref('recommended')
const currentPage = ref(1)
const pageSize = 6
const activeSuggestionField = ref('')
let closeSuggestionsTimer = null

const resolvedFromAirport = computed(() => resolveAirport(fromAirportQuery.value))
const resolvedToAirport = computed(() => resolveAirport(toAirportQuery.value, resolvedFromAirport.value?.code || ''))
const fromSuggestions = computed(() => findAirportMatches(fromAirportQuery.value, resolvedToAirport.value?.code || ''))
const toSuggestions = computed(() => findAirportMatches(toAirportQuery.value, resolvedFromAirport.value?.code || ''))
const fromSelectionMatchesQuery = computed(() =>
  !!resolvedFromAirport.value && airportDisplay(resolvedFromAirport.value) === fromAirportQuery.value
)
const toSelectionMatchesQuery = computed(() =>
  !!resolvedToAirport.value && airportDisplay(resolvedToAirport.value) === toAirportQuery.value
)
const showFromSuggestions = computed(() =>
  activeSuggestionField.value === 'from' &&
  !!fromAirportQuery.value &&
  !fromSelectionMatchesQuery.value &&
  fromSuggestions.value.length > 0
)
const showToSuggestions = computed(() =>
  activeSuggestionField.value === 'to' &&
  !!toAirportQuery.value &&
  !toSelectionMatchesQuery.value &&
  toSuggestions.value.length > 0
)

const airlineOptions = computed(() => {
  const labels = [...new Set(flightsStore.flights.map((flight) => flight.airline))].sort((a, b) => a.localeCompare(b))
  return [{ value: '', label: 'All airlines' }, ...labels.map((airline) => ({ value: airline, label: airline }))]
})

const searchSummary = computed(() => {
  const fromLabel = resolvedFromAirport.value ? airportDisplay(resolvedFromAirport.value) : fromAirportQuery.value || 'Anywhere'
  const toLabel = resolvedToAirport.value ? airportDisplay(resolvedToAirport.value) : toAirportQuery.value || 'Anywhere'
  const dateLabel = departureDate.value
    ? new Date(departureDate.value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
    : 'flexible dates'

  return `${fromLabel} to ${toLabel} for ${travelers.value} traveler${Number(travelers.value) > 1 ? 's' : ''}, ${cabinLabels[selectedClass.value]}, ${dateLabel}.`
})

const effectiveFlightPrice = (flight) =>
  flight.price * classMultipliers[selectedClass.value] * Number(travelers.value)

const durationInMinutes = (flight) =>
  Math.round((new Date(flight.arrivalTime) - new Date(flight.departureTime)) / (1000 * 60))

const sortFlights = (a, b) => {
  switch (sortBy.value) {
    case 'price-asc':
      return a.price * classMultipliers[selectedClass.value] - b.price * classMultipliers[selectedClass.value]
    case 'price-desc':
      return b.price * classMultipliers[selectedClass.value] - a.price * classMultipliers[selectedClass.value]
    case 'duration-asc':
      return durationInMinutes(a) - durationInMinutes(b)
    case 'departure-asc':
      return new Date(a.departureTime) - new Date(b.departureTime)
    default: {
      const score = (flight) => {
        const seatBonus = Math.min(flight.availableSeats, 40)
        const pricePenalty = flight.price * classMultipliers[selectedClass.value] * Number(travelers.value) / 30
        const durationPenalty = durationInMinutes(flight) / 20
        return seatBonus - pricePenalty - durationPenalty
      }
      return score(b) - score(a)
    }
  }
}

const filteredFlights = computed(() =>
  [...flightsStore.flights]
    .filter((flight) => {
      const matchesAirline = !airlineFilter.value || flight.airline === airlineFilter.value
      const matchesPrice = !maxPrice.value || effectiveFlightPrice(flight) <= Number(maxPrice.value)
      return matchesAirline && matchesPrice
    })
    .sort(sortFlights)
)

const totalPages = computed(() => Math.max(1, Math.ceil(filteredFlights.value.length / pageSize)))

const paginatedFlights = computed(() => {
  const startIndex = (currentPage.value - 1) * pageSize
  return filteredFlights.value.slice(startIndex, startIndex + pageSize)
})

const cheapestFilteredFare = computed(() => {
  if (!filteredFlights.value.length) return 'No fare'
  return formatCurrency(Math.min(...filteredFlights.value.map((flight) => effectiveFlightPrice(flight))))
})

const airlineCode = (airline) =>
  airline
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()

const seatPitchLabel = (availableSeats) => {
  if (availableSeats > 45) return 'Wide availability'
  if (availableSeats > 15) return 'Popular route'
  return 'Almost sold out'
}

const cabinPrice = (flight) => formatCurrency(effectiveFlightPrice(flight))
const perTravelerPrice = (flight) => formatCurrency(flight.price * classMultipliers[selectedClass.value])

const syncFromQuery = () => {
  tripType.value = String(route.query.tripType || (props.demo ? 'one-way' : 'round-trip'))
  fromAirportQuery.value = String(route.query.from || '')
  toAirportQuery.value = String(route.query.to || '')
  departureDate.value = String(route.query.departureDate || '')
  travelers.value = String(route.query.travelers || '1')
  selectedClass.value = String(route.query.cabinClass || 'economy')
  searchQuery.value = String(route.query.search || '')
}

const applySearch = () => {
  router.replace({
    name: 'flights',
    query: {
      tripType: tripType.value,
      from: fromAirportQuery.value || undefined,
      to: toAirportQuery.value || undefined,
      departureDate: departureDate.value || undefined,
      travelers: travelers.value,
      cabinClass: selectedClass.value,
      search: searchQuery.value || undefined,
    },
  })
}

const resetFilters = () => {
  tripType.value = props.demo ? 'one-way' : 'round-trip'
  fromAirportQuery.value = ''
  toAirportQuery.value = ''
  departureDate.value = ''
  travelers.value = '1'
  selectedClass.value = 'economy'
  searchQuery.value = ''
  airlineFilter.value = ''
  maxPrice.value = ''
  sortBy.value = 'recommended'
  activeSuggestionField.value = ''
  applySearch()
}

const swapAirports = () => {
  const previousFrom = fromAirportQuery.value
  fromAirportQuery.value = toAirportQuery.value
  toAirportQuery.value = previousFrom
  activeSuggestionField.value = ''
}

const selectFromAirport = (airport) => {
  fromAirportQuery.value = airportDisplay(airport)
  activeSuggestionField.value = ''
}

const selectToAirport = (airport) => {
  toAirportQuery.value = airportDisplay(airport)
  activeSuggestionField.value = ''
}

const clearSuggestionCloseTimer = () => {
  if (closeSuggestionsTimer) {
    window.clearTimeout(closeSuggestionsTimer)
    closeSuggestionsTimer = null
  }
}

const handleFieldFocus = (field) => {
  clearSuggestionCloseTimer()
  activeSuggestionField.value = field
}

const scheduleSuggestionClose = () => {
  clearSuggestionCloseTimer()
  closeSuggestionsTimer = window.setTimeout(() => {
    activeSuggestionField.value = ''
  }, 120)
}

const fetchFlights = () => {
  flightsStore.fetchFlights({
    page: 1,
    limit: 100,
    originCode: resolvedFromAirport.value?.code || undefined,
    destinationCode: resolvedToAirport.value?.code || undefined,
    originQuery: fromAirportQuery.value || undefined,
    destinationQuery: toAirportQuery.value || undefined,
    departureDate: departureDate.value || undefined,
    minAvailableSeats: travelers.value || '1',
    airline: airlineFilter.value || undefined,
    search: searchQuery.value || undefined,
    sortBy: 'departureTime',
    sortOrder: 'asc',
  })
}

const handlePageChange = (page) => {
  currentPage.value = page
}

watch(
  () => route.query,
  () => {
    syncFromQuery()
    currentPage.value = 1
    fetchFlights()
  },
  { deep: true }
)

watch([selectedClass, airlineFilter, maxPrice, sortBy], () => {
  currentPage.value = 1
})

onMounted(() => {
  syncFromQuery()
  fetchFlights()
})

onBeforeUnmount(() => {
  clearSuggestionCloseTimer()
})
</script>
