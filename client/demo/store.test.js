import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { createPinia } from 'pinia'
import { useDemoStore } from './store.js'
import { findDemoFlight } from './flights.js'

const flight = {
  flightNumber: 'NF 101',
  airline: 'Northstar Air',
  origin: 'YYZ',
  destination: 'YVR',
  departureTime: '2027-03-05T15:00:00.000Z',
  seatClass: 'economy',
  travelers: 1,
  total: 248,
}

beforeEach(() => {
  const entries = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => entries.get(key) ?? null,
      setItem: (key, value) => entries.set(key, value),
    },
  })
})

test('sample account roles are separate and new profiles are passengers', () => {
  const demo = useDemoStore(createPinia())
  assert.equal(demo.createBooking(flight), null)
  assert.equal(demo.signIn('unknown-profile'), false)
  assert.equal(demo.signIn('sample-manager'), true)
  assert.equal(demo.account.role, 'manager')
  assert.equal(demo.createBooking(flight), null)
  assert.equal(demo.createProfile('   '), null)
  assert.equal(demo.createProfile('Sample traveler').role, 'passenger')
  assert.equal(demo.account.name, 'Sample traveler')
})

test('profiles and bookings survive reload and only their passenger can cancel', () => {
  const demo = useDemoStore(createPinia())
  const profile = demo.createProfile('Sample traveler')
  const booking = demo.createBooking(flight)
  assert.equal(booking.status, 'confirmed')

  const reloaded = useDemoStore(createPinia())
  assert.equal(reloaded.account.id, profile.id)
  assert.equal(reloaded.myBookings[0].reference, booking.reference)

  reloaded.signIn('sample-passenger')
  assert.equal(reloaded.cancelBooking(booking.reference), false)
  reloaded.signIn('sample-manager')
  assert.equal(reloaded.bookings.find(entry => entry.reference === booking.reference).status, 'confirmed')
  assert.equal(reloaded.cancelBooking(booking.reference), false)

  reloaded.signIn(profile.id)
  assert.equal(reloaded.cancelBooking(booking.reference), true)
  assert.equal(useDemoStore(createPinia()).myBookings[0].status, 'cancelled')
})

test('confirmed bookings reserve seats for one departure and cancellation restores them', () => {
  const demo = useDemoStore(createPinia())
  demo.signIn('sample-passenger')
  const date = '2027-03-05'
  const seats = findDemoFlight(flight.flightNumber, date).availableSeats
  const { departureTime } = findDemoFlight(flight.flightNumber, date)
  const booking = demo.createBooking({ ...flight, departureTime, travelers: 2 })

  assert.equal(findDemoFlight(flight.flightNumber, date, demo.bookings).availableSeats, seats - 2)
  assert.equal(findDemoFlight(flight.flightNumber, '2027-03-06', demo.bookings).availableSeats, seats)

  demo.cancelBooking(booking.reference)
  assert.equal(findDemoFlight(flight.flightNumber, date, demo.bookings).availableSeats, seats)
})
