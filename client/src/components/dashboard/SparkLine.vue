<template>
  <svg :width="width" :height="height" ref="svgRef" />
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'
import * as d3 from 'd3'

const props = defineProps({
  data: { type: Array, default: () => [] },
  target: { type: Number, default: null },
  width: { type: Number, default: 180 },
  height: { type: Number, default: 60 },
})

const svgRef = ref(null)

const draw = () => {
  if (!svgRef.value || !props.data?.length) return

  const svg = d3.select(svgRef.value)
  svg.selectAll('*').remove()

  const margin = { top: 4, right: 4, bottom: 4, left: 4 }
  const w = props.width - margin.left - margin.right
  const h = props.height - margin.top - margin.bottom

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

  const prices = props.data.map((d) => d.price)

  const x = d3.scaleLinear().domain([0, prices.length - 1]).range([0, w])
  const y = d3.scaleLinear()
    .domain([
      Math.min(d3.min(prices), props.target || Infinity) * 0.9,
      Math.max(d3.max(prices), props.target || 0) * 1.1,
    ])
    .range([h, 0])

  // Target line
  if (props.target) {
    g.append('line')
      .attr('x1', 0).attr('x2', w)
      .attr('y1', y(props.target)).attr('y2', y(props.target))
      .attr('stroke', '#22c55e')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3,3')
      .attr('opacity', 0.7)
  }

  // Sparkline
  const line = d3.line()
    .x((d, i) => x(i))
    .y((d) => y(d))
    .curve(d3.curveMonotoneX)

  g.append('path')
    .datum(prices)
    .attr('fill', 'none')
    .attr('stroke', '#0284c7')
    .attr('stroke-width', 1.5)
    .attr('d', line)

  // End dot
  const lastPrice = prices[prices.length - 1]
  g.append('circle')
    .attr('cx', x(prices.length - 1))
    .attr('cy', y(lastPrice))
    .attr('r', 3)
    .attr('fill', lastPrice <= (props.target || Infinity) ? '#22c55e' : '#0284c7')
}

watch(() => props.data, () => nextTick(draw), { deep: true })
onMounted(() => nextTick(draw))
</script>
