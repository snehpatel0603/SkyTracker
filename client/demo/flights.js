import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useDemoStore } from './store.js'

const airports = {
  YYZ: { code: 'YYZ', city: 'Toronto' },
  YVR: { code: 'YVR', city: 'Vancouver' },
  YUL: { code: 'YUL', city: 'Montreal' },
  YOW: { code: 'YOW', city: 'Ottawa' },
}

// Each sample schedule repeats daily so the date picker stays useful across visits.
const schedules = [
  {
    flightNumber: 'NF 101', airline: 'Northstar Air', from: 'YYZ', to: 'YVR',
    hour: 8, duration: 305, price: 248, seats: 47, aircraft: 'Airbus A321', gate: 'D14',
  },
  {
    flightNumber: 'SC 216', airline: 'Summit Connect', from: 'YYZ', to: 'YVR',
    hour: 11, duration: 315, price: 195, seats: 23, aircraft: 'Boeing 737', gate: 'B08',
  },
  {
    flightNumber: 'PC 309', airline: 'Pacific Crest', from: 'YYZ', to: 'YVR',
    hour: 16, duration: 295, price: 289, seats: 5, aircraft: 'Airbus A220', gate: 'C21',
  },
  {
    flightNumber: 'NF 102', airline: 'Northstar Air', from: 'YVR', to: 'YYZ',
    hour: 9, duration: 275, price: 229, seats: 38, aircraft: 'Airbus A321', gate: 'D17',
  },
  {
    flightNumber: 'SC 217', airline: 'Summit Connect', from: 'YVR', to: 'YYZ',
    hour: 14, duration: 280, price: 185, seats: 18, aircraft: 'Boeing 737', gate: 'B12',
  },
  {
    flightNumber: 'NF 121', airline: 'Northstar Air', from: 'YYZ', to: 'YUL',
    hour: 13, duration: 80, price: 109, seats: 28, aircraft: 'Airbus A220', gate: 'D04',
  },
  {
    flightNumber: 'NF 122', airline: 'Northstar Air', from: 'YUL', to: 'YYZ',
    hour: 15, duration: 85, price: 115, seats: 35, aircraft: 'Airbus A220', gate: 'A03',
  },
  {
    flightNumber: 'SC 241', airline: 'Summit Connect', from: 'YYZ', to: 'YOW',
    hour: 10, duration: 65, price: 92, seats: 14, aircraft: 'Embraer E195', gate: 'D06',
  },
  {
    flightNumber: 'SC 242', airline: 'Summit Connect', from: 'YOW', to: 'YYZ',
    hour: 17, duration: 70, price: 97, seats: 26, aircraft: 'Embraer E195', gate: 'A07',
  },
]

const normalize = (value) => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').trim()

function matchesAirport(code, query, airport) {
  if (code) return code === airport.code
  if (!query) return true
  return normalize(`${airport.city} ${airport.code}`).includes(normalize(query))
}

function localDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function sampleDepartureDate(value) {
  if (!value) {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    return tomorrow
  }
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T12:00:00`)
  return localDate(date) === value ? date : null
}

function createFlight(schedule, date, bookings) {
  const departure = new Date(date)
  departure.setHours(schedule.hour, 0, 0, 0)
  const arrival = new Date(departure.getTime() + schedule.duration * 60_000)
  const departureTime = departure.toISOString()
  const reservedSeats = bookings
    .filter(booking => booking.status === 'confirmed' && booking.flightNumber === schedule.flightNumber && booking.departureTime === departureTime)
    .reduce((total, booking) => total + booking.travelers, 0)

  return {
    _id: schedule.flightNumber,
    flightNumber: schedule.flightNumber,
    airline: schedule.airline,
    origin: airports[schedule.from],
    destination: airports[schedule.to],
    departureDate: localDate(departure),
    departureTime,
    arrivalTime: arrival.toISOString(),
    price: schedule.price,
    availableSeats: Math.max(0, schedule.seats - reservedSeats),
    status: 'scheduled',
    aircraft: schedule.aircraft,
    terminal: '1',
    gate: schedule.gate,
  }
}

export function findDemoFlight(flightNumber, departureDate, bookings = []) {
  const schedule = schedules.find((flight) => flight.flightNumber === flightNumber)
  const date = sampleDepartureDate(departureDate)
  return schedule && date ? createFlight(schedule, date, bookings) : null
}

export const useFlightsStore = defineStore('flights', () => {
  const flights = ref([])
  const demo = useDemoStore()

  function fetchFlights(params = {}) {
    const date = sampleDepartureDate(params.departureDate)
    if (!date) {
      flights.value = []
      return
    }

    const search = normalize(params.search || '')
    const seats = Number(params.minAvailableSeats || 1)
    flights.value = schedules
      .filter((flight) => matchesAirport(params.originCode, params.originQuery, airports[flight.from]))
      .filter((flight) => matchesAirport(params.destinationCode, params.destinationQuery, airports[flight.to]))
      .filter((flight) => !params.airline || flight.airline === params.airline)
      .filter((flight) => {
        const origin = airports[flight.from]
        const destination = airports[flight.to]
        const searchText = [flight.flightNumber, flight.airline, origin.city, origin.code, destination.city, destination.code]
        return normalize(searchText.join(' ')).includes(search)
      })
      .map((flight) => createFlight(flight, date, demo.bookings))
      .filter((flight) => flight.availableSeats >= seats)
  }

  return { flights, fetchFlights, isLoading: false }
})
