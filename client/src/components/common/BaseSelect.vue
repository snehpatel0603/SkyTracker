<template>
  <div>
    <label v-if="label" class="block text-sm font-medium text-slate-700 mb-1.5">
      {{ label }}
    </label>
    <select
      :value="modelValue"
      :aria-label="label || undefined"
      @change="$emit('update:modelValue', $event.target.value)"
      :class="[
        'block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0 appearance-none bg-no-repeat bg-right pr-10',
        error
          ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
          : 'border-slate-300 focus:border-sky-500 focus:ring-sky-200'
      ]"
      :style="selectStyle"
    >
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <option
        v-for="option in options"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>
    <p v-if="error" class="mt-1.5 text-sm text-red-600">{{ error }}</p>
  </div>
</template>

<script setup>
defineProps({
  modelValue: { type: [String, Number], default: '' },
  label: { type: String, default: '' },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '' },
  error: { type: String, default: '' }
})

defineEmits(['update:modelValue'])

const chevronSvg = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E\")"

const selectStyle = {
  backgroundImage: chevronSvg,
  backgroundPosition: 'right 0.5rem center',
  backgroundSize: '1.5em 1.5em',
}
</script>
