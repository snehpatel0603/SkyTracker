import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

const storageKey = 'skytracker-portfolio-demo-v1'
const sampleAccounts = [
  { id: 'sample-passenger', name: 'Alex Morgan', role: 'passenger' },
  { id: 'sample-manager', name: 'Jamie Chen', role: 'manager' },
]

function sampleBookings() {
  const now = new Date()
  const travelDay = new Date(now)
  travelDay.setDate(travelDay.getDate() + 1)
  travelDay.setHours(8, 0, 0, 0)

  return [{
    reference: 'DEMO-YYZ104',
    accountId: sampleAccounts[0].id,
    accountName: sampleAccounts[0].name,
    flightNumber: 'NF 101',
    airline: 'Northstar Air',
    origin: 'YYZ',
    destination: 'YVR',
    departureTime: travelDay.toISOString(),
    seatClass: 'economy',
    travelers: 1,
    total: 248,
    status: 'confirmed',
    createdAt: now.toISOString(),
  }]
}

function readDemo() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? {}
  } catch {
    return {}
  }
}

export const useDemoStore = defineStore('portfolio-demo', () => {
  const saved = readDemo()
  const profiles = ref(Array.isArray(saved.profiles) ? saved.profiles : [])
  const activeId = ref(saved.activeId ?? null)
  const bookings = ref(Array.isArray(saved.bookings) ? saved.bookings : sampleBookings())

  const accounts = computed(() => [...sampleAccounts, ...profiles.value])
  const account = computed(() => accounts.value.find(entry => entry.id === activeId.value) ?? null)
  const myBookings = computed(() => bookings.value.filter(booking => booking.accountId === account.value?.id))

  watch([profiles, activeId, bookings], () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        profiles: profiles.value,
        activeId: activeId.value,
        bookings: bookings.value,
      }))
    } catch {
      // The demo can still run for this page visit when browser storage is unavailable.
    }
  }, { deep: true, flush: 'sync' })

  function signIn(id) {
    if (!accounts.value.some(entry => entry.id === id)) return false
    activeId.value = id
    return true
  }

  function signOut() {
    activeId.value = null
  }

  function createProfile(name) {
    const displayName = name.trim()
    if (!displayName || displayName.length > 40) return null

    const profile = { id: crypto.randomUUID(), name: displayName, role: 'passenger' }
    profiles.value.push(profile)
    signIn(profile.id)
    return profile
  }

  function createBooking(details) {
    if (account.value?.role !== 'passenger') return null
    if (!Number.isInteger(details.travelers) || details.travelers < 1 || details.travelers > 6) return null
    if (!Number.isFinite(details.total) || details.total < 0) return null

    const booking = {
      ...details,
      reference: 'DEMO-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
      accountId: account.value.id,
      accountName: account.value.name,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    }
    bookings.value.unshift(booking)
    return booking
  }

  function cancelBooking(reference) {
    const booking = myBookings.value.find(entry => entry.reference === reference)
    if (account.value?.role !== 'passenger' || booking?.status !== 'confirmed') return false

    booking.status = 'cancelled'
    return true
  }

  return { accounts, account, bookings, myBookings, signIn, signOut, createProfile, createBooking, cancelBooking }
})
