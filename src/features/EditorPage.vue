<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, toRaw } from 'vue'
import {
  onBeforeRouteLeave,
  onBeforeRouteUpdate,
  useRoute,
  useRouter,
} from 'vue-router'
import RichEditor from '../components/RichEditor.vue'
import {
  emptyDocument,
  draftInput,
  localDate,
  localTime,
  normalize,
  parseDate,
  uuid,
  type EntryInput,
  type Tree,
} from '../domain'
import { EditConflict, type EditVersion } from '../repositories/workspace'
import { data, errorText, showNotice, workspace } from '../workspace'

const route = useRoute()
const router = useRouter()
const payload = ref<EntryInput>()
const id = ref('')
const loading = ref(true)
const failure = ref('')
const inputError = ref('')
const state = ref('')
const recovered = ref(false)
const pending = ref(false)
const blocked = ref(false)
const tagName = ref('')
const tagResults = computed(() =>
  data.value.tags.filter(
    (tag) =>
      normalize(tag.name).includes(normalize(tagName.value)) &&
      !payload.value?.tagIds.includes(tag.id),
  ),
)
const tagSelection = computed(() =>
  data.value.tags.filter((tag) => payload.value?.tagIds.includes(tag.id)),
)
const back = computed(() =>
  payload.value?.type === 'note'
    ? '/notes/view'
    : {
        name: 'journal',
        params: { date: payload.value?.activityDate || localDate() },
      },
)
let version: EditVersion = { entryRevision: null, draftRevision: null }
let timer: ReturnType<typeof setTimeout> | undefined
let changes = 0
let persisted = 0
let write: Promise<boolean> | undefined
let saving = false
let disposed = false

async function initialize() {
  const rawId = route.params.id ?? route.query.draft
  if (rawId !== undefined && !uuid.safeParse(rawId).success)
    throw new Error('This item ID is invalid.')
  // Vue Router keeps custom state on the history entry across a reload.
  const remembered = uuid.safeParse(window.history.state?.myspaceDraftId)
  id.value =
    typeof rawId === 'string'
      ? rawId
      : remembered.success
        ? remembered.data
        : crypto.randomUUID()
  if (rawId === undefined) {
    window.history.replaceState(
      { ...window.history.state, myspaceDraftId: id.value },
      '',
    )
  }
  const { entry, draft } = await workspace.readEdit(id.value)
  if (
    entry?.deletedAt ||
    (route.params.id && !entry) ||
    (route.query.draft && !draft)
  )
    throw new Error('This item is unavailable.')
  version = {
    entryRevision: entry?.revision ?? null,
    draftRevision: draft?.revision ?? null,
  }
  if (draft && draft.baseRevision !== version.entryRevision)
    throw new EditConflict()
  if (draft || entry) {
    const source = draft?.payload ?? entry
    if (source) payload.value = draftInput.parse(source)
    recovered.value = !!draft
    if (draft) state.value = 'Draft saved on this device.'
    return
  }
  const type = route.query.type ?? 'journal'
  const date = route.query.date ?? localDate()
  if (type !== 'note' && type !== 'journal')
    throw new Error('Choose a valid entry type.')
  if (typeof date !== 'string' || !parseDate(date))
    throw new Error('Choose a valid journal date.')
  const base = {
    title: null,
    categoryId: null,
    tagIds: [],
    content: emptyDocument(),
  }
  payload.value =
    type === 'note'
      ? {
          ...base,
          type,
          activityDate: null,
          activityTime: null,
          isPinned: false,
        }
      : {
          ...base,
          type,
          activityDate: date,
          activityTime: localTime(),
          isPinned: false,
        }
}
function changed(content?: Tree) {
  if (!payload.value) return
  if (content) payload.value.content = content
  changes++
  state.value = 'Unsaved draft changes'
  clearTimeout(timer)
  timer = setTimeout(() => void flush(), 500)
}
function copyPayload(value: EntryInput): EntryInput {
  return structuredClone(toRaw(value))
}
function flush(): Promise<boolean> {
  clearTimeout(timer)
  if (write) return write.then((ok) => ok && flush())
  if (!payload.value || persisted === changes) return Promise.resolve(true)
  if (blocked.value) return Promise.resolve(false)
  const snapshot = copyPayload(payload.value)
  const generation = changes
  state.value = 'Saving draft…'
  write = workspace
    .saveDraft(id.value, snapshot, version)
    .then((draft) => {
      version.draftRevision = draft.revision
      persisted = generation
      state.value =
        persisted === changes
          ? 'Draft saved on this device.'
          : 'Unsaved draft changes'
      return true
    })
    .catch((error: unknown) => {
      blocked.value = error instanceof EditConflict
      state.value = 'Draft saving failed. ' + errorText(error)
      return false
    })
    .finally(() => {
      write = undefined
    })
  return write
}
async function save() {
  if (!payload.value || saving) return
  saving = true
  pending.value = true
  inputError.value = ''
  try {
    clearTimeout(timer)
    if (write) await write
    await workspace.saveEntry(id.value, copyPayload(payload.value), version)
    persisted = changes
    if (!route.params.id && !route.query.draft) {
      window.history.replaceState(
        { ...window.history.state, myspaceDraftId: null },
        '',
      )
    }
    showNotice(
      payload.value.type === 'note' ? 'Note saved.' : 'Journal entry saved.',
    )
    await router.push(back.value)
  } catch (error) {
    inputError.value = errorText(error)
    if (persisted !== changes) void flush()
  } finally {
    saving = false
    pending.value = false
  }
}
async function addTag() {
  if (!payload.value) return
  try {
    const tag = await workspace.createTag(tagName.value)
    if (!disposed) selectTag(tag.id)
  } catch (error) {
    inputError.value = errorText(error)
  }
}
function selectTag(tag: string) {
  if (payload.value && !payload.value.tagIds.includes(tag)) {
    payload.value.tagIds.push(tag)
    changed()
  }
  tagName.value = ''
}
function removeTag(tag: string) {
  if (!payload.value) return
  payload.value.tagIds = payload.value.tagIds.filter((id) => id !== tag)
  changed()
}
function visibility() {
  if (document.visibilityState === 'hidden' && !saving) void flush()
}
function pagehide() {
  if (!saving) void flush()
}
async function canLeave() {
  if (saving && persisted !== changes) return false
  if (await flush()) return true
  return window.confirm(
    'The latest changes could not be saved. Leave this editor and lose those changes?',
  )
}
onBeforeRouteLeave(canLeave)
onBeforeRouteUpdate(canLeave)
onMounted(async () => {
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('pagehide', pagehide)
  try {
    await initialize()
  } catch (error) {
    failure.value = errorText(error)
  } finally {
    loading.value = false
  }
})
onBeforeUnmount(() => {
  disposed = true
  clearTimeout(timer)
  document.removeEventListener('visibilitychange', visibility)
  window.removeEventListener('pagehide', pagehide)
})
</script>

<template>
  <p v-if="loading" role="status">Opening editor…</p>
  <section v-else-if="failure" class="panel stack">
    <h1>Editor unavailable</h1>
    <p role="alert">{{ failure }}</p>
    <RouterLink to="/settings/drafts">View drafts</RouterLink>
  </section>
  <form v-else-if="payload" class="stack" @submit.prevent="save">
    <div class="row spread editor-actions">
      <RouterLink :to="back" class="button">Back</RouterLink>
      <button class="primary" type="submit" :disabled="pending || blocked">
        {{ pending ? 'Saving…' : 'Save' }}
      </button>
    </div>
    <h1>
      {{ route.params.id ? 'Edit' : 'New' }}
      {{ payload.type === 'note' ? 'note' : 'journal entry' }}
    </h1>
    <p v-if="recovered" class="notice">Recovered an unfinished draft.</p>
    <p v-if="inputError" class="error" role="alert">{{ inputError }}</p>
    <fieldset :disabled="pending" :inert="pending" class="stack">
      <label
        >Title
        <input
          v-model="payload.title"
          maxlength="240"
          placeholder="Optional"
          @input="changed()"
      /></label>
      <RichEditor :content="payload.content" @change="changed" />
      <div class="field-grid">
        <label v-if="payload.type === 'journal'"
          >Activity date
          <input
            v-model="payload.activityDate"
            type="date"
            min="0001-01-01"
            max="9999-12-31"
            required
            @input="changed()"
        /></label>
        <label v-if="payload.type === 'journal'"
          >Activity time
          <input
            v-model="payload.activityTime"
            type="time"
            required
            @input="changed()"
        /></label>
        <label
          >Category
          <select v-model="payload.categoryId" @change="changed()">
            <option :value="null">Uncategorized</option>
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
      <fieldset class="stack">
        <legend>Tags</legend>
        <div v-if="tagSelection.length" class="row">
          <button
            v-for="tag in tagSelection"
            :key="tag.id"
            type="button"
            :aria-label="'Remove tag ' + tag.name"
            @click="removeTag(tag.id)"
          >
            {{ tag.name }} ×
          </button>
        </div>
        <div class="field-with-action">
          <label
            >Find or create a tag
            <input
              v-model="tagName"
              type="search"
              maxlength="80"
              @keydown.enter.prevent="addTag"
          /></label>
          <button type="button" :disabled="!tagName.trim()" @click="addTag">
            Add tag
          </button>
        </div>
        <div v-if="tagName && tagResults.length" class="row">
          <button
            v-for="tag in tagResults"
            :key="tag.id"
            type="button"
            @click="selectTag(tag.id)"
          >
            {{ tag.name }}
          </button>
        </div>
      </fieldset>
    </fieldset>
    <p class="muted" role="status">{{ state }}</p>
  </form>
</template>
