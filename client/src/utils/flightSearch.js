export const airports = [
  { city: 'Amsterdam', code: 'AMS', country: 'Netherlands' },
  { city: 'Atlanta', code: 'ATL', country: 'United States' },
  { city: 'Auckland', code: 'AKL', country: 'New Zealand' },
  { city: 'Bangkok', code: 'BKK', country: 'Thailand' },
  { city: 'Barcelona', code: 'BCN', country: 'Spain' },
  { city: 'Berlin', code: 'BER', country: 'Germany' },
  { city: 'Chicago', code: 'ORD', country: 'United States' },
  { city: 'Delhi', code: 'DEL', country: 'India' },
  { city: 'Denver', code: 'DEN', country: 'United States' },
  { city: 'Doha', code: 'DOH', country: 'Qatar' },
  { city: 'Dubai', code: 'DXB', country: 'United Arab Emirates' },
  { city: 'Dublin', code: 'DUB', country: 'Ireland' },
  { city: 'Frankfurt', code: 'FRA', country: 'Germany' },
  { city: 'Hong Kong', code: 'HKG', country: 'Hong Kong' },
  { city: 'Istanbul', code: 'IST', country: 'Turkey' },
  { city: 'London', code: 'LHR', country: 'United Kingdom' },
  { city: 'Los Angeles', code: 'LAX', country: 'United States' },
  { city: 'Madrid', code: 'MAD', country: 'Spain' },
  { city: 'Mexico City', code: 'MEX', country: 'Mexico' },
  { city: 'Miami', code: 'MIA', country: 'United States' },
  { city: 'Montreal', code: 'YUL', country: 'Canada' },
  { city: 'New York', code: 'JFK', country: 'United States' },
  { city: 'Paris', code: 'CDG', country: 'France' },
  { city: 'Rome', code: 'FCO', country: 'Italy' },
  { city: 'San Francisco', code: 'SFO', country: 'United States' },
  { city: 'Sao Paulo', code: 'GRU', country: 'Brazil' },
  { city: 'Seattle', code: 'SEA', country: 'United States' },
  { city: 'Seoul', code: 'ICN', country: 'South Korea' },
  { city: 'Singapore', code: 'SIN', country: 'Singapore' },
  { city: 'Sydney', code: 'SYD', country: 'Australia' },
  { city: 'Tokyo', code: 'NRT', country: 'Japan' },
  { city: 'Toronto', code: 'YYZ', country: 'Canada' },
  { city: 'Vancouver', code: 'YVR', country: 'Canada' },
  { city: 'Vienna', code: 'VIE', country: 'Austria' },
  { city: 'Zurich', code: 'ZRH', country: 'Switzerland' },
]

export const tripTypeOptions = [
  { value: 'round-trip', label: 'Round trip' },
  { value: 'one-way', label: 'One way' },
]

export const classOptions = [
  { value: 'economy', label: 'Economy' },
  { value: 'business', label: 'Business' },
  { value: 'first', label: 'First Class' },
]

export const travelerOptions = Array.from({ length: 6 }, (_, index) => ({
  value: String(index + 1),
  label: `${index + 1} traveler${index === 0 ? '' : 's'}`,
}))

export const sortOptions = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: Low to high' },
  { value: 'price-desc', label: 'Price: High to low' },
  { value: 'duration-asc', label: 'Duration: Shortest first' },
  { value: 'departure-asc', label: 'Departure: Earliest first' },
]

export const cabinLabels = {
  economy: 'Economy',
  business: 'Business',
  first: 'First Class',
}

export const cabinDescriptions = {
  economy: 'Smart-value fares for flexible travelers who want speed and clear pricing.',
  business: 'Priority treatment, a more private cabin, and a noticeably smoother airport day.',
  first: 'Maximum privacy, premium attention, and the most elevated way to fly.',
}

export const classMultipliers = {
  economy: 1,
  business: 2.5,
  first: 4,
}

export const airportLabel = (code) => {
  const airport = airports.find((item) => item.code === code)
  return airport ? `${airport.city} (${airport.code})` : code
}

export const airportDisplay = (airport) =>
  `${airport.city} (${airport.code})`

const normalizeAirportQuery = (query) => {
  const raw = query.trim().toLowerCase()
  const codeMatch = raw.match(/\(([a-z]{3})\)/i)
  const compact = raw.replace(/[(),]/g, ' ').replace(/\s+/g, ' ').trim()
  return {
    raw,
    compact,
    code: codeMatch ? codeMatch[1].toLowerCase() : '',
  }
}

const scoreAirportMatch = (airport, normalizedQuery) => {
  const code = airport.code.toLowerCase()
  const city = airport.city.toLowerCase()
  const country = airport.country.toLowerCase()

  if (normalizedQuery.code && code === normalizedQuery.code) return 120
  if (code === normalizedQuery.raw || code === normalizedQuery.compact) return 100
  if (city === normalizedQuery.raw || city === normalizedQuery.compact) return 95
  if (code.startsWith(normalizedQuery.raw) || code.startsWith(normalizedQuery.compact)) return 85
  if (city.startsWith(normalizedQuery.raw) || city.startsWith(normalizedQuery.compact)) return 75
  if (country.startsWith(normalizedQuery.raw) || country.startsWith(normalizedQuery.compact)) return 65
  if (city.includes(normalizedQuery.raw) || city.includes(normalizedQuery.compact)) return 55
  if (country.includes(normalizedQuery.raw) || country.includes(normalizedQuery.compact)) return 45
  if (`${city} ${country}`.includes(normalizedQuery.compact)) return 35
  return 0
}

export const findAirportMatches = (query, excludeCode = '', limit = 6) => {
  const normalizedQuery = normalizeAirportQuery(query)

  if (!normalizedQuery.raw) {
    return airports.filter((airport) => airport.code !== excludeCode).slice(0, limit)
  }

  return airports
    .filter((airport) => airport.code !== excludeCode)
    .map((airport) => ({
      airport,
      score: scoreAirportMatch(airport, normalizedQuery),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.airport.city.localeCompare(b.airport.city))
    .slice(0, limit)
    .map((item) => item.airport)
}

export const resolveAirport = (query, excludeCode = '') => {
  if (!query.trim()) return null

  const matches = findAirportMatches(query, excludeCode, 1)
  return matches[0] || null
}
