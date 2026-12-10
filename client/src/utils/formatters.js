export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

export const formatDateTime = (date) => {
  return `${formatDate(date)}, ${formatTime(date)}`
}

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export const formatDuration = (departure, arrival) => {
  const diff = new Date(arrival) - new Date(departure)
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  return `${hours}h ${minutes}m`
}

export const getStatusColor = (status) => {
  const map = {
    scheduled: 'info',
    boarding: 'warning',
    'in-flight': 'info',
    landed: 'success',
    cancelled: 'danger',
    delayed: 'danger',
    confirmed: 'success',
    'checked-in': 'info',
  }
  return map[status] || 'neutral'
}

export const getStatusLabel = (status) => {
  const map = {
    scheduled: 'Scheduled',
    boarding: 'Boarding',
    'in-flight': 'In Flight',
    landed: 'Landed',
    cancelled: 'Cancelled',
    delayed: 'Delayed',
    confirmed: 'Confirmed',
    'checked-in': 'Checked In',
  }
  return map[status] || status
}
