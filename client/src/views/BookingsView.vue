<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-slate-900">My Bookings</h1>
      <p class="text-slate-500 mt-1">View and manage your flight bookings</p>
    </div>

    <div v-if="bookingsStore.isLoading" class="flex justify-center py-20">
      <LoadingSpinner size="lg" />
    </div>

    <template v-else>
      <div v-if="bookingsStore.bookings.length" class="space-y-4">
        <div
          v-for="booking in bookingsStore.bookings"
          :key="booking._id"
          class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
        >
          <button type="button" class="block w-full p-6 text-left transition hover:bg-sky-50/40" @click="router.push(`/bookings/${booking._id}`)">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div class="flex items-center gap-3">
                <span class="text-sm font-mono font-semibold text-sky-600 bg-sky-50 px-2.5 py-1 rounded-lg">
                  {{ booking.bookingReference }}
                </span>
                <BaseBadge :variant="getStatusColor(booking.status)">
                  {{ getStatusLabel(booking.status) }}
                </BaseBadge>
              </div>
              <p class="text-xs text-slate-400">Booked {{ formatDate(booking.createdAt) }}</p>
            </div>

            <div v-if="booking.flight" class="flex flex-col sm:flex-row sm:items-center gap-6">
              <!-- Flight Info -->
              <div class="flex items-center gap-4 flex-1">
                <div class="text-center">
                  <p class="text-xl font-bold text-slate-900">{{ booking.flight.origin?.code }}</p>
                  <p class="text-xs text-slate-500">{{ booking.flight.origin?.city }}</p>
                </div>
                <div class="flex items-center gap-1 text-slate-300">
                  <div class="h-px w-8 bg-current" />
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
                  </svg>
                  <div class="h-px w-8 bg-current" />
                </div>
                <div class="text-center">
                  <p class="text-xl font-bold text-slate-900">{{ booking.flight.destination?.code }}</p>
                  <p class="text-xs text-slate-500">{{ booking.flight.destination?.city }}</p>
                </div>
              </div>

              <!-- Details -->
              <div class="flex flex-wrap items-center gap-4 text-sm">
                <div>
                  <p class="text-slate-500">Flight</p>
                  <p class="font-medium text-slate-900">{{ booking.flight.flightNumber }}</p>
                </div>
                <div>
                  <p class="text-slate-500">Date</p>
                  <p class="font-medium text-slate-900">{{ formatDate(booking.flight.departureTime) }}</p>
                </div>
                <div>
                  <p class="text-slate-500">Class</p>
                  <p class="font-medium text-slate-900 capitalize">{{ booking.seatClass }}</p>
                </div>
                <div>
                  <p class="text-slate-500">Passengers</p>
                  <p class="font-medium text-slate-900">{{ booking.passengers?.length || 0 }}</p>
                </div>
                <div>
                  <p class="text-slate-500">Total</p>
                  <p class="font-semibold text-sky-600">{{ formatCurrency(booking.totalPrice) }}</p>
                </div>
              </div>
            </div>
          </button>

          <!-- Actions -->
          <div v-if="booking.status === 'confirmed'" class="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
            <BaseButton
              variant="secondary"
              size="sm"
              @click="router.push(`/bookings/${booking._id}`)"
            >
              Details
            </BaseButton>
            <BaseButton
              variant="danger"
              size="sm"
              :loading="cancellingId === booking._id"
              @click.stop="handleCancel(booking._id)"
            >
              Cancel Booking
            </BaseButton>
          </div>
        </div>
      </div>

      <EmptyState
        v-else
        title="No bookings yet"
        description="Browse available flights and book your first trip."
        actionText="Browse Flights"
        @action="router.push('/flights')"
      />
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useBookingsStore } from '@/stores/bookings'
import { formatDate, formatCurrency, getStatusColor, getStatusLabel } from '@/utils/formatters'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import BaseBadge from '@/components/common/BaseBadge.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const router = useRouter()
const toast = useToast()
const bookingsStore = useBookingsStore()
const cancellingId = ref(null)

const handleCancel = async (id) => {
  cancellingId.value = id
  try {
    await bookingsStore.cancelBooking(id)
    toast.success('Booking cancelled successfully')
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to cancel booking')
  } finally {
    cancellingId.value = null
  }
}

onMounted(() => bookingsStore.fetchBookings())
</script>
