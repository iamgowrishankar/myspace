<script setup lang="ts">
import { data } from '../workspace'
import type { Filters } from '../domain'
const filters = defineModel<Filters>({ required: true })
defineProps<{ notesOnly?: boolean }>()
function toggleTag(id: string) {
  filters.value.tagIds = filters.value.tagIds.includes(id)
    ? filters.value.tagIds.filter((tag) => tag !== id)
    : [...filters.value.tagIds, id]
}
</script>
<template>
  <div class="stack">
    <label v-if="!notesOnly"
      >Search
      <input
        v-model="filters.query"
        type="search"
        placeholder="Search titles, content, categories and tags"
    /></label>
    <div class="field-grid">
      <label v-if="!notesOnly"
        >Entry type
        <select v-model="filters.type">
          <option value="">Select</option>
          <option value="journal">Journal</option>
          <option value="note">Notes</option>
        </select></label
      >
      <label
        >Category
        <select v-model="filters.categoryId">
          <option value="">Select</option>
          <option
            v-for="item in data.categories"
            :key="item.id"
            :value="item.id"
          >
            {{ item.name }}
          </option>
        </select></label
      >
      <template v-if="!notesOnly">
        <label>From date <input v-model="filters.from" type="date" /></label>
        <label>To date <input v-model="filters.to" type="date" /></label>
      </template>
    </div>
    <label v-if="!notesOnly" class="row"
      ><input v-model="filters.pinned" type="checkbox" /> Pinned notes
      only</label
    >
    <fieldset v-if="data.tags.length" class="stack">
      <legend>Filter by tags</legend>
      <div class="row">
        <button
          v-for="tag in data.tags"
          :key="tag.id"
          type="button"
          :aria-pressed="filters.tagIds.includes(tag.id)"
          @click="toggleTag(tag.id)"
        >
          {{ tag.name }}
        </button>
      </div>
    </fieldset>
  </div>
</template>
