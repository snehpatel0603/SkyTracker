<template>
  <div :class="wrapperClasses" class="loading-flight relative inline-flex items-center justify-center text-sky-600">
    <span class="absolute inset-0 rounded-full border border-sky-300/35" />
    <span class="absolute inset-[11%] rounded-full border border-sky-200/40 border-dashed" />
    <span class="absolute inset-[24%] rounded-full bg-sky-100/70 backdrop-blur-sm" />
    <span class="loading-flight__trail absolute inset-[7%] rounded-full border border-transparent border-t-sky-500/70 border-r-sky-400/30" />
    <span class="loading-flight__orbit absolute inset-0">
      <span class="loading-flight__plane absolute left-1/2 top-0 -ml-3 -mt-3 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-[0_8px_24px_rgba(2,132,199,0.18)]">
        <svg viewBox="0 0 24 24" class="h-3.5 w-3.5 text-sky-600" fill="currentColor" aria-hidden="true">
          <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
        </svg>
      </span>
    </span>
    <span class="loading-flight__core rounded-full bg-white shadow-[inset_0_0_0_1px_rgba(125,211,252,0.5)]">
      <span class="loading-flight__pulse block h-full w-full rounded-full bg-sky-400/20" />
    </span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md', 'lg'].includes(v)
  }
})

const wrapperClasses = computed(() => ({
  sm: 'h-6 w-6',
  md: 'h-9 w-9',
  lg: 'h-14 w-14'
}[props.size]))
</script>
