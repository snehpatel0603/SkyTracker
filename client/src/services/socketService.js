import { ref } from 'vue'
import { io } from 'socket.io-client'

const socket = ref(null)
const isConnected = ref(false)
const flightUpdates = ref([])
const joinedRooms = {
  userId: null,
  admin: false,
}

const emitPendingRooms = () => {
  if (!socket.value?.connected) return

  if (joinedRooms.userId) {
    socket.value.emit('join:user', joinedRooms.userId)
  }

  if (joinedRooms.admin) {
    socket.value.emit('join:admin')
  }
}

const connect = () => {
  if (socket.value?.connected) return

  socket.value = io({
    transports: ['websocket', 'polling'],
  })

  socket.value.on('connect', () => {
    isConnected.value = true
    emitPendingRooms()
  })

  socket.value.on('disconnect', () => {
    isConnected.value = false
  })

  socket.value.on('flight:updated', (flight) => {
    flightUpdates.value.unshift({
      ...flight,
      _receivedAt: new Date(),
    })
    if (flightUpdates.value.length > 20) {
      flightUpdates.value.pop()
    }
  })
}

const joinUserRoom = (userId) => {
  joinedRooms.userId = userId
  emitPendingRooms()
}

const joinAdminRoom = () => {
  joinedRooms.admin = true
  emitPendingRooms()
}

const onBookingConfirmed = (callback) => {
  if (socket.value) {
    socket.value.on('booking:confirmed', callback)
  }
}

const onBookingUpdated = (callback) => {
  if (socket.value) {
    socket.value.on('booking:updated', callback)
  }
}

const onFlightUpdated = (callback) => {
  if (socket.value) {
    socket.value.on('flight:updated', callback)
  }
}

const off = (event, callback) => {
  if (socket.value) {
    socket.value.off(event, callback)
  }
}

const disconnect = () => {
  if (socket.value) {
    socket.value.disconnect()
    socket.value = null
    isConnected.value = false
  }
  joinedRooms.userId = null
  joinedRooms.admin = false
}

export default {
  connect,
  disconnect,
  joinUserRoom,
  joinAdminRoom,
  onBookingConfirmed,
  onBookingUpdated,
  onFlightUpdated,
  off,
  isConnected,
  flightUpdates,
}
