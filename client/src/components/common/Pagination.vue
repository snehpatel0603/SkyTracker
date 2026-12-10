<template>
  <div v-if="totalPages > 1" class="flex items-center justify-between px-2 py-3">
    <p class="text-sm text-slate-500">
      Page <span class="font-medium text-slate-700">{{ currentPage }}</span> of
      <span class="font-medium text-slate-700">{{ totalPages }}</span>
      <span class="hidden sm:inline"> &middot; {{ totalItems }} total</span>
    </p>
    <div class="flex items-center gap-1">
      <button
        @click="$emit('page-change', currentPage - 1)"
        :disabled="currentPage <= 1"
        class="px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Previous
      </button>
      <button
        v-for="page in visiblePages"
        :key="page"
        @click="page !== '...' && $emit('page-change', page)"
        :class="[
          'w-9 h-9 text-sm font-medium rounded-lg transition-colors',
          page === currentPage
            ? 'bg-sky-600 text-white'
            : page === '...'
            ? 'text-slate-400 cursor-default'
            : 'text-slate-700 hover:bg-slate-100'
        ]"
      >
        {{ page }}
      </button>
      <button
        @click="$emit('page-change', currentPage + 1)"
        :disabled="currentPage >= totalPages"
        class="px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Next
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  currentPage: { type: Number, required: true },
  totalPages: { type: Number, required: true },
  totalItems: { type: Number, default: 0 },
})

defineEmits(['page-change'])

const visiblePages = computed(() => {
  const pages = []
  const total = props.totalPages
  const current = props.currentPage

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i)
  } else {
    pages.push(1)
    if (current > 3) pages.push('...')
    const start = Math.max(2, current - 1)
    const end = Math.min(total - 1, current + 1)
    for (let i = start; i <= end; i++) pages.push(i)
    if (current < total - 2) pages.push('...')
    pages.push(total)
  }
  return pages
})
</script>
