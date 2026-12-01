import { createRouter, createWebHashHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: '/',
      name: 'today',
      component: () => import('./features/CapturePage.vue'),
    },
    {
      path: '/journal/:date',
      name: 'journal',
      component: () => import('./features/JournalPage.vue'),
    },
    {
      path: '/calendar',
      component: () => import('./features/CalendarPage.vue'),
    },
    {
      path: '/notes',
      name: 'notes',
      component: () => import('./features/CapturePage.vue'),
    },
    {
      path: '/notes/view',
      component: () => import('./features/NotesPage.vue'),
    },
    {
      path: '/entry/new',
      name: 'new',
      component: () => import('./features/EditorPage.vue'),
    },
    {
      path: '/entry/:id/edit',
      name: 'edit',
      component: () => import('./features/EditorPage.vue'),
    },
    { path: '/search', component: () => import('./features/SearchPage.vue') },
    {
      path: '/settings',
      component: () => import('./features/SettingsPage.vue'),
    },
    {
      path: '/settings/categories',
      component: () => import('./features/CategoriesPage.vue'),
    },
    {
      path: '/settings/tags',
      component: () => import('./features/TagsPage.vue'),
    },
    {
      path: '/settings/drafts',
      component: () => import('./features/DraftsPage.vue'),
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
