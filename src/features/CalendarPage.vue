<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { addMonths, startOfMonth } from 'date-fns'
import EntryCard from '../components/EntryCard.vue'
import { compareJournal, localDate, parseDate, shiftDay } from '../domain'
import { useLocalToday } from '../localClock'
import { data } from '../workspace'

const today = useLocalToday()
const month = ref(today.value.slice(0, 7))
const selected = ref(today.value)
const category = ref('')
const monthStart = computed(() => parseDate(month.value + '-01'))
watch(today, (value, previous) => {
  if (selected.value === previous) selected.value = value
  if (month.value === previous.slice(0, 7)) month.value = value.slice(0, 7)
})
const firstOffset = computed(() =>
  monthStart.value ? (monthStart.value.getDay() + 6) % 7 : 0,
)
const days = computed(() => {
  const first = monthStart.value
  if (!first) return []
  const last = shiftDay(startOfMonth(addMonths(first, 1)), -1).getDate()
  return Array.from({ length: last }, (_, index) => shiftDay(first, index))
})
const datedEntries = computed(() => {
  const byDay = new Map<string, typeof data.value.entries>()
  for (const entry of data.value.entries) {
    if (
      entry.deletedAt ||
      (category.value && entry.categoryId !== category.value)
    )
      continue
    const date =
      entry.type === 'journal'
        ? entry.activityDate
        : localDate(new Date(entry.createdAt))
    if (!date.startsWith(month.value + '-')) continue
    const entries = byDay.get(date) ?? []
    entries.push(entry)
    byDay.set(date, entries)
  }
  return byDay
})
const markers = computed(
  () =>
    new Map(
      [...datedEntries.value].map(([date, entries]) => [
        date,
        new Set(entries.map((entry) => entry.categoryId)),
      ]),
    ),
)
const dayEntries = computed(() => datedEntries.value.get(selected.value) ?? [])
const journalEntries = computed(() =>
  dayEntries.value
    .filter((entry) => entry.type === 'journal')
    .sort(compareJournal),
)
const notes = computed(() =>
  dayEntries.value
    .filter((entry) => entry.type === 'note')
    .sort(
      (a, b) =>
        a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
    ),
)
const selectedDay = computed(() =>
  selected.value.startsWith(month.value + '-')
    ? parseDate(selected.value)
    : undefined,
)
const categories = computed(
  () => new Map(data.value.categories.map((value) => [value.id, value])),
)
const dateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: 'full' })
const monthLabel = new Intl.DateTimeFormat(undefined, {
  month: 'long',
  year: 'numeric',
})
const weekdays = Array.from({ length: 7 }, (_, index) =>
  new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(
    new Date(2024, 0, 1 + index),
  ),
)
function canMove(delta: number) {
  return (
    !!monthStart.value &&
    !!parseDate(localDate(addMonths(monthStart.value, delta)))
  )
}
function move(delta: number) {
  if (monthStart.value && canMove(delta))
    month.value = localDate(addMonths(monthStart.value, delta)).slice(0, 7)
}
function selectMonth(event: Event) {
  const input = event.target as HTMLInputElement
  if (parseDate(input.value + '-01')) month.value = input.value
  else input.value = month.value
}
function describe(day: Date) {
  const groups = [...(markers.value.get(localDate(day)) ?? [])].map(
    (id) => categories.value.get(id ?? '')?.name ?? 'Uncategorized',
  )
  return (
    dateLabel.format(day) +
    (groups.length ? ', activities: ' + groups.join(', ') : ', no activities')
  )
}
</script>
<template>
  <section class="stack">
    <h1>Calendar</h1>
    <div class="panel stack">
      <div class="row spread">
        <button type="button" :disabled="!canMove(-1)" @click="move(-1)">
          Previous month
        </button>
        <h2 v-if="monthStart">{{ monthLabel.format(monthStart) }}</h2>
        <button type="button" :disabled="!canMove(1)" @click="move(1)">
          Next month
        </button>
      </div>
      <div class="field-grid">
        <label
          >Month and year
          <input
            type="month"
            :value="month"
            min="0001-01"
            max="9999-12"
            @change="selectMonth"
        /></label>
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
      <div class="calendar-grid">
        <span
          v-for="(label, index) in weekdays"
          :key="'label-' + index"
          class="muted"
          >{{ label }}</span
        >
        <span
          v-for="space in firstOffset"
          :key="'space-' + space"
          aria-hidden="true"
        ></span>
        <button
          v-for="day in days"
          :key="localDate(day)"
          type="button"
          :class="{ chosen: localDate(day) === selected }"
          :aria-current="localDate(day) === today ? 'date' : undefined"
          :aria-label="describe(day)"
          :aria-pressed="localDate(day) === selected"
          @click="selected = localDate(day)"
        >
          {{ day.getDate() }}
          <span
            v-if="markers.has(localDate(day))"
            class="dots"
            aria-hidden="true"
            ><span
              v-for="id in markers.get(localDate(day))"
              :key="id ?? 'uncategorized'"
              class="dot"
              :style="{
                backgroundColor: categories.get(id ?? '')?.color ?? '#a9b9ae',
              }"
            ></span
          ></span>
        </button>
      </div>
    </div>
    <section v-if="selectedDay" class="stack" aria-labelledby="selected-day">
      <h2 id="selected-day">{{ dateLabel.format(selectedDay) }}</h2>
      <p v-if="!dayEntries.length" class="panel muted" role="status">
        {{
          category
            ? 'No entries match this category on this day.'
            : 'No journal entries or notes for this day.'
        }}
      </p>
      <template v-else>
        <section v-if="journalEntries.length" class="stack">
          <h3>Journal entries</h3>
          <EntryCard
            v-for="entry in journalEntries"
            :key="entry.id"
            :entry="entry"
          />
        </section>
        <section v-if="notes.length" class="stack">
          <h3>Notes</h3>
          <EntryCard v-for="entry in notes" :key="entry.id" :entry="entry" />
        </section>
      </template>
    </section>
  </section>
</template>
