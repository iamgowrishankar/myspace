<script setup lang="ts">
import { computed, ref } from 'vue'
import ConfirmAction from '../components/ConfirmAction.vue'
import { normalize, type Tag } from '../domain'
import { data, errorText, workspace } from '../workspace'
const query = ref('')
const name = ref('')
const editId = ref('')
const target = ref('')
const availableTargets = computed(() =>
  data.value.tags.filter((tag) => tag.id !== editId.value),
)
const busy = ref(false)
const error = ref('')
const tags = computed(() =>
  data.value.tags.filter((tag) =>
    tag.normalizedName.includes(normalize(query.value)),
  ),
)
function edit(tag: Tag) {
  name.value = tag.name
  editId.value = tag.id
  target.value = ''
  document.getElementById('tag-name')?.focus()
}
function reset() {
  name.value = ''
  editId.value = ''
  target.value = ''
}
async function run(action: () => Promise<void>) {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    await action()
  } catch (cause) {
    error.value = errorText(cause)
  } finally {
    busy.value = false
  }
}
function save() {
  return run(async () => {
    if (editId.value) await workspace.renameTag(editId.value, name.value)
    else await workspace.createTag(name.value)
    reset()
  })
}
function merge() {
  return run(async () => {
    await workspace.mergeTags(editId.value, target.value)
    reset()
  })
}
function remove(id: string) {
  return run(async () => {
    await workspace.deleteTag(id)
    if (id === editId.value) reset()
  })
}
</script>
<template>
  <section class="stack">
    <div>
      <RouterLink to="/settings">Settings</RouterLink>
      <h1>Tags</h1>
    </div>
    <form class="panel stack" @submit.prevent="save">
      <h2>{{ editId ? 'Rename tag' : 'New tag' }}</h2>
      <label
        >Name
        <input
          id="tag-name"
          v-model="name"
          required
          maxlength="80"
          :disabled="busy"
      /></label>
      <div class="row">
        <button type="submit" class="primary" :disabled="busy">Save tag</button
        ><button v-if="editId" type="button" @click="reset">Cancel edit</button>
      </div>
    </form>
    <section v-if="editId && availableTargets.length" class="panel stack">
      <h2>Merge tag</h2>
      <label
        >Merge into
        <select v-model="target" :disabled="busy">
          <option value="">Choose an existing tag</option>
          <option v-for="tag in availableTargets" :key="tag.id" :value="tag.id">
            {{ tag.name }}
          </option>
        </select>
      </label>
      <div>
        <ConfirmAction
          label="Merge tags"
          question="Merge these tags?"
          description="The selected tag will replace this tag on all entries and drafts."
          confirm-label="Confirm merge"
          :disabled="busy || !target"
          @confirm="merge"
        />
      </div>
    </section>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <label>Find tags <input v-model="query" type="search" /></label>
    <p v-if="!tags.length" class="panel muted">
      {{ query ? 'No matching tags.' : 'No tags yet.' }}
    </p>
    <ul v-else class="stack">
      <li v-for="tag in tags" :key="tag.id" class="panel row spread">
        <span>{{ tag.name }}</span>
        <div class="row">
          <button
            :disabled="busy"
            :aria-label="'Rename ' + tag.name"
            @click="edit(tag)"
          >
            Rename</button
          ><ConfirmAction
            label="Delete"
            :question="'Delete ' + tag.name + '?'"
            description="The tag will be removed from associated entries and drafts."
            confirm-label="Delete tag"
            :disabled="busy"
            @confirm="remove(tag.id)"
          />
        </div>
      </li>
    </ul>
  </section>
</template>
