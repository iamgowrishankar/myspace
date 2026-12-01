<script setup lang="ts">
import { ref } from 'vue'
import CategoryChip from '../components/CategoryChip.vue'
import ConfirmAction from '../components/ConfirmAction.vue'
import { iconNames, type Category, type CategoryInput } from '../domain'
import { data, errorText, workspace } from '../workspace'
const initial = (): CategoryInput => ({
  name: '',
  color: '#eaeaea',
  icon: 'Ellipsis',
})
const form = ref(initial())
const editId = ref<string>()
const error = ref('')
const busy = ref(false)
function edit(category: Category) {
  editId.value = category.id
  form.value = {
    name: category.name,
    color: category.color,
    icon: category.icon,
  }
  document.getElementById('category-name')?.focus()
}
function reset() {
  editId.value = undefined
  form.value = initial()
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
    await workspace.saveCategory(form.value, editId.value)
    reset()
  })
}
function remove(id: string) {
  return run(async () => {
    await workspace.deleteCategory(id)
    if (id === editId.value) reset()
  })
}
</script>
<template>
  <section class="stack">
    <div>
      <RouterLink to="/settings">Settings</RouterLink>
      <h1>Categories</h1>
    </div>
    <form class="panel stack" @submit.prevent="save">
      <h2>{{ editId ? 'Edit category' : 'New category' }}</h2>
      <fieldset :disabled="busy" class="field-grid">
        <label
          >Name
          <input id="category-name" v-model="form.name" maxlength="80" required
        /></label>
        <label>Color <input v-model="form.color" type="color" /></label>
        <label
          >Icon
          <select v-model="form.icon">
            <option v-for="icon in iconNames" :key="icon">{{ icon }}</option>
          </select></label
        >
      </fieldset>
      <div class="row">
        <button type="submit" class="primary" :disabled="busy">
          Save category</button
        ><button v-if="editId" type="button" @click="reset">Cancel edit</button>
      </div>
    </form>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-if="!data.categories.length" class="panel muted">No categories yet.</p>
    <ul v-else class="stack">
      <li
        v-for="(category, index) in data.categories"
        :key="category.id"
        class="panel row spread"
      >
        <CategoryChip :category="category" />
        <div class="row">
          <button
            :disabled="busy"
            :aria-label="'Edit ' + category.name"
            @click="edit(category)"
          >
            Edit
          </button>
          <button
            :disabled="busy || index === 0"
            :aria-label="'Move ' + category.name + ' up'"
            @click="run(() => workspace.moveCategory(category.id, -1))"
          >
            Up
          </button>
          <button
            :disabled="busy || index === data.categories.length - 1"
            :aria-label="'Move ' + category.name + ' down'"
            @click="run(() => workspace.moveCategory(category.id, 1))"
          >
            Down
          </button>
          <ConfirmAction
            label="Delete"
            :question="'Delete ' + category.name + '?'"
            description="Entries and drafts using this category will become uncategorized."
            confirm-label="Delete category"
            :disabled="busy"
            @confirm="remove(category.id)"
          />
        </div>
      </li>
    </ul>
  </section>
</template>
