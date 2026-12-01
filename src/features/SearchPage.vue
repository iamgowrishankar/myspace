<script setup lang="ts">
import EntryCard from '../components/EntryCard.vue'
import SearchFilters from '../components/SearchFilters.vue'
import { useSearch } from '../useSearch'
const { filters, results, hasFilters, shortQuery, clear } = useSearch()
</script>
<template>
  <section class="stack">
    <h1>Search</h1>
    <div class="panel stack">
      <SearchFilters v-model="filters" />
      <div v-if="hasFilters"><button @click="clear">Clear search</button></div>
    </div>
    <p v-if="!hasFilters" class="panel muted">
      Enter a search term or choose a filter.
    </p>
    <p v-else-if="shortQuery" class="panel muted" role="status">
      Enter at least two characters to search.
    </p>
    <p v-else-if="!results.length" class="panel muted" role="status">
      No matching entries.
    </p>
    <template v-else
      ><p role="status">
        {{ results.length }} {{ results.length === 1 ? 'result' : 'results' }}
      </p>
      <EntryCard v-for="entry in results" :key="entry.id" :entry="entry"
    /></template>
  </section>
</template>
