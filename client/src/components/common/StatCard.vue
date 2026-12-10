<template>
  <div
    :class="[
      'bg-white rounded-xl shadow-sm border border-slate-200 p-6 transition',
      interactive ? 'cursor-pointer hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-md' : ''
    ]"
  >
    <div class="flex items-center justify-between mb-4">
      <span class="text-sm font-medium text-slate-500">{{ title }}</span>
      <div class="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
        <slot name="icon">
          <svg class="w-5 h-5 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        </slot>
      </div>
    </div>
    <div class="flex items-end gap-2">
      <span class="text-2xl font-bold text-slate-900">{{ value }}</span>
      <span
        v-if="change != null"
        :class="[
          'inline-flex items-center text-xs font-medium mb-1',
          changeType === 'increase' ? 'text-emerald-600' : 'text-red-600'
        ]"
      >
        <svg v-if="changeType === 'increase'" class="w-3 h-3 mr-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clip-rule="evenodd" />
        </svg>
        <svg v-else class="w-3 h-3 mr-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z" clip-rule="evenodd" />
        </svg>
        {{ change }}%
      </span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  value: { type: [String, Number], required: true },
  change: { type: Number, default: null },
  changeType: { type: String, default: 'increase' },
  interactive: { type: Boolean, default: false },
})
</script>
