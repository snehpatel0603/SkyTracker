<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-900">Route Map</h1>
      <p class="text-slate-500 mt-1">Explore flight routes across the globe</p>
    </div>

    <!-- Pinned Routes Comparison -->
    <div v-if="pinnedRoutes.length" class="mb-6">
      <div class="flex items-center gap-2 mb-3">
        <h3 class="text-sm font-semibold text-slate-700">Pinned Routes ({{ pinnedRoutes.length }}/3)</h3>
        <button @click="pinnedRoutes = []" class="text-xs text-slate-400 hover:text-red-500">Clear all</button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div
          v-for="(route, i) in pinnedRoutes"
          :key="i"
          class="bg-white rounded-lg border-2 p-4 flex items-center justify-between"
          :style="{ borderColor: pinColors[i] }"
        >
          <div>
            <div class="flex items-center gap-2 mb-1">
              <span class="w-3 h-3 rounded-full" :style="{ backgroundColor: pinColors[i] }" />
              <span class="text-sm font-bold text-slate-900">{{ route.origin.code }} → {{ route.destination.code }}</span>
            </div>
            <p class="text-xs text-slate-500">{{ route.airline }} · {{ route.flightNumber }}</p>
            <div class="flex items-center gap-3 mt-1 text-xs text-slate-600">
              <span>{{ formatCurrency(route.price) }}</span>
              <span>{{ formatDuration(route.departureTime, route.arrivalTime) }}</span>
            </div>
          </div>
          <button @click="unpinRoute(i)" class="p-1 text-slate-400 hover:text-red-500">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Map Container -->
    <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div v-if="isLoading" class="flex justify-center items-center h-[500px]">
        <LoadingSpinner size="lg" />
      </div>
      <div v-else ref="mapContainer" class="w-full relative" style="min-height: 520px">
        <!-- Tooltip is rendered by D3 -->
      </div>
    </div>

    <!-- Legend -->
    <div class="mt-4 flex flex-wrap items-center gap-6 text-xs text-slate-500">
      <div class="flex items-center gap-2">
        <span class="w-3 h-3 rounded-full bg-sky-500" />
        <span>Active Routes</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="w-3 h-3 rounded-full bg-amber-500" />
        <span>Airport</span>
      </div>
      <p>Click a route arc to pin it for comparison (max 3).</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import * as d3 from 'd3'
import { useFlightsStore } from '@/stores/flights'
import { formatCurrency, formatDuration } from '@/utils/formatters'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const flightsStore = useFlightsStore()
const mapContainer = ref(null)
const isLoading = ref(true)
const pinnedRoutes = ref([])
const pinColors = ['#ef4444', '#8b5cf6', '#22c55e']

let resizeObserver = null
let worldData = null

const airportCoords = {
  JFK: [-73.7781, 40.6413], LAX: [-118.4085, 33.9425], ORD: [-87.9048, 41.9742],
  LHR: [-0.4543, 51.4700], DXB: [55.3644, 25.2532], SIN: [103.9915, 1.3644],
  NRT: [140.3929, 35.7720], CDG: [2.5479, 49.0097], SFO: [-122.3750, 37.6213],
  MIA: [-80.2870, 25.7959], SYD: [151.1772, -33.9462], YYZ: [-79.6306, 43.6777],
}

const unpinRoute = (idx) => {
  pinnedRoutes.value.splice(idx, 1)
}

const fetchWorldData = async () => {
  const res = await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
  return await res.json()
}

const drawMap = () => {
  if (!mapContainer.value || !worldData) return

  const container = mapContainer.value
  d3.select(container).selectAll('*').remove()

  const rect = container.getBoundingClientRect()
  const width = rect.width
  const height = Math.max(520, width * 0.5)

  const projection = d3.geoNaturalEarth1()
    .scale(width / 5.5)
    .translate([width / 2, height / 2])

  const path = d3.geoPath().projection(projection)

  const svg = d3.select(container)
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .style('background', '#f8fafc')

  // Ocean
  svg.append('rect')
    .attr('width', width).attr('height', height)
    .attr('fill', '#e0f2fe')

  // Graticule
  svg.append('path')
    .datum(d3.geoGraticule()())
    .attr('d', path)
    .attr('fill', 'none')
    .attr('stroke', '#bae6fd')
    .attr('stroke-width', 0.4)
    .attr('stroke-opacity', 0.6)

  // Countries
  const countries = topojsonFeature(worldData, worldData.objects.countries)
  svg.selectAll('.country')
    .data(countries.features)
    .join('path')
    .attr('class', 'country')
    .attr('d', path)
    .attr('fill', '#e2e8f0')
    .attr('stroke', '#cbd5e1')
    .attr('stroke-width', 0.5)

  // Build unique routes from flights
  const flights = flightsStore.flights
  const routeMap = new Map()
  flights.forEach((f) => {
    const key = `${f.origin.code}-${f.destination.code}`
    if (!routeMap.has(key) && airportCoords[f.origin.code] && airportCoords[f.destination.code]) {
      routeMap.set(key, f)
    }
  })
  const routes = Array.from(routeMap.values())

  // Tooltip
  const tooltip = d3.select(container)
    .append('div')
    .style('position', 'absolute')
    .style('background', '#0f172a')
    .style('color', 'white')
    .style('padding', '10px 14px')
    .style('border-radius', '10px')
    .style('font-size', '12px')
    .style('pointer-events', 'none')
    .style('opacity', 0)
    .style('z-index', 20)
    .style('max-width', '220px')
    .style('line-height', '1.5')

  // Draw route arcs
  const drawArc = (d, color, strokeWidth, opacity, animated) => {
    const source = airportCoords[d.origin.code]
    const target = airportCoords[d.destination.code]
    if (!source || !target) return null

    const sourceXY = projection(source)
    const targetXY = projection(target)

    const dx = targetXY[0] - sourceXY[0]
    const dy = targetXY[1] - sourceXY[1]
    const dist = Math.sqrt(dx * dx + dy * dy)
    const curvature = Math.min(dist * 0.3, 80)

    const midX = (sourceXY[0] + targetXY[0]) / 2
    const midY = (sourceXY[1] + targetXY[1]) / 2 - curvature

    const pathStr = `M${sourceXY[0]},${sourceXY[1]} Q${midX},${midY} ${targetXY[0]},${targetXY[1]}`

    const arcPath = svg.append('path')
      .attr('d', pathStr)
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', strokeWidth)
      .attr('stroke-opacity', opacity)
      .attr('stroke-linecap', 'round')

    if (animated) {
      const totalLength = arcPath.node().getTotalLength()
      arcPath
        .attr('stroke-dasharray', totalLength)
        .attr('stroke-dashoffset', totalLength)
        .transition()
        .duration(1500)
        .ease(d3.easeCubicOut)
        .attr('stroke-dashoffset', 0)
    }

    return arcPath
  }

  // Default route arcs
  routes.forEach((d) => {
    const isPinned = pinnedRoutes.value.some(
      (p) => p.origin.code === d.origin.code && p.destination.code === d.destination.code
    )
    if (isPinned) return

    const arc = drawArc(d, '#0ea5e9', 1.5, 0.4, false)
    if (!arc) return

    arc
      .style('cursor', 'pointer')
      .on('mouseenter', function (event) {
        d3.select(this).attr('stroke-opacity', 0.9).attr('stroke-width', 3)
        tooltip.style('opacity', 1).html(
          `<strong>${d.flightNumber}</strong> · ${d.airline}<br>` +
          `<span style="color:#7dd3fc">${d.origin.code} → ${d.destination.code}</span><br>` +
          `Price: <strong>${formatCurrency(d.price)}</strong><br>` +
          `Duration: ${formatDuration(d.departureTime, d.arrivalTime)}`
        )
      })
      .on('mousemove', function (event) {
        tooltip
          .style('left', `${event.offsetX + 15}px`)
          .style('top', `${event.offsetY - 15}px`)
      })
      .on('mouseleave', function () {
        d3.select(this).attr('stroke-opacity', 0.4).attr('stroke-width', 1.5)
        tooltip.style('opacity', 0)
      })
      .on('click', function (event) {
        event.stopPropagation()
        if (pinnedRoutes.value.length < 3) {
          const alreadyPinned = pinnedRoutes.value.some(
            (p) => p.origin.code === d.origin.code && p.destination.code === d.destination.code
          )
          if (!alreadyPinned) {
            pinnedRoutes.value.push(d)
          }
        }
      })
  })

  // Pinned route arcs (thicker, colored, animated)
  pinnedRoutes.value.forEach((d, i) => {
    drawArc(d, pinColors[i], 3, 0.9, true)
  })

  // Airport dots
  const usedAirports = new Set()
  routes.forEach((f) => {
    usedAirports.add(f.origin.code)
    usedAirports.add(f.destination.code)
  })

  const airportEntries = Array.from(usedAirports)
    .filter((code) => airportCoords[code])
    .map((code) => ({ code, coords: airportCoords[code] }))

  svg.selectAll('.airport')
    .data(airportEntries)
    .join('circle')
    .attr('class', 'airport')
    .attr('cx', (d) => projection(d.coords)[0])
    .attr('cy', (d) => projection(d.coords)[1])
    .attr('r', 4)
    .attr('fill', '#f59e0b')
    .attr('stroke', '#fff')
    .attr('stroke-width', 1.5)

  // Airport labels
  svg.selectAll('.airport-label')
    .data(airportEntries)
    .join('text')
    .attr('class', 'airport-label')
    .attr('x', (d) => projection(d.coords)[0])
    .attr('y', (d) => projection(d.coords)[1] - 8)
    .attr('text-anchor', 'middle')
    .attr('fill', '#334155')
    .attr('font-size', '10px')
    .attr('font-weight', '600')
    .text((d) => d.code)
}

// Simple topojson feature extractor (avoids needing topojson-client package)
function topojsonFeature(topology, object) {
  const arcs = topology.arcs
  function arcToCoords(arcIndex) {
    let arc = arcs[arcIndex < 0 ? ~arcIndex : arcIndex]
    let coords = []
    let x = 0, y = 0
    for (const [dx, dy] of arc) {
      x += dx; y += dy
      coords.push([
        x * topology.transform.scale[0] + topology.transform.translate[0],
        y * topology.transform.scale[1] + topology.transform.translate[1]
      ])
    }
    if (arcIndex < 0) coords.reverse()
    return coords
  }
  function ringToCoords(ring) {
    let coords = []
    for (const arcIdx of ring) {
      const c = arcToCoords(arcIdx)
      coords.push(...(coords.length ? c.slice(1) : c))
    }
    return coords
  }
  function geometryToFeature(geom) {
    let coordinates
    switch (geom.type) {
      case 'Polygon':
        coordinates = geom.arcs.map(ringToCoords)
        break
      case 'MultiPolygon':
        coordinates = geom.arcs.map(polygon => polygon.map(ringToCoords))
        break
      default:
        coordinates = []
    }
    return {
      type: 'Feature',
      properties: geom.properties || {},
      geometry: { type: geom.type, coordinates }
    }
  }
  return {
    type: 'FeatureCollection',
    features: object.geometries.map(geometryToFeature)
  }
}

watch(pinnedRoutes, () => nextTick(drawMap), { deep: true })

onMounted(async () => {
  try {
    const [wd] = await Promise.all([
      fetchWorldData(),
      flightsStore.fetchFlights({ limit: 100 }),
    ])
    worldData = wd
    isLoading.value = false
    await nextTick()
    drawMap()

    if (mapContainer.value) {
      resizeObserver = new ResizeObserver(() => drawMap())
      resizeObserver.observe(mapContainer.value)
    }
  } catch (err) {
    console.error('Failed to load map data:', err)
    isLoading.value = false
  }
})

onUnmounted(() => {
  if (resizeObserver) resizeObserver.disconnect()
})
</script>
