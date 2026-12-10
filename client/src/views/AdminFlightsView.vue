<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Manage Flights</h1>
        <p class="text-slate-500 mt-1">Create, update, and manage all flights</p>
      </div>
      <BaseButton @click="openCreateModal">
        <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Add Flight
      </BaseButton>
    </div>

    <DataTable
      :columns="columns"
      :data="flightsStore.flights"
      :sort-by="flightsStore.filters.sortBy"
      :sort-order="flightsStore.filters.sortOrder"
      :loading="flightsStore.isLoading"
      @sort="handleSort"
    >
      <template #cell-route="{ row }">
        <span class="font-medium">{{ row.origin.code }} → {{ row.destination.code }}</span>
      </template>
      <template #cell-departureTime="{ row }">
        {{ formatDateTime(row.departureTime) }}
      </template>
      <template #cell-status="{ row }">
        <BaseSelect
          :modelValue="row.status"
          @update:modelValue="(val) => updateStatus(row._id, val)"
          :options="statusOptions"
          class="w-32"
        />
      </template>
      <template #cell-price="{ row }">
        {{ formatCurrency(row.price) }}
      </template>
      <template #cell-seats="{ row }">
        {{ row.availableSeats }}/{{ row.totalSeats }}
      </template>
      <template #cell-actions="{ row }">
        <div class="flex items-center gap-2">
          <button @click="openEditModal(row)" class="text-sky-600 hover:text-sky-800 text-sm font-medium">Edit</button>
          <button @click="handleDelete(row._id)" class="text-red-600 hover:text-red-800 text-sm font-medium">Delete</button>
        </div>
      </template>
    </DataTable>

    <div class="mt-4">
      <Pagination
        :current-page="flightsStore.pagination.page"
        :total-pages="flightsStore.pagination.pages"
        :total-items="flightsStore.pagination.total"
        @page-change="handlePageChange"
      />
    </div>

    <!-- Flight Form Modal -->
    <BaseModal v-model="showFormModal" :title="editingFlight ? 'Edit Flight' : 'Create Flight'" size="lg">
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput v-model="form.flightNumber" label="Flight Number" placeholder="SK123" />
          <BaseInput v-model="form.airline" label="Airline" placeholder="SkyTracker Air" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput v-model="form.originCity" label="Origin City" placeholder="New York" />
          <BaseInput v-model="form.originCode" label="Origin Code" placeholder="JFK" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput v-model="form.destinationCity" label="Destination City" placeholder="Los Angeles" />
          <BaseInput v-model="form.destinationCode" label="Destination Code" placeholder="LAX" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput v-model="form.departureTime" label="Departure" type="datetime-local" />
          <BaseInput v-model="form.arrivalTime" label="Arrival" type="datetime-local" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BaseInput v-model="form.price" label="Price ($)" type="number" placeholder="299" />
          <BaseInput v-model="form.totalSeats" label="Total Seats" type="number" placeholder="180" />
          <BaseInput v-model="form.availableSeats" label="Available Seats" type="number" placeholder="180" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BaseSelect v-model="form.aircraftCode" label="Aircraft" :options="aircraftOptions" />
          <BaseInput v-model="form.gate" label="Gate" placeholder="A1" />
          <BaseInput v-model="form.terminal" label="Terminal" placeholder="T1" />
        </div>
      </form>
      <template #footer>
        <div class="flex justify-end gap-3">
          <BaseButton variant="secondary" @click="showFormModal = false">Cancel</BaseButton>
          <BaseButton :loading="isSubmitting" @click="handleSubmit">
            {{ editingFlight ? 'Update' : 'Create' }}
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useFlightsStore } from '@/stores/flights'
import { formatDateTime, formatCurrency } from '@/utils/formatters'
import DataTable from '@/components/common/DataTable.vue'
import Pagination from '@/components/common/Pagination.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseModal from '@/components/common/BaseModal.vue'

const toast = useToast()
const flightsStore = useFlightsStore()

const showFormModal = ref(false)
const editingFlight = ref(null)
const isSubmitting = ref(false)

const columns = [
  { key: 'flightNumber', label: 'Flight #', sortable: true },
  { key: 'route', label: 'Route' },
  { key: 'departureTime', label: 'Departure', sortable: true },
  { key: 'status', label: 'Status' },
  { key: 'price', label: 'Price', sortable: true },
  { key: 'seats', label: 'Seats' },
  { key: 'actions', label: 'Actions' },
]

const statusOptions = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'boarding', label: 'Boarding' },
  { value: 'in-flight', label: 'In Flight' },
  { value: 'landed', label: 'Landed' },
  { value: 'delayed', label: 'Delayed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const aircraftOptions = [
  { value: 'A320', label: 'Airbus A320neo' },
  { value: 'A321', label: 'Airbus A321XLR' },
  { value: 'B737', label: 'Boeing 737-800' },
  { value: 'B787', label: 'Boeing 787-9 Dreamliner' },
  { value: 'B777', label: 'Boeing 777-300ER' },
  { value: 'A350', label: 'Airbus A350-900' },
  { value: 'A380', label: 'Airbus A380-800' },
]

const defaultForm = {
  flightNumber: '', airline: '',
  originCity: '', originCode: '',
  destinationCity: '', destinationCode: '',
  departureTime: '', arrivalTime: '',
  price: '', totalSeats: '', availableSeats: '',
  aircraftCode: 'B737', gate: '', terminal: '',
}

const form = reactive({ ...defaultForm })

const toLocalDatetime = (d) => {
  if (!d) return ''
  const date = new Date(d)
  const offset = date.getTimezoneOffset()
  const local = new Date(date.getTime() - offset * 60000)
  return local.toISOString().slice(0, 16)
}

const openCreateModal = () => {
  editingFlight.value = null
  Object.assign(form, defaultForm)
  showFormModal.value = true
}

const openEditModal = (flight) => {
  editingFlight.value = flight
  Object.assign(form, {
    flightNumber: flight.flightNumber,
    airline: flight.airline,
    originCity: flight.origin.city,
    originCode: flight.origin.code,
    destinationCity: flight.destination.city,
    destinationCode: flight.destination.code,
    departureTime: toLocalDatetime(flight.departureTime),
    arrivalTime: toLocalDatetime(flight.arrivalTime),
    price: flight.price,
    totalSeats: flight.totalSeats,
    availableSeats: flight.availableSeats,
    aircraftCode: flight.aircraftCode || aircraftOptions.find((option) => option.label === flight.aircraft)?.value || 'B737',
    gate: flight.gate || '',
    terminal: flight.terminal || '',
  })
  showFormModal.value = true
}

const buildPayload = () => ({
  flightNumber: form.flightNumber,
  airline: form.airline,
  origin: { city: form.originCity, code: form.originCode },
  destination: { city: form.destinationCity, code: form.destinationCode },
  departureTime: new Date(form.departureTime).toISOString(),
  arrivalTime: new Date(form.arrivalTime).toISOString(),
  price: Number(form.price),
  totalSeats: Number(form.totalSeats),
  availableSeats: Number(form.availableSeats),
  aircraft: aircraftOptions.find((option) => option.value === form.aircraftCode)?.label || form.aircraftCode,
  aircraftCode: form.aircraftCode,
  gate: form.gate || null,
  terminal: form.terminal || null,
})

const handleSubmit = async () => {
  isSubmitting.value = true
  try {
    if (editingFlight.value) {
      await flightsStore.updateFlight(editingFlight.value._id, buildPayload())
      toast.success('Flight updated')
    } else {
      await flightsStore.createFlight(buildPayload())
      toast.success('Flight created')
    }
    showFormModal.value = false
    flightsStore.fetchFlights()
  } catch (err) {
    toast.error(err.response?.data?.message || err.response?.data?.errors?.[0]?.message || 'Operation failed')
  } finally {
    isSubmitting.value = false
  }
}

const updateStatus = async (id, status) => {
  try {
    await flightsStore.updateFlight(id, { status })
    toast.success('Status updated')
  } catch (err) {
    toast.error('Failed to update status')
  }
}

const handleDelete = async (id) => {
  if (!confirm('Are you sure you want to delete this flight?')) return
  try {
    await flightsStore.deleteFlight(id)
    toast.success('Flight deleted')
  } catch (err) {
    toast.error('Failed to delete flight')
  }
}

const handleSort = (key) => {
  const newOrder = flightsStore.filters.sortBy === key && flightsStore.filters.sortOrder === 'asc' ? 'desc' : 'asc'
  flightsStore.setFilters({ sortBy: key, sortOrder: newOrder })
  flightsStore.fetchFlights()
}

const handlePageChange = (page) => {
  flightsStore.pagination.page = page
  flightsStore.fetchFlights()
}

onMounted(() => flightsStore.fetchFlights({ limit: 20 }))
</script>
