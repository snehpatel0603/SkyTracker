import { ref, watch } from 'vue'
import { useDebounceFn } from '@vueuse/core'

export function useSearch(delay = 400) {
  const searchQuery = ref('')
  const debouncedQuery = ref('')

  const updateDebounced = useDebounceFn((val) => {
    debouncedQuery.value = val
  }, delay)

  watch(searchQuery, (val) => {
    updateDebounced(val)
  })

  return { searchQuery, debouncedQuery }
}
