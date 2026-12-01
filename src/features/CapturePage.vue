<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { parseDate } from '../domain'
import { useLocalToday } from '../localClock'

const route = useRoute()
const today = useLocalToday()
const notes = computed(() => route.name === 'notes')
const date = computed(() =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(
    parseDate(today.value),
  ),
)
const add = computed(() => ({
  name: 'new',
  query: notes.value
    ? { type: 'note' }
    : { type: 'journal', date: today.value },
}))
const view = computed(() =>
  notes.value
    ? '/notes/view'
    : { name: 'journal', params: { date: today.value } },
)
</script>

<template>
  <section class="stack">
    <h1>{{ notes ? 'Notes' : 'Daily journal' }}</h1>
    <p v-if="!notes" class="muted">{{ date }}</p>
    <div class="panel row">
      <RouterLink :to="add" class="button primary">{{
        notes ? 'New note' : 'Add entry'
      }}</RouterLink>
      <RouterLink :to="view" class="button">{{
        notes ? 'View notes' : 'View journal'
      }}</RouterLink>
    </div>
  </section>
</template>
