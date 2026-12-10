<template>
  <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
    <h3 class="text-lg font-semibold text-slate-900 mb-4">Top Routes by Bookings</h3>
    <div v-if="!data || data.length === 0" class="flex items-center justify-center h-48 text-sm text-slate-400">
      No route data available
    </div>
    <div v-else ref="chartContainer" class="w-full" style="min-height: 300px" />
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

const drawChart = () => {
  if (!chartContainer.value || !props.data?.length) return

  const container = chartContainer.value
  d3.select(container).selectAll('*').remove()

  const sorted = [...props.data].sort((a, b) => b.count - a.count).slice(0, 10)

  const rect = container.getBoundingClientRect()
  const margin = { top: 10, right: 50, bottom: 20, left: 100 }
  const width = rect.width - margin.left - margin.right
  const barHeight = 32
  const gap = 8
  const height = sorted.length * (barHeight + gap)

  if (width <= 0) return

  const svg = d3.select(container)
    .append('svg')
    .attr('width', width + margin.left + margin.right)
    .attr('height', height + margin.top + margin.bottom)
    .append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`)

  const x = d3.scaleLinear()
    .domain([0, d3.max(sorted, d => d.count) * 1.15])
    .range([0, width])

  const y = d3.scaleBand()
    .domain(sorted.map(d => d.route))
    .range([0, height])
    .padding(0.2)

  // Grid
  svg.selectAll('.grid')
    .data(x.ticks(5))
    .join('line')
    .attr('x1', d => x(d)).attr('x2', d => x(d))
    .attr('y1', 0).attr('y2', height)
    .attr('stroke', '#f1f5f9')

  // Bars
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

  svg.selectAll('.bar')
    .data(sorted)
    .join('rect')
    .attr('class', 'bar')
    .attr('x', 0)
    .attr('y', d => y(d.route))
    .attr('height', y.bandwidth())
    .attr('rx', 4)
    .attr('fill', '#0ea5e9')
    .style('cursor', 'pointer')
    .attr('width', 0)
    .transition()
    .duration(600)
    .delay((d, i) => i * 50)
    .attr('width', d => x(d.count))

  // Hover effects (reapply after transition)
  svg.selectAll('.bar')
    .on('mouseenter', function (event, d) {
      d3.select(this).attr('fill', '#0284c7')
      tooltip.style('opacity', 1).html(`<strong>${d.route}</strong><br>${d.count} bookings`)
    })
    .on('mousemove', function (event) {
      tooltip
        .style('left', `${event.offsetX + 15}px`)
        .style('top', `${event.offsetY - 10}px`)
    })
    .on('mouseleave', function () {
      d3.select(this).attr('fill', '#0ea5e9')
      tooltip.style('opacity', 0)
    })

  // Count labels
  svg.selectAll('.count-label')
    .data(sorted)
    .join('text')
    .attr('x', d => x(d.count) + 6)
    .attr('y', d => y(d.route) + y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .attr('fill', '#334155')
    .attr('font-size', '12px')
    .attr('font-weight', '600')
    .text(d => d.count)
    .style('opacity', 0)
    .transition()
    .delay(700)
    .style('opacity', 1)

  // Y axis labels
  svg.selectAll('.route-label')
    .data(sorted)
    .join('text')
    .attr('x', -8)
    .attr('y', d => y(d.route) + y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .attr('text-anchor', 'end')
    .attr('fill', '#334155')
    .attr('font-size', '13px')
    .attr('font-weight', '500')
    .text(d => d.route)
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
