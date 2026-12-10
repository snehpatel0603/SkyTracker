<template>
  <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
    <h3 class="text-lg font-semibold text-slate-900 mb-4">Flight Status Distribution</h3>
    <div v-if="!data || data.length === 0" class="flex items-center justify-center h-64 text-sm text-slate-400">
      No status data available
    </div>
    <template v-else>
      <div ref="chartContainer" class="w-full flex justify-center" style="min-height: 220px" />
      <!-- Legend -->
      <div class="flex flex-wrap justify-center gap-4 mt-4">
        <div v-for="item in data" :key="item.status" class="flex items-center gap-2 text-sm">
          <span class="w-3 h-3 rounded-full" :style="{ backgroundColor: statusColors[item.status] || '#94a3b8' }" />
          <span class="text-slate-600 capitalize">{{ item.status }}</span>
          <span class="text-slate-400">({{ item.count }})</span>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import * as d3 from 'd3'

const props = defineProps({
  data: { type: Array, default: () => [] },
})

const chartContainer = ref(null)
let resizeObserver = null

const statusColors = {
  scheduled: '#0ea5e9',
  boarding: '#f59e0b',
  'in-flight': '#8b5cf6',
  landed: '#22c55e',
  delayed: '#ef4444',
  cancelled: '#64748b',
}

const drawChart = () => {
  if (!chartContainer.value || !props.data?.length) return

  const container = chartContainer.value
  d3.select(container).selectAll('*').remove()

  const size = Math.min(container.getBoundingClientRect().width, 260)
  const radius = size / 2
  const innerRadius = radius * 0.6

  const svg = d3.select(container)
    .append('svg')
    .attr('width', size)
    .attr('height', size)
    .append('g')
    .attr('transform', `translate(${size / 2},${size / 2})`)

  const total = d3.sum(props.data, d => d.count)

  const pie = d3.pie().value(d => d.count).sort(null).padAngle(0.02)
  const arc = d3.arc().innerRadius(innerRadius).outerRadius(radius - 4)
  const arcHover = d3.arc().innerRadius(innerRadius).outerRadius(radius)

  const tooltip = d3.select(container)
    .append('div')
    .style('position', 'absolute')
    .style('background', '#0f172a')
    .style('color', 'white')
    .style('padding', '6px 10px')
    .style('border-radius', '8px')
    .style('font-size', '12px')
    .style('pointer-events', 'none')
    .style('opacity', 0)
    .style('z-index', 10)

  const slices = svg.selectAll('.slice')
    .data(pie(props.data))
    .join('g')
    .attr('class', 'slice')

  slices.append('path')
    .attr('d', arc)
    .attr('fill', d => statusColors[d.data.status] || '#94a3b8')
    .style('cursor', 'pointer')
    .style('transition', 'all 0.2s')
    .on('mouseenter', function (event, d) {
      d3.select(this).attr('d', arcHover)
      const pct = ((d.data.count / total) * 100).toFixed(1)
      tooltip.style('opacity', 1)
        .html(`<strong style="text-transform:capitalize">${d.data.status}</strong><br>${d.data.count} flights (${pct}%)`)
    })
    .on('mousemove', function (event) {
      tooltip
        .style('left', `${event.offsetX + 10}px`)
        .style('top', `${event.offsetY - 30}px`)
    })
    .on('mouseleave', function () {
      d3.select(this).attr('d', arc)
      tooltip.style('opacity', 0)
    })

  // Center text
  svg.append('text')
    .attr('text-anchor', 'middle')
    .attr('dy', '-0.3em')
    .attr('fill', '#0f172a')
    .attr('font-size', '28px')
    .attr('font-weight', '700')
    .text(total)

  svg.append('text')
    .attr('text-anchor', 'middle')
    .attr('dy', '1.2em')
    .attr('fill', '#64748b')
    .attr('font-size', '12px')
    .text('Total Flights')
}

watch(() => props.data, () => nextTick(drawChart), { deep: true })

onMounted(() => {
  nextTick(drawChart)
  if (chartContainer.value) {
    resizeObserver = new ResizeObserver(() => drawChart())
    resizeObserver.observe(chartContainer.value)
  }
})

onUnmounted(() => {
  if (resizeObserver) resizeObserver.disconnect()
})
</script>
