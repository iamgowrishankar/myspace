<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Entry } from '../domain'
import { data, errorText, showNotice, workspace } from '../workspace'
import CategoryChip from './CategoryChip.vue'
import RichPreview from './RichPreview'

const props = defineProps<{ entry: Entry }>()
const router = useRouter()
const category = computed(() =>
  data.value.categories.find((row) => row.id === props.entry.categoryId),
)
const tags = computed(() =>
  data.value.tags.filter((tag) => props.entry.tagIds.includes(tag.id)),
)
const title = computed(
  () =>
    props.entry.title ||
    (props.entry.type === 'note' ? 'Untitled note' : 'Journal entry'),
)
const busy = ref(false)
const error = ref('')
const dialog = ref<HTMLDialogElement>()
async function action(type: 'pin' | 'duplicate' | 'trash') {
  busy.value = true
  error.value = ''
  try {
    if (type === 'pin')
      await workspace.setPinned(props.entry, !props.entry.isPinned)
    if (type === 'trash') {
      await workspace.trash(props.entry)
      showNotice('Moved to trash.')
    }
    if (type === 'duplicate') {
      const entry = await workspace.duplicate(props.entry.id)
      showNotice('Copy saved.')
      await router.push({ name: 'edit', params: { id: entry.id } })
    }
  } catch (cause) {
    error.value = errorText(cause)
  } finally {
    busy.value = false
    dialog.value?.close()
  }
}
</script>
<template>
  <article class="panel entry-card">
    <div class="row spread">
      <div class="row">
        <time
          v-if="entry.type === 'journal'"
          :datetime="entry.activityDate + 'T' + entry.activityTime"
          >{{ entry.activityTime }}</time
        >
        <CategoryChip v-if="category" :category="category" />
        <span v-else class="muted">Uncategorized</span>
      </div>
      <span v-if="entry.type === 'note'" class="muted"
        >Edited
        <time :datetime="entry.updatedAt">{{
          new Date(entry.updatedAt).toLocaleDateString()
        }}</time></span
      >
    </div>
    <h3>
      <RouterLink :to="{ name: 'edit', params: { id: entry.id } }">{{
        title
      }}</RouterLink>
    </h3>
    <RichPreview v-if="entry.plainText" :content="entry.content" />
    <ul v-if="tags.length" class="row" aria-label="Tags">
      <li v-for="tag in tags" :key="tag.id" class="chip">{{ tag.name }}</li>
    </ul>
    <div class="row">
      <button
        v-if="entry.type === 'note'"
        type="button"
        :disabled="busy"
        @click="action('pin')"
      >
        {{ entry.isPinned ? 'Unpin' : 'Pin' }}
      </button>
      <button type="button" :disabled="busy" @click="action('duplicate')">
        Duplicate
      </button>
      <button type="button" :disabled="busy" @click="dialog?.showModal()">
        Move to trash
      </button>
    </div>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <dialog ref="dialog" :aria-labelledby="'trash-' + entry.id">
      <div class="stack">
        <h2 :id="'trash-' + entry.id">Move this item to trash?</h2>
        <p>{{ title }}</p>
        <div class="row">
          <button type="button" autofocus @click="dialog?.close()">
            Cancel
          </button>
          <button type="button" :disabled="busy" @click="action('trash')">
            Confirm move
          </button>
        </div>
      </div>
    </dialog>
  </article>
</template>
