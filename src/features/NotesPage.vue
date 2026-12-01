<script setup lang="ts">
import { computed, ref } from 'vue'
import EntryCard from '../components/EntryCard.vue'
import SearchFilters from '../components/SearchFilters.vue'
import { useSearch } from '../useSearch'
const { filters, results, hasFilters, clear } = useSearch(true)
const sort = ref<'updated' | 'created' | 'title'>('updated')
const groups = computed(() => {
  const ordered = [...results.value].sort((a, b) => {
    if (sort.value === 'title')
      return (
        (a.title ?? '').localeCompare(b.title ?? '') || a.id.localeCompare(b.id)
      )
    if (sort.value === 'created')
      return b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id)
    return b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id)
  })
  return [
    {
      title: 'Pinned notes',
      entries: ordered.filter((entry) => entry.isPinned),
    },
    {
      title: 'General notes',
      entries: ordered.filter((entry) => !entry.isPinned),
    },
  ]
})
</script>
<template>
  <section class="stack">
    <div class="row spread">
      <h1>View notes</h1>
      <RouterLink
        :to="{ name: 'new', query: { type: 'note' } }"
        class="button primary"
        >New note</RouterLink
      >
    </div>
    <div class="panel stack">
      <SearchFilters v-model="filters" notes-only />
      <div class="field-with-action">
        <label
          >Sort by
          <select v-model="sort">
            <option value="updated">Last modified</option>
            <option value="created">Creation date</option>
            <option value="title">Title</option>
          </select></label
        ><button v-if="hasFilters" type="button" @click="clear">
          Clear filters
        </button>
      </div>
    </div>
    <p v-if="!results.length" class="panel muted">
      {{
        hasFilters
          ? 'No notes match these filters.'
          : 'Create a note to keep it separate from your daily journal.'
      }}
    </p>
    <section
      v-for="group in groups.filter((item) => item.entries.length)"
      :key="group.title"
      class="stack"
    >
      <h2>{{ group.title }}</h2>
      <EntryCard
        v-for="entry in group.entries"
        :key="entry.id"
        :entry="entry"
      />
    </section>
  </section>
</template>
