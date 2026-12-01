import { computed, ref, watch } from 'vue'
import {
  emptyFilters,
  findEntries,
  isShortSearch,
  type Filters,
} from './domain'
import { data } from './workspace'

export function useSearch(notesOnly = false) {
  const initial = (): Filters => ({
    ...emptyFilters(),
    type: notesOnly ? 'note' : '',
  })
  const filters = ref(initial())
  const query = ref('')
  watch(
    () => filters.value.query,
    (value, _, cleanup) => {
      const timer = setTimeout(() => {
        query.value = value
      }, 200)
      cleanup(() => clearTimeout(timer))
    },
  )
  const shortQuery = computed(() => isShortSearch(filters.value.query))
  const results = computed(() =>
    findEntries(data.value, { ...filters.value, query: query.value }),
  )
  const hasFilters = computed(
    () =>
      !!(
        filters.value.query.trim() ||
        (!notesOnly && filters.value.type) ||
        filters.value.categoryId ||
        filters.value.tagIds.length ||
        filters.value.from ||
        filters.value.to ||
        filters.value.pinned
      ),
  )
  function clear() {
    filters.value = initial()
    query.value = ''
  }
  return { filters, results, hasFilters, shortQuery, clear }
}
