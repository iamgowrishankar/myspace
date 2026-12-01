<script setup lang="ts">
import { onMounted } from 'vue'
import {
  BookOpen,
  CalendarDays,
  NotebookPen,
  Search,
  Settings,
} from '@lucide/vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { appName, appTagline } from './identity'
import {
  databaseError,
  dismissNotice,
  message,
  ready,
  startWorkspace,
} from './workspace'

const route = useRoute()
const nav = [
  { label: 'Today', to: '/', icon: NotebookPen },
  { label: 'Calendar', to: '/calendar', icon: CalendarDays },
  { label: 'Notes', to: '/notes', icon: BookOpen },
  { label: 'Search', to: '/search', icon: Search },
  { label: 'Settings', to: '/settings', icon: Settings },
]
function active(to: string) {
  return to === '/'
    ? route.path === '/' || route.path.startsWith('/journal/')
    : route.path.startsWith(to)
}
function documentFocus() {
  document.getElementById('main-content')?.focus()
}
onMounted(startWorkspace)
</script>

<template>
  <a class="skip-link" href="#main-content" @click.prevent="documentFocus"
    >Skip to content</a
  >
  <div class="app-shell">
    <aside class="sidebar">
      <RouterLink class="brand" to="/">
        <NotebookPen :size="24" aria-hidden="true" />
        <span
          >{{ appName }}<small>{{ appTagline }}</small></span
        >
      </RouterLink>
      <nav class="primary-nav" aria-label="Primary">
        <RouterLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          :class="{ selected: active(item.to) }"
          :aria-current="active(item.to) ? 'page' : undefined"
        >
          <component :is="item.icon" :size="20" aria-hidden="true" />
          {{ item.label }}
        </RouterLink>
      </nav>
    </aside>
    <div class="app-content">
      <header class="topbar">
        <RouterLink to="/" class="mobile-brand"
          ><NotebookPen :size="21" aria-hidden="true" />
          {{ appName }}</RouterLink
        >
      </header>
      <main id="main-content" tabindex="-1">
        <p v-if="message" class="notice" role="status">
          {{ message }}
          <button type="button" @click="dismissNotice">Dismiss</button>
        </p>
        <div v-if="databaseError" class="panel" role="alert">
          {{ databaseError }} <button @click="startWorkspace">Retry</button>
        </div>
        <p v-else-if="!ready" role="status">Opening your workspace…</p>
        <RouterView v-else v-slot="{ Component }">
          <component
            :is="Component"
            :key="route.path.startsWith('/entry/') ? route.fullPath : undefined"
          />
        </RouterView>
      </main>
    </div>
  </div>
</template>
