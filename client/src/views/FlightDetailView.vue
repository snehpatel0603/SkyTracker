<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div v-if="flightsStore.isLoading" class="flex justify-center py-20">
      <LoadingSpinner size="lg" />
    </div>

    <template v-else-if="flight">
      <button @click="router.back()" class="mb-6 flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        Back to flights
      </button>

      <div class="mb-6 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm">
        <div class="bg-[linear-gradient(135deg,rgba(14,165,233,0.08),rgba(248,250,252,1))] p-6">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p class="text-sm text-slate-500">{{ flight.airline }}</p>
              <h1 class="text-3xl font-bold text-slate-950">{{ flight.flightNumber }}</h1>
              <p class="mt-1 text-sm text-slate-500">{{ flight.aircraft }}</p>
            </div>
            <BaseBadge :variant="getStatusColor(flight.status)" size="md">
              {{ getStatusLabel(flight.status) }}
            </BaseBadge>
          </div>
        </div>

        <div class="p-6">
          <div class="flex items-center gap-6 py-2">
            <div class="flex-1">
              <p class="text-3xl font-bold text-slate-900">{{ flight.origin.code }}</p>
              <p class="text-sm text-slate-500 mt-1">{{ flight.origin.city }}</p>
              <p class="text-lg font-semibold text-slate-800 mt-2">{{ formatTime(flight.departureTime) }}</p>
              <p class="text-sm text-slate-500">{{ formatDate(flight.departureTime) }}</p>
            </div>

            <div class="flex flex-col items-center gap-2 px-4">
              <p class="text-sm font-medium text-sky-600">{{ formatDuration(flight.departureTime, flight.arrivalTime) }}</p>
              <div class="flex items-center gap-2 w-32">
                <div class="w-2 h-2 rounded-full bg-sky-500" />
                <div class="flex-1 h-px bg-sky-300" />
                <svg class="w-5 h-5 text-sky-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
                </svg>
                <div class="flex-1 h-px bg-sky-300" />
                <div class="w-2 h-2 rounded-full bg-sky-500" />
              </div>
              <p class="text-xs text-slate-400">Nonstop</p>
            </div>

            <div class="flex-1 text-right">
              <p class="text-3xl font-bold text-slate-900">{{ flight.destination.code }}</p>
              <p class="text-sm text-slate-500 mt-1">{{ flight.destination.city }}</p>
              <p class="text-lg font-semibold text-slate-800 mt-2">{{ formatTime(flight.arrivalTime) }}</p>
              <p class="text-sm text-slate-500">{{ formatDate(flight.arrivalTime) }}</p>
            </div>
          </div>

          <div class="mt-6 grid gap-4 md:grid-cols-4">
            <div class="rounded-2xl bg-slate-50 p-4">
              <p class="text-xs uppercase tracking-[0.2em] text-slate-400">From</p>
              <p class="mt-2 text-lg font-semibold text-slate-900">{{ flight.terminal || 'TBD' }} · Gate {{ flight.gate || 'TBD' }}</p>
            </div>
            <div class="rounded-2xl bg-slate-50 p-4">
              <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Base fare</p>
              <p class="mt-2 text-lg font-semibold text-slate-900">{{ formatCurrency(flight.price) }}</p>
            </div>
            <div class="rounded-2xl bg-slate-50 p-4">
              <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Aircraft</p>
              <p class="mt-2 text-lg font-semibold text-slate-900">{{ flight.aircraftCode }}</p>
            </div>
            <div class="rounded-2xl bg-slate-50 p-4">
              <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Available seats</p>
              <p class="mt-2 text-lg font-semibold text-slate-900">{{ flight.availableSeats }} / {{ flight.totalSeats }}</p>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!authStore.isAuthenticated && flight.status !== 'cancelled' && flight.availableSeats > 0" class="rounded-[1.75rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sky-50">
          <svg class="w-8 h-8 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-slate-900 mb-2">Sign in to book this flight</h3>
        <p class="text-sm text-slate-500 mb-6">Create an account or sign in to choose seats, confirm passengers, and download your itinerary after booking.</p>
        <div class="flex justify-center gap-3">
          <router-link :to="{ name: 'login', query: { redirect: route.fullPath } }" class="px-6 py-2.5 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors shadow-sm">Sign in</router-link>
          <router-link :to="{ name: 'register', query: { redirect: route.fullPath } }" class="px-6 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors">Sign up</router-link>
        </div>
      </div>

      <div v-else-if="authStore.isAuthenticated && flight.status !== 'cancelled' && flight.availableSeats > 0" class="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div class="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
          <h2 class="text-lg font-semibold text-slate-900">Trip configuration</h2>
          <form @submit.prevent="handleBooking" class="mt-6 space-y-6">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <BaseSelect
                v-model="bookingForm.seatClass"
                label="Cabin class"
                :options="seatClassOptions"
              />

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Passengers</label>
                <div class="flex items-center gap-3">
                  <button
                    type="button"
                    @click="removePassenger"
                    :disabled="bookingForm.passengers.length <= 1"
                    class="w-10 h-10 rounded-lg border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >−</button>
                  <span class="text-lg font-semibold text-slate-900 w-8 text-center">{{ bookingForm.passengers.length }}</span>
                  <button
                    type="button"
                    @click="addPassenger"
                    :disabled="bookingForm.passengers.length >= maxPassengersForClass"
                    class="w-10 h-10 rounded-lg border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >+</button>
                </div>
                <p class="mt-1.5 text-xs text-slate-500">{{ availableCabinSeats.length }} seats open in {{ bookingForm.seatClass }}</p>
              </div>
            </div>

            <div class="rounded-2xl bg-slate-50 p-4">
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="(passenger, index) in bookingForm.passengers"
                  :key="index"
                  type="button"
                  class="rounded-full px-4 py-2 text-sm font-medium transition"
                  :class="activePassengerIndex === index ? 'bg-slate-950 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'"
                  @click="activePassengerIndex = index"
                >
                  Passenger {{ index + 1 }}
                  <span v-if="passenger.seatNumber" class="ml-1 text-xs opacity-80">· {{ passenger.seatNumber }}</span>
                </button>
              </div>
            </div>

            <div v-for="(p, idx) in bookingForm.passengers" :key="idx" class="rounded-2xl border border-slate-200 p-4">
              <p class="text-sm font-semibold text-slate-700 mb-3">Passenger {{ idx + 1 }}</p>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <BaseInput v-model="p.name" placeholder="Full Name" :error="passengerErrors[idx]?.name" />
                <BaseInput v-model="p.passportNumber" placeholder="Passport Number" :error="passengerErrors[idx]?.passportNumber" />
                <BaseInput :modelValue="p.seatNumber" placeholder="Choose from seat map" disabled :error="passengerErrors[idx]?.seatNumber" />
              </div>
            </div>

            <div class="rounded-2xl border border-slate-200 p-4">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-sm font-semibold text-slate-900">Baggage selection</p>
                  <p class="mt-1 text-sm text-slate-500">Adjust bags before checkout. Pricing updates instantly.</p>
                </div>
                <span class="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  +{{ formatCurrency(baggageTotal) }}
                </span>
              </div>
              <div class="mt-4 grid gap-4 sm:grid-cols-3">
                <BaseSelect
                  v-model="bookingForm.baggage.checkedBags"
                  label="Checked bags"
                  :options="checkedBagOptions"
                />
                <BaseSelect
                  v-model="bookingForm.baggage.cabinBags"
                  label="Cabin bags"
                  :options="cabinBagOptions"
                />
                <label class="flex min-h-[84px] items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div>
                    <p class="text-sm font-semibold text-slate-900">Priority boarding</p>
                    <p class="mt-1 text-xs text-slate-500">Board earlier and settle in sooner.</p>
                  </div>
                  <input v-model="bookingForm.baggage.priorityBoarding" type="checkbox" class="h-5 w-5 rounded border-slate-300 text-sky-600 focus:ring-sky-500" />
                </label>
              </div>
            </div>

            <div class="rounded-2xl border border-slate-200 p-4">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-sm font-semibold text-slate-900">Payment</p>
                  <p class="mt-1 text-sm text-slate-500">Mock checkout flow for the booking confirmation.</p>
                </div>
                <span class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Mock payment</span>
              </div>
              <div class="mt-4 grid gap-4 sm:grid-cols-2">
                <BaseSelect
                  v-model="bookingForm.paymentMethod"
                  label="Payment method"
                  :options="paymentMethodOptions"
                />
                <div class="rounded-2xl bg-slate-50 p-4">
                  <p class="text-xs uppercase tracking-[0.18em] text-slate-400">Processing</p>
                  <p class="mt-2 text-sm font-semibold text-slate-900">
                    {{ bookingForm.paymentMethod === 'card' ? 'Instant card authorization' : 'PayPal confirmation' }}
                  </p>
                </div>
              </div>

              <div v-if="bookingForm.paymentMethod === 'card'" class="mt-4 grid gap-3 sm:grid-cols-2">
                <BaseInput v-model="bookingForm.payment.cardholderName" label="Cardholder name" placeholder="Name on card" :error="paymentErrors.cardholderName" />
                <BaseInput v-model="bookingForm.payment.cardNumber" label="Card number" placeholder="4242 4242 4242 4242" :error="paymentErrors.cardNumber" />
                <BaseInput v-model="bookingForm.payment.expiry" label="Expiry" placeholder="MM/YY" :error="paymentErrors.expiry" />
                <BaseInput v-model="bookingForm.payment.cvv" label="CVV" placeholder="123" :error="paymentErrors.cvv" />
              </div>

              <div v-else class="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                This mock flow will charge the booking to PayPal account <span class="font-semibold text-slate-900">{{ authStore.user?.email }}</span>.
              </div>
            </div>

            <div class="rounded-2xl bg-sky-50 p-4">
              <div class="space-y-3">
                <div class="flex items-center justify-between text-sm text-slate-600">
                  <span>Fare</span>
                  <span class="font-semibold text-slate-900">{{ formatCurrency(baseFareTotal) }}</span>
                </div>
                <div class="flex items-center justify-between text-sm text-slate-600">
                  <span>Baggage and extras</span>
                  <span class="font-semibold text-slate-900">{{ formatCurrency(baggageTotal) }}</span>
                </div>
                <div class="flex items-center justify-between border-t border-slate-200 pt-3">
                  <div>
                    <p class="text-sm font-medium text-slate-700">Total price</p>
                    <p class="mt-1 text-xs text-slate-500">{{ bookingForm.passengers.length }} traveler{{ bookingForm.passengers.length > 1 ? 's' : '' }} · {{ bookingForm.seatClass }}</p>
                  </div>
                  <span class="text-2xl font-bold text-sky-600">{{ formatCurrency(totalPrice) }}</span>
                </div>
              </div>
            </div>

            <BaseButton type="submit" fullWidth size="lg" :loading="isBooking" :disabled="!availableCabinSeats.length">
              Pay and confirm booking
            </BaseButton>
          </form>
        </div>

        <div class="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 class="text-lg font-semibold text-slate-900">Seat map</h2>
              <p class="mt-1 text-sm text-slate-500">
                {{ flight.aircraft }} · {{ seatMapCabinLabel }} cabin
              </p>
            </div>
            <div class="flex flex-wrap gap-2 text-xs font-medium">
              <span class="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">Available</span>
              <span class="rounded-full bg-slate-200 px-3 py-1 text-slate-600">Unavailable</span>
              <span class="rounded-full bg-sky-100 px-3 py-1 text-sky-700">Selected</span>
            </div>
          </div>

          <div class="mt-6 overflow-hidden rounded-[2rem] bg-[linear-gradient(180deg,#0f172a_0%,#020617_100%)] p-5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div class="mx-auto mb-6 flex h-14 max-w-lg items-center justify-center rounded-[999px] border border-white/10 bg-white/5 text-xs font-semibold uppercase tracking-[0.25em] text-slate-300">
              Aircraft nose
            </div>

            <div v-if="seatRows.length" class="rounded-[2rem] border border-white/8 bg-white/[0.03] p-4 sm:p-5">
              <div class="mb-4 grid gap-3 sm:grid-cols-3">
                <div class="rounded-2xl bg-white/5 p-3">
                  <p class="text-[11px] uppercase tracking-[0.22em] text-slate-400">Cabin</p>
                  <p class="mt-2 text-sm font-semibold text-white">{{ seatMapCabinLabel }}</p>
                </div>
                <div class="rounded-2xl bg-white/5 p-3">
                  <p class="text-[11px] uppercase tracking-[0.22em] text-slate-400">Open seats</p>
                  <p class="mt-2 text-sm font-semibold text-white">{{ availableCabinSeats.length }}</p>
                </div>
                <div class="rounded-2xl bg-white/5 p-3">
                  <p class="text-[11px] uppercase tracking-[0.22em] text-slate-400">Passenger</p>
                  <p class="mt-2 text-sm font-semibold text-white">Passenger {{ activePassengerIndex + 1 }}</p>
                </div>
              </div>

              <div class="max-h-[32rem] space-y-2 overflow-y-auto pr-2 scrollbar-thin">
              <div
                v-for="row in seatRows"
                :key="row.row"
                class="grid grid-cols-[52px_1fr] items-center gap-4"
              >
                <div class="text-center text-xs font-semibold text-slate-400">Row {{ row.row }}</div>
                <div class="rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-2.5">
                  <div class="flex items-center gap-3">
                  <div
                    v-for="(section, sectionIndex) in row.sections"
                    :key="`${row.row}-${sectionIndex}`"
                    class="grid min-w-0 items-center gap-1.5"
                    :style="seatSectionStyle(section.length)"
                  >
                    <button
                      v-for="seat in section"
                      :key="seat.seatNumber"
                      type="button"
                      class="group relative min-w-0 rounded-xl px-1.5 py-2 text-[11px] font-semibold transition"
                      :class="seatButtonClass(seat)"
                      :disabled="!isSeatSelectable(seat)"
                      @click="assignSeat(seat.seatNumber)"
                    >
                      <span class="block">{{ seat.seatNumber }}</span>
                      <span class="mt-0.5 block text-[9px] font-medium uppercase opacity-70">{{ seat.position[0] }}</span>
                    </button>
                  </div>
                  </div>
                </div>
              </div>
            </div>
            </div>

            <div v-else class="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
              No seats are currently available in {{ seatMapCabinLabel }}.
            </div>
          </div>

          <div class="mt-5 rounded-2xl bg-slate-50 p-4">
            <p class="text-sm font-medium text-slate-900">Selecting seats for Passenger {{ activePassengerIndex + 1 }}</p>
            <p class="mt-1 text-sm text-slate-500">
              Click any available seat in the map to assign it. Switching cabin class will clear invalid seat assignments automatically.
            </p>
          </div>
        </div>
      </div>

      <div v-else class="bg-slate-50 rounded-xl p-8 text-center">
        <p class="text-slate-500">
          {{ flight.status === 'cancelled' ? 'This flight has been cancelled.' : 'No seats available for this flight.' }}
        </p>
      </div>
    </template>

    <BaseModal v-model="showSuccessModal" title="Booking Confirmed!" size="sm">
      <div class="text-center py-4">
        <div class="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p class="text-lg font-semibold text-slate-900 mb-1">Booking Successful!</p>
        <p class="text-sm text-slate-500 mb-2">Reference: <span class="font-mono font-semibold text-sky-600">{{ lastBookingRef }}</span></p>
        <p class="text-sm text-slate-500">Your booking is confirmed. You can open and download the itinerary PDF from the booking details page.</p>
      </div>
      <template #footer>
        <div class="flex gap-3">
          <BaseButton variant="secondary" @click="router.push({ name: 'home' })" fullWidth>Back Home</BaseButton>
          <BaseButton @click="router.push({ name: 'home' })" fullWidth>Done</BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth'
import { useBookingsStore } from '@/stores/bookings'
import { useFlightsStore } from '@/stores/flights'
import { formatCurrency, formatDate, formatDuration, formatTime, getStatusColor, getStatusLabel } from '@/utils/formatters'
import BaseBadge from '@/components/common/BaseBadge.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()
const bookingsStore = useBookingsStore()
const flightsStore = useFlightsStore()

const classMultipliers = { economy: 1, business: 2.5, first: 4 }
const baggagePricing = { checkedBag: 45, cabinBag: 18, priorityBoarding: 24 }

const isBooking = ref(false)
const showSuccessModal = ref(false)
const lastBookingRef = ref('')
const lastBookingId = ref('')
const activePassengerIndex = ref(0)
const passengerErrors = ref([])
const paymentErrors = ref({
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
})

const flight = computed(() => flightsStore.currentFlight)

const createPassenger = () => ({ name: '', passportNumber: '', seatNumber: '' })

const bookingForm = reactive({
  seatClass: 'economy',
  passengers: [createPassenger()],
  baggage: {
    checkedBags: '0',
    cabinBags: '1',
    priorityBoarding: false,
  },
  paymentMethod: 'card',
  payment: {
    cardholderName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  },
})

const checkedBagOptions = [
  { value: '0', label: '0 bags' },
  { value: '1', label: '1 bag' },
  { value: '2', label: '2 bags' },
  { value: '3', label: '3 bags' },
  { value: '4', label: '4 bags' },
]

const cabinBagOptions = [
  { value: '0', label: '0 bags' },
  { value: '1', label: '1 bag included' },
  { value: '2', label: '2 bags' },
]

const paymentMethodOptions = [
  { value: 'card', label: 'Credit or debit card' },
  { value: 'paypal', label: 'PayPal' },
]

const availableCabinSeats = computed(() => {
  if (!flight.value?.seatMap) return []

  return flight.value.seatMap.filter(
    (seat) => seat.cabinClass === bookingForm.seatClass && seat.status === 'available'
  )
})

const maxPassengersForClass = computed(() => Math.max(1, Math.min(6, availableCabinSeats.value.length || 1)))

const seatRows = computed(() => {
  const seatsForCabin = flight.value?.seatMap?.filter((seat) => seat.cabinClass === bookingForm.seatClass) || []
  const grouped = seatsForCabin.reduce((rows, seat) => {
    if (!rows[seat.row]) rows[seat.row] = []
    rows[seat.row].push(seat)
    return rows
  }, {})

  return Object.entries(grouped)
    .map(([row, seats]) => ({
      row: Number(row),
      sections: splitSeatSections([...seats].sort((a, b) => a.seatNumber.localeCompare(b.seatNumber))),
    }))
    .sort((a, b) => a.row - b.row)
})

const seatClassOptions = computed(() => {
  const seatInventory = flight.value?.seatMap || []

  return [
    { value: 'economy', label: `Economy (${seatInventory.filter((seat) => seat.cabinClass === 'economy' && seat.status === 'available').length} open)` },
    { value: 'business', label: `Business (${seatInventory.filter((seat) => seat.cabinClass === 'business' && seat.status === 'available').length} open)` },
    { value: 'first', label: `First Class (${seatInventory.filter((seat) => seat.cabinClass === 'first' && seat.status === 'available').length} open)` },
  ]
})

const seatMapCabinLabel = computed(() =>
  bookingForm.seatClass === 'first' ? 'First Class' : bookingForm.seatClass[0].toUpperCase() + bookingForm.seatClass.slice(1)
)

const baseFareTotal = computed(() => {
  if (!flight.value) return 0
  return flight.value.price * (classMultipliers[bookingForm.seatClass] || 1) * bookingForm.passengers.length
})

const baggageTotal = computed(() => {
  const checkedBagTotal = Number(bookingForm.baggage.checkedBags || 0) * baggagePricing.checkedBag
  const extraCabinBagTotal = Math.max(0, Number(bookingForm.baggage.cabinBags || 1) - 1) * baggagePricing.cabinBag
  const priorityBoardingTotal = bookingForm.baggage.priorityBoarding
    ? baggagePricing.priorityBoarding * bookingForm.passengers.length
    : 0

  return checkedBagTotal + extraCabinBagTotal + priorityBoardingTotal
})

const totalPrice = computed(() => baseFareTotal.value + baggageTotal.value)

const selectedSeatNumbers = computed(() =>
  bookingForm.passengers.map((passenger) => passenger.seatNumber).filter(Boolean)
)

const isSeatSelectable = (seat) => {
  const currentSeat = bookingForm.passengers[activePassengerIndex.value]?.seatNumber
  if (seat.status !== 'available' && seat.seatNumber !== currentSeat) return false

  const selectedByAnotherPassenger = bookingForm.passengers.some(
    (passenger, index) => index !== activePassengerIndex.value && passenger.seatNumber === seat.seatNumber
  )

  return !selectedByAnotherPassenger || seat.seatNumber === currentSeat
}

const seatButtonClass = (seat) => {
  const activePassengerSeat = bookingForm.passengers[activePassengerIndex.value]?.seatNumber
  const selectedByAnotherPassenger =
    selectedSeatNumbers.value.includes(seat.seatNumber) && seat.seatNumber !== activePassengerSeat

  if (activePassengerSeat === seat.seatNumber) {
    return 'bg-sky-300 text-slate-950 hover:bg-sky-200'
  }
  if (selectedByAnotherPassenger) {
    return 'bg-slate-400 text-slate-950 opacity-80'
  }
  if (seat.status === 'available') {
    return 'bg-emerald-200 text-emerald-950 hover:bg-emerald-100'
  }

  return 'bg-slate-700 text-slate-400 cursor-not-allowed'
}

const splitSeatSections = (seats) => {
  const sectionSizes = seats.length === 4
    ? [2, 2]
    : seats.length === 6
      ? [3, 3]
      : seats.length === 9
        ? [3, 3, 3]
        : [seats.length]

  const sections = []
  let start = 0
  sectionSizes.forEach((size) => {
    sections.push(seats.slice(start, start + size))
    start += size
  })
  return sections
}

const seatSectionStyle = (count) => ({
  gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
  flex: `${count} ${count} 0%`,
})

const addPassenger = () => {
  if (bookingForm.passengers.length < maxPassengersForClass.value) {
    bookingForm.passengers.push(createPassenger())
    activePassengerIndex.value = bookingForm.passengers.length - 1
  }
}

const removePassenger = () => {
  if (bookingForm.passengers.length > 1) {
    bookingForm.passengers.pop()
    activePassengerIndex.value = Math.min(activePassengerIndex.value, bookingForm.passengers.length - 1)
  }
}

const assignSeat = (seatNumber) => {
  if (!bookingForm.passengers[activePassengerIndex.value]) return
  bookingForm.passengers[activePassengerIndex.value].seatNumber = seatNumber
}

const validatePassengers = () => {
  passengerErrors.value = bookingForm.passengers.map((passenger) => ({
    name: passenger.name ? '' : 'Required',
    passportNumber: passenger.passportNumber ? '' : 'Required',
    seatNumber: passenger.seatNumber ? '' : 'Select a seat',
  }))

  return passengerErrors.value.every(
    (errors) => !errors.name && !errors.passportNumber && !errors.seatNumber
  )
}

const validatePayment = () => {
  paymentErrors.value = {
    cardholderName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  }

  if (bookingForm.paymentMethod !== 'card') {
    return true
  }

  const cardDigits = bookingForm.payment.cardNumber.replace(/\D/g, '')
  const expiryIsValid = /^(0[1-9]|1[0-2])\/\d{2}$/.test(bookingForm.payment.expiry)
  const cvvIsValid = /^\d{3,4}$/.test(bookingForm.payment.cvv)

  paymentErrors.value = {
    cardholderName: bookingForm.payment.cardholderName.trim() ? '' : 'Required',
    cardNumber: cardDigits.length >= 12 ? '' : 'Enter a valid card number',
    expiry: expiryIsValid ? '' : 'Use MM/YY',
    cvv: cvvIsValid ? '' : 'Enter a valid CVV',
  }

  return Object.values(paymentErrors.value).every((value) => !value)
}

const handleBooking = async () => {
  if (!validatePassengers() || !validatePayment()) return

  isBooking.value = true
  try {
    const cardDigits = bookingForm.payment.cardNumber.replace(/\D/g, '')
    const result = await bookingsStore.createBooking({
      flight: flight.value._id,
      seatClass: bookingForm.seatClass,
      passengers: bookingForm.passengers,
      baggage: {
        checkedBags: Number(bookingForm.baggage.checkedBags || 0),
        cabinBags: Number(bookingForm.baggage.cabinBags || 1),
        priorityBoarding: bookingForm.baggage.priorityBoarding,
      },
      paymentMethod: bookingForm.paymentMethod,
      cardLast4: bookingForm.paymentMethod === 'card' ? cardDigits.slice(-4) : undefined,
    })

    lastBookingRef.value = result.bookingReference
    lastBookingId.value = result._id
    toast.success(`Booking confirmed: ${result.bookingReference}`)

    bookingForm.passengers = [createPassenger()]
    bookingForm.baggage.checkedBags = '0'
    bookingForm.baggage.cabinBags = '1'
    bookingForm.baggage.priorityBoarding = false
    bookingForm.paymentMethod = 'card'
    bookingForm.payment.cardholderName = ''
    bookingForm.payment.cardNumber = ''
    bookingForm.payment.expiry = ''
    bookingForm.payment.cvv = ''
    activePassengerIndex.value = 0
    router.push({ name: 'home' })
  } catch (error) {
    toast.error(error.response?.data?.message || 'Booking failed')
  } finally {
    isBooking.value = false
  }
}

watch(
  () => bookingForm.seatClass,
  () => {
    const validSeatNumbers = new Set(availableCabinSeats.value.map((seat) => seat.seatNumber))
    bookingForm.passengers = bookingForm.passengers
      .slice(0, maxPassengersForClass.value)
      .map((passenger) => ({
        ...passenger,
        seatNumber: validSeatNumbers.has(passenger.seatNumber) ? passenger.seatNumber : '',
      }))

    if (!bookingForm.passengers.length) {
      bookingForm.passengers = [createPassenger()]
    }
    activePassengerIndex.value = Math.min(activePassengerIndex.value, bookingForm.passengers.length - 1)
  }
)

watch(
  availableCabinSeats,
  () => {
    while (bookingForm.passengers.length > maxPassengersForClass.value) {
      bookingForm.passengers.pop()
    }

    if (!bookingForm.passengers.length) {
      bookingForm.passengers.push(createPassenger())
    }
    activePassengerIndex.value = Math.min(activePassengerIndex.value, bookingForm.passengers.length - 1)
  },
  { deep: true }
)

watch(
  flight,
  (value) => {
    if (!value?.seatMap?.length) return

    const firstAvailableClass = ['economy', 'business', 'first'].find((cabinClass) =>
      value.seatMap.some((seat) => seat.cabinClass === cabinClass && seat.status === 'available')
    )

    if (firstAvailableClass && !value.seatMap.some((seat) => seat.cabinClass === bookingForm.seatClass && seat.status === 'available')) {
      bookingForm.seatClass = firstAvailableClass
    }
  },
  { immediate: true }
)

onMounted(() => {
  flightsStore.fetchFlight(route.params.id)
})
</script>
