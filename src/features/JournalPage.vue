<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import EntryCard from '../components/EntryCard.vue'
import { compareJournal, localDate, parseDate, shiftDay } from '../domain'
import { useLocalToday } from '../localClock'
import { data } from '../workspace'

const route = useRoute()
const router = useRouter()
const today = useLocalToday()
const category = ref('')
const selected = computed(() =>
  typeof route.params.date === 'string' ? route.params.date : today.value,
)
const date = computed(() => parseDate(selected.value))
const week = computed(() => {
  if (!date.value) return []
  const start = shiftDay(date.value, -((date.value.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, index) => shiftDay(start, index))
})
const entries = computed(() =>
  data.value.entries
    .filter(
      (row) =>
        row.type === 'journal' &&
        !row.deletedAt &&
        row.activityDate === selected.value,
    )
    .sort(compareJournal),
)
const filtered = computed(() =>
  entries.value.filter(
    (entry) => !category.value || entry.categoryId === category.value,
  ),
)
const fullDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'full' })
const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short' })
function journal(value: string) {
  return { name: 'journal', params: { date: value } }
}
function jump(event: Event) {
  const value = (event.target as HTMLInputElement).value
  if (parseDate(value)) void router.push(journal(value))
}
</script>
<template>
  <section class="stack">
    <template v-if="date">
      <div class="row spread">
        <h1>Daily journal</h1>
        <RouterLink
          :to="{ name: 'new', query: { type: 'journal', date: selected } }"
          class="button primary"
          >Add entry</RouterLink
        >
      </div>
      <p class="muted">{{ fullDate.format(date) }}</p>
      <div class="row">
        <RouterLink
          v-if="parseDate(localDate(shiftDay(date, -1)))"
          class="button"
          :to="journal(localDate(shiftDay(date, -1)))"
          >Previous day</RouterLink
        >
        <RouterLink :to="journal(today)" class="button">Today</RouterLink>
        <RouterLink
          v-if="parseDate(localDate(shiftDay(date, 1)))"
          class="button"
          :to="journal(localDate(shiftDay(date, 1)))"
          >Next day</RouterLink
        >
        <label
          >Jump to date
          <input
            type="date"
            :value="selected"
            min="0001-01-01"
            max="9999-12-31"
            @change="jump"
        /></label>
      </div>
      <nav class="calendar-grid" aria-label="Week">
        <RouterLink
          v-for="day in week.filter((value) => parseDate(localDate(value)))"
          :key="localDate(day)"
          :to="journal(localDate(day))"
          class="button"
          :class="{ chosen: localDate(day) === selected }"
          :aria-label="fullDate.format(day)"
          :aria-current="localDate(day) === today ? 'date' : undefined"
          >{{ weekday.format(day)
          }}<strong>{{ day.getDate() }}</strong></RouterLink
        >
      </nav>
      <div class="row spread">
        <h2>
          {{ entries.length }} {{ entries.length === 1 ? 'entry' : 'entries' }}
        </h2>
        <label
          >Filter by category
          <select v-model="category">
            <option value="">All categories</option>
            <option
              v-for="item in data.categories"
              :key="item.id"
              :value="item.id"
            >
              {{ item.name }}
            </option>
          </select></label
        >
      </div>
      <p v-if="!filtered.length" class="panel muted">
        {{
          entries.length
            ? 'No entries match this category.'
            : 'Your journal is empty for this day.'
        }}
      </p>
      <ol v-else class="stack">
        <li v-for="entry in filtered" :key="entry.id">
          <EntryCard :entry="entry" />
        </li>
      </ol>
    </template>
    <template v-else
      ><h1>Invalid journal date</h1>
      <RouterLink to="/">Return to today</RouterLink></template
    >
  </section>
</template>
