<template>
  <div class="relative overflow-hidden bg-[#f5efe4] text-slate-950">
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(14,116,144,0.10),_transparent_30%),radial-gradient(circle_at_82%_12%,_rgba(180,83,9,0.12),_transparent_24%),linear-gradient(180deg,_#f6f1e7_0%,_#efe7d8_30%,_#fffaf3_58%,_#f8fafc_100%)]" />
    <div class="absolute right-[-7rem] top-20 h-72 w-72 rounded-full bg-sky-900/10 blur-3xl" />
    <div class="absolute left-[-6rem] top-48 h-64 w-64 rounded-full bg-amber-700/10 blur-3xl" />

    <section class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20">
      <div class="grid gap-10 xl:grid-cols-[1.04fr_0.96fr] xl:items-start">
        <div class="pt-4">
          <div class="inline-flex items-center gap-2 rounded-full border border-slate-300/80 bg-white/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-sky-900 shadow-sm backdrop-blur">
            SkyTracker Flights
          </div>
          <h1 class="mt-7 max-w-5xl font-serif text-5xl leading-[0.98] tracking-tight text-slate-950 sm:text-6xl lg:text-[4.6rem]">
            {{ demo ? 'Find and compare flights on sample routes.' : 'A calmer, better-looking way to start booking a trip.' }}
          </h1>
          <p class="mt-6 max-w-2xl text-lg leading-8 text-slate-700">
            <template v-if="demo">Try the search and fare comparison with fictional schedules between Toronto, Vancouver, Montréal, and Ottawa.</template>
            <template v-else>Search airports, date, travelers, and cabin here first. Then move into a dedicated flight-results page that is made for comparing real routes, picking seats, and finishing the booking without clutter.</template>
          </p>

          <div v-if="!demo" class="mt-10 grid gap-4 md:grid-cols-3">
            <article class="rounded-[1.8rem] border border-white/70 bg-white/72 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur">
              <p class="text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-800">Search Flow</p>
              <p class="mt-3 text-xl font-semibold text-slate-950">Airport-first</p>
              <p class="mt-2 text-sm leading-6 text-slate-600">Type a city or code, choose the right airport, and step straight into matched flights.</p>
            </article>
            <article class="rounded-[1.8rem] border border-white/70 bg-white/72 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur">
              <p class="text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-800">Booking</p>
              <p class="mt-3 text-xl font-semibold text-slate-950">Seats and itinerary</p>
              <p class="mt-2 text-sm leading-6 text-slate-600">Choose a cabin, select seats from the aircraft layout, and open your PDF later.</p>
            </article>
            <article class="rounded-[1.8rem] border border-white/70 bg-white/72 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur">
              <p class="text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-800">Look & Feel</p>
              <p class="mt-3 text-xl font-semibold text-slate-950">Premium and readable</p>
              <p class="mt-2 text-sm leading-6 text-slate-600">Higher contrast, softer color, and cleaner spacing so nothing disappears into the background.</p>
            </article>
          </div>
        </div>

        <div class="rounded-[2.25rem] border border-white/80 bg-white/94 p-5 shadow-[0_32px_90px_rgba(15,23,42,0.14)] backdrop-blur xl:p-6">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-800">Trip Search</p>
              <h2 class="mt-2 text-3xl font-semibold text-slate-950">Build your route</h2>
            </div>
            <div v-if="!demo" class="inline-flex rounded-full bg-slate-100 p-1 text-sm font-medium shadow-inner">
              <button
                v-for="option in tripTypeOptions"
                :key="option.value"
                type="button"
                class="rounded-full px-4 py-2 transition"
                :class="tripType === option.value ? 'bg-slate-950 text-white shadow-sm' : 'text-slate-600 hover:text-slate-950'"
                @click="tripType = option.value"
              >
                {{ option.label }}
              </button>
            </div>
          </div>

          <div class="mt-6 grid gap-4 lg:grid-cols-[1fr_auto_1fr]">
            <div
              class="relative"
              @focusin="handleFieldFocus('from')"
              @focusout="scheduleSuggestionClose"
            >
              <BaseInput v-model="fromAirportQuery" label="From" placeholder="City or airport code" />
              <div v-if="showFromSuggestions" class="absolute z-20 mt-2 w-full overflow-hidden rounded-[1.35rem] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.14)]">
                <button
                  v-for="airport in fromSuggestions"
                  :key="airport.code"
                  type="button"
                  class="block w-full border-b border-slate-100 px-4 py-3 text-left last:border-b-0 transition hover:bg-sky-50"
                  @mousedown.prevent
                  @click="selectFromAirport(airport)"
                >
                  <span class="block text-sm font-semibold text-slate-950">{{ airport.city }} ({{ airport.code }})</span>
                  <span class="block text-xs text-slate-500">{{ airport.country }}</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              aria-label="Swap origin and destination"
              class="mt-7 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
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
              <div v-if="showToSuggestions" class="absolute z-20 mt-2 w-full overflow-hidden rounded-[1.35rem] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.14)]">
                <button
                  v-for="airport in toSuggestions"
                  :key="airport.code"
                  type="button"
                  class="block w-full border-b border-slate-100 px-4 py-3 text-left last:border-b-0 transition hover:bg-sky-50"
                  @mousedown.prevent
                  @click="selectToAirport(airport)"
                >
                  <span class="block text-sm font-semibold text-slate-950">{{ airport.city }} ({{ airport.code }})</span>
                  <span class="block text-xs text-slate-500">{{ airport.country }}</span>
                </button>
              </div>
            </div>
          </div>

          <div class="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <BaseInput v-model="departureDate" type="date" label="Departure" />
            <BaseSelect v-model="travelers" label="Travelers" :options="travelerOptions" />
            <BaseSelect v-model="selectedClass" label="Cabin class" :options="classOptions" />
            <BaseInput v-model="searchQuery" label="Search" placeholder="Flight no., city, or airport code" />
          </div>

          <div class="mt-6 overflow-hidden rounded-[1.85rem] bg-[linear-gradient(135deg,#082032,#11324a)] p-6 text-white">
            <div class="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
              <div>
                <p class="text-[11px] uppercase tracking-[0.24em] text-sky-200">
                  {{ hasSearchSelections ? 'Ready to search' : 'Start with the route' }}
                </p>
                <p class="mt-3 text-2xl font-semibold leading-tight">
                  {{ hasSearchSelections ? searchSummary : 'Choose your departure and arrival airports to begin.' }}
                </p>
                <p class="mt-3 max-w-xl text-sm leading-6 text-slate-300">
                  {{
                    hasSearchSelections
                      ? 'Review the route, then continue to matching flights when everything looks right.'
                      : 'Add the route first, then set passengers, cabin, and timing once the trip feels right.'
                  }}
                </p>
              </div>
              <div class="rounded-[1.4rem] border border-white/10 bg-white/8 p-4 backdrop-blur">
                <p class="text-[11px] uppercase tracking-[0.24em] text-sky-200">
                  {{ hasSearchSelections ? 'Current setup' : 'Trip details' }}
                </p>
                <div class="mt-3 space-y-2 text-sm text-slate-100">
                  <div class="flex items-center justify-between gap-3">
                    <span class="text-slate-300">Travelers</span>
                    <span class="font-medium">{{ travelers }}</span>
                  </div>
                  <div class="flex items-center justify-between gap-3">
                    <span class="text-slate-300">Cabin</span>
                    <span class="font-medium">{{ cabinLabels[selectedClass] }}</span>
                  </div>
                  <div class="flex items-center justify-between gap-3">
                    <span class="text-slate-300">{{ departureDate ? 'Date' : 'Timing' }}</span>
                    <span class="font-medium">{{ departureDate ? formatDepartureChip : 'Not set yet' }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                class="inline-flex items-center justify-center rounded-2xl border border-white/15 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10"
                @click="resetForm"
              >
                Reset
              </button>
              <button
                type="button"
                class="inline-flex items-center justify-center rounded-2xl bg-amber-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-200"
                @click="goToResults"
              >
                Search flights
              </button>
            </div>
          </div>

          <div v-if="!demo" class="mt-5 grid gap-4 sm:grid-cols-2">
            <article class="rounded-[1.55rem] border border-slate-200 bg-slate-50 p-5">
              <p class="text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-800">How it flows</p>
              <div class="mt-4 space-y-3">
                <div>
                  <p class="text-sm font-semibold text-slate-950">1. Pick the route</p>
                  <p class="mt-1 text-sm leading-6 text-slate-600">Choose the correct airports without fighting a crowded homepage.</p>
                </div>
                <div>
                  <p class="text-sm font-semibold text-slate-950">2. Compare flights</p>
                  <p class="mt-1 text-sm leading-6 text-slate-600">Review airlines, times, fare, and seat availability on the next screen.</p>
                </div>
              </div>
            </article>
            <article class="rounded-[1.55rem] border border-slate-200 bg-[linear-gradient(135deg,#fff7ed,#fffbeb)] p-5">
              <p class="text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-700">Why it feels better</p>
              <div class="mt-4 space-y-3">
                <div>
                  <p class="text-sm font-semibold text-slate-950">Clear contrast</p>
                  <p class="mt-1 text-sm leading-6 text-slate-700">Dark text stays on light surfaces, and the hero copy sits on a controlled warm background.</p>
                </div>
                <div>
                  <p class="text-sm font-semibold text-slate-950">Less visual noise</p>
                  <p class="mt-1 text-sm leading-6 text-slate-700">Only the booking task is emphasized here, while results live where they belong.</p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import { airportDisplay, classOptions, travelerOptions, tripTypeOptions, cabinLabels, findAirportMatches, resolveAirport } from '@/utils/flightSearch'

const router = useRouter()
const props = defineProps({ demo: Boolean })

const tripType = ref(props.demo ? 'one-way' : 'round-trip')
const fromAirportQuery = ref('')
const toAirportQuery = ref('')
const departureDate = ref('')
const travelers = ref('1')
const selectedClass = ref('economy')
const searchQuery = ref('')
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

const searchSummary = computed(() => {
  const fromLabel = resolvedFromAirport.value ? airportDisplay(resolvedFromAirport.value) : fromAirportQuery.value || 'Anywhere'
  const toLabel = resolvedToAirport.value ? airportDisplay(resolvedToAirport.value) : toAirportQuery.value || 'Anywhere'
  const dateLabel = departureDate.value
    ? new Date(departureDate.value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
    : 'flexible dates'

  return `${fromLabel} to ${toLabel} for ${travelers.value} traveler${Number(travelers.value) > 1 ? 's' : ''}, ${cabinLabels[selectedClass.value]}, ${dateLabel}.`
})

const hasSearchSelections = computed(() =>
  Boolean(fromAirportQuery.value || toAirportQuery.value || departureDate.value || searchQuery.value)
)

const formatDepartureChip = computed(() =>
  departureDate.value
    ? new Date(departureDate.value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    : ''
)

const swapAirports = () => {
  const previousFrom = fromAirportQuery.value
  fromAirportQuery.value = toAirportQuery.value
  toAirportQuery.value = previousFrom
  activeSuggestionField.value = ''
}

const resetForm = () => {
  tripType.value = props.demo ? 'one-way' : 'round-trip'
  fromAirportQuery.value = ''
  toAirportQuery.value = ''
  departureDate.value = ''
  travelers.value = '1'
  selectedClass.value = 'economy'
  searchQuery.value = ''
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

const goToResults = () => {
  router.push({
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

onBeforeUnmount(() => {
  clearSuggestionCloseTimer()
})
</script>
