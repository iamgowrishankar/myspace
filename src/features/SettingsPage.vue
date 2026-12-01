<script setup lang="ts">
import { ref } from 'vue'
import { changeTheme, errorText, theme } from '../workspace'
import type { Theme } from '../domain'
const error = ref('')
const busy = ref(false)
async function select(event: Event) {
  const element = event.target as HTMLSelectElement
  const value = element.value
  if (value !== 'light' && value !== 'dark' && value !== 'system') return
  busy.value = true
  error.value = ''
  try {
    await changeTheme(value satisfies Theme)
  } catch (cause) {
    element.value = theme.value
    error.value = errorText(cause)
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <section class="stack">
    <h1>Settings</h1>
    <section class="panel stack">
      <h2>Appearance</h2>
      <label
        >Theme
        <select :value="theme" :disabled="busy" @change="select">
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select></label
      >
      <p v-if="error" class="error" role="alert">{{ error }}</p>
    </section>
    <section class="panel stack">
      <h2>Manage workspace</h2>
      <div class="row">
        <RouterLink class="button" to="/settings/categories"
          >Categories</RouterLink
        ><RouterLink class="button" to="/settings/tags">Tags</RouterLink
        ><RouterLink class="button" to="/settings/drafts">Drafts</RouterLink>
      </div>
    </section>
    <section class="panel stack">
      <h2>About MySpace</h2>
      <p>Version 1.0.0</p>
      <p class="muted">
        Journal entries, notes and drafts stay in this browser profile. Clearing
        the site’s data removes your local workspace.
      </p>
    </section>
  </section>
</template>
