<script setup lang="ts">
import { computed, ref } from 'vue'
import ConfirmAction from '../components/ConfirmAction.vue'
import type { Draft } from '../domain'
import { data, errorText, showNotice, workspace } from '../workspace'
const entries = computed(
  () => new Map(data.value.entries.map((entry) => [entry.id, entry])),
)
const drafts = computed(() =>
  [...data.value.drafts]
    .filter((draft) => !entries.value.get(draft.entryId)?.deletedAt)
    .sort(
      (a, b) =>
        b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id),
    ),
)
const busy = ref(false)
const error = ref('')
function toDraft(draft: Draft) {
  return entries.value.has(draft.entryId)
    ? { name: 'edit', params: { id: draft.entryId } }
    : { name: 'new', query: { draft: draft.entryId } }
}
async function discard(draft: Draft) {
  busy.value = true
  error.value = ''
  try {
    await workspace.discardDraft(draft.entryId, draft.revision)
    showNotice('Draft discarded.')
  } catch (cause) {
    error.value = errorText(cause)
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <section class="stack">
    <div>
      <RouterLink to="/settings">Settings</RouterLink>
      <h1>Drafts</h1>
    </div>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-if="!drafts.length" class="panel muted">No unfinished drafts.</p>
    <ul v-else class="stack">
      <li v-for="draft in drafts" :key="draft.id" class="panel row spread">
        <div>
          <h2>
            {{
              draft.payload.title ||
              (draft.payload.type === 'note'
                ? 'Untitled note draft'
                : 'Untitled journal draft')
            }}
          </h2>
          <time class="muted" :datetime="draft.updatedAt">{{
            new Date(draft.updatedAt).toLocaleString()
          }}</time>
        </div>
        <div class="row">
          <RouterLink class="button" :to="toDraft(draft)">Resume</RouterLink
          ><ConfirmAction
            label="Discard"
            question="Discard this draft?"
            description="Discarding the draft removes its unfinished changes."
            confirm-label="Discard draft"
            :disabled="busy"
            @confirm="discard(draft)"
          />
        </div>
      </li>
    </ul>
  </section>
</template>
