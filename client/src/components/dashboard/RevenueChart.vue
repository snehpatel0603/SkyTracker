<template>
  <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
    <h3 class="text-lg font-semibold text-slate-900 mb-4">Monthly Revenue</h3>
    <div v-if="!data || data.length === 0" class="flex items-center justify-center h-64 text-sm text-slate-400">
      No revenue data available
    </div>
    <div v-else ref="chartContainer" class="w-full" style="min-height: 280px" />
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

  const rect = container.getBoundingClientRect()
  const margin = { top: 20, right: 20, bottom: 40, left: 60 }
  const width = rect.width - margin.left - margin.right
  const height = 260 - margin.top - margin.bottom

  if (width <= 0) return

  const svg = d3.select(container)
    .append('svg')
    .attr('width', width + margin.left + margin.right)
    .attr('height', height + margin.top + margin.bottom)
    .append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`)

  const x = d3.scalePoint()
    .domain(props.data.map(d => d.month))
    .range([0, width])
    .padding(0.5)

  const y = d3.scaleLinear()
    .domain([0, d3.max(props.data, d => d.revenue) * 1.1])
    .range([height, 0])

  // Grid lines
  svg.selectAll('.grid-line')
    .data(y.ticks(5))
    .join('line')
    .attr('class', 'grid-line')
    .attr('x1', 0).attr('x2', width)
    .attr('y1', d => y(d)).attr('y2', d => y(d))
    .attr('stroke', '#f1f5f9').attr('stroke-width', 1)

  // Gradient
  const defs = svg.append('defs')
  const gradient = defs.append('linearGradient')
    .attr('id', 'area-gradient')
    .attr('x1', '0%').attr('y1', '0%')
    .attr('x2', '0%').attr('y2', '100%')
  gradient.append('stop').attr('offset', '0%').attr('stop-color', '#0ea5e9').attr('stop-opacity', 0.3)
  gradient.append('stop').attr('offset', '100%').attr('stop-color', '#0ea5e9').attr('stop-opacity', 0.02)

  const line = d3.line()
    .x(d => x(d.month))
    .y(d => y(d.revenue))
    .curve(d3.curveMonotoneX)

  const area = d3.area()
    .x(d => x(d.month))
    .y0(height)
    .y1(d => y(d.revenue))
    .curve(d3.curveMonotoneX)

  // Area
  svg.append('path')
    .datum(props.data)
    .attr('fill', 'url(#area-gradient)')
    .attr('d', area)

  // Line
  svg.append('path')
    .datum(props.data)
    .attr('fill', 'none')
    .attr('stroke', '#0284c7')
    .attr('stroke-width', 2.5)
    .attr('d', line)

  // Dots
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

  svg.selectAll('.dot')
    .data(props.data)
    .join('circle')
    .attr('class', 'dot')
    .attr('cx', d => x(d.month))
    .attr('cy', d => y(d.revenue))
    .attr('r', 4)
    .attr('fill', 'white')
    .attr('stroke', '#0284c7')
    .attr('stroke-width', 2)
    .style('cursor', 'pointer')
    .on('mouseenter', (event, d) => {
      d3.select(event.target).attr('r', 6)
      tooltip.style('opacity', 1)
        .html(`<strong>${d.month}</strong><br>$${d.revenue.toLocaleString()}`)
        .style('left', `${event.target.cx.baseVal.value + margin.left - 40}px`)
        .style('top', `${event.target.cy.baseVal.value + margin.top - 50}px`)
    })
    .on('mouseleave', (event) => {
      d3.select(event.target).attr('r', 4)
      tooltip.style('opacity', 0)
    })

  // X axis
  svg.append('g')
    .attr('transform', `translate(0,${height})`)
    .call(d3.axisBottom(x).tickSize(0))
    .selectAll('text')
    .attr('fill', '#64748b')
    .attr('font-size', '11px')
    .attr('transform', 'rotate(-30)')
    .style('text-anchor', 'end')

  svg.select('.domain').remove()

  // Y axis
  svg.append('g')
    .call(d3.axisLeft(y).ticks(5).tickFormat(d => `$${d >= 1000 ? `${d / 1000}K` : d}`).tickSize(0))
    .selectAll('text')
    .attr('fill', '#64748b')
    .attr('font-size', '11px')

  svg.selectAll('.domain').remove()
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
