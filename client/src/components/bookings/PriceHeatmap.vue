<template>
  <div class="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
    <div class="flex items-center justify-between gap-3">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">Best time to fly</p>
        <h3 class="mt-2 text-xl font-semibold text-slate-950">Route price seasonality</h3>
      </div>
      <span class="text-xs text-slate-500">D3 heatmap</span>
    </div>
    <svg ref="svgRef" class="mt-5 w-full" :height="svgHeight" />
  </div>
</template>

<script setup>
import * as d3 from 'd3'
import { computed, onMounted, ref, watch } from 'vue'

const props = defineProps({
  data: { type: Array, default: () => [] },
})

const svgRef = ref(null)
const svgHeight = computed(() => 130)

const renderChart = () => {
  if (!svgRef.value) return

  const svg = d3.select(svgRef.value)
  svg.selectAll('*').remove()

  const width = svgRef.value.clientWidth || 720
  const margin = { top: 10, right: 10, bottom: 10, left: 10 }
  const cellGap = 8
  const innerWidth = width - margin.left - margin.right
  const cellWidth = (innerWidth - cellGap * 11) / 12
  const cellHeight = 72

  const prices = props.data.map((item) => item.averagePrice).filter((value) => value != null)
  const colorScale = d3
    .scaleLinear()
    .domain(prices.length ? [Math.min(...prices), Math.max(...prices)] : [0, 1])
    .range(['#dbeafe', '#0284c7'])

  const root = svg
    .attr('viewBox', `0 0 ${width} ${svgHeight.value}`)
    .append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`)

  const cells = root
    .selectAll('g.month')
    .data(props.data)
    .enter()
    .append('g')
    .attr('transform', (_, index) => `translate(${index * (cellWidth + cellGap)},0)`)

  cells
    .append('rect')
    .attr('rx', 18)
    .attr('ry', 18)
    .attr('width', cellWidth)
    .attr('height', cellHeight)
    .attr('fill', (d) => (d.averagePrice == null ? '#e5e7eb' : colorScale(d.averagePrice)))

  cells
    .append('text')
    .attr('x', 10)
    .attr('y', 20)
    .attr('fill', '#0f172a')
    .attr('font-size', 11)
    .attr('font-weight', 700)
    .text((d) => d.label)

  cells
    .append('text')
    .attr('x', 10)
    .attr('y', 45)
    .attr('fill', '#0f172a')
    .attr('font-size', 16)
    .attr('font-weight', 700)
    .text((d) => (d.averagePrice == null ? 'N/A' : `$${d.averagePrice}`))

  cells
    .append('text')
    .attr('x', 10)
    .attr('y', 62)
    .attr('fill', '#334155')
    .attr('font-size', 10)
    .text((d) => (d.averagePrice == null ? 'No route data' : 'avg fare'))
}

watch(() => props.data, renderChart, { deep: true })
onMounted(renderChart)
</script>
