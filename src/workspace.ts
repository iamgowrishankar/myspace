import { readonly, ref } from 'vue'
import { MySpaceDatabase } from './database/db'
import type { Snapshot, Theme } from './domain'
import { IndexedWorkspace } from './repositories/indexedWorkspace'

export const workspace = new IndexedWorkspace(new MySpaceDatabase())
export const data = ref<Snapshot>({
  entries: [],
  categories: [],
  tags: [],
  drafts: [],
})
export const ready = ref(false)
export const databaseError = ref('')
export const theme = ref<Theme>('system')
const currentNotice = ref('')
export const message = readonly(currentNotice)
let noticeTimer: ReturnType<typeof setTimeout> | undefined
export function dismissNotice() {
  clearTimeout(noticeTimer)
  currentNotice.value = ''
}
export function showNotice(text: string) {
  clearTimeout(noticeTimer)
  currentNotice.value = text
  noticeTimer = setTimeout(dismissNotice, 3000)
}
const media = window.matchMedia('(prefers-color-scheme: dark)')
let unsubscribe: (() => void) | undefined

function applyTheme() {
  document.documentElement.dataset.theme =
    theme.value === 'system' ? (media.matches ? 'dark' : 'light') : theme.value
}
media.addEventListener('change', applyTheme)

export async function changeTheme(value: Theme) {
  await workspace.setTheme(value)
  theme.value = value
  applyTheme()
  try {
    localStorage.setItem('myspace-theme', value)
  } catch {
    /* IndexedDB remains authoritative. */
  }
}
export function errorText(error: unknown) {
  if (error instanceof Error && error.name === 'QuotaExceededError')
    return 'Storage is full. Free some space and try again.'
  if (error instanceof Error && error.name === 'ZodError') {
    try {
      return (
        JSON.parse(error.message)[0]?.message ?? 'Check the form and try again.'
      )
    } catch {
      return 'Check the form and try again.'
    }
  }
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Try again.'
}
export async function startWorkspace() {
  unsubscribe?.()
  ready.value = false
  databaseError.value = ''
  const fail = () => {
    databaseError.value =
      'MySpace could not open local storage. Make sure this browser allows site storage, then retry.'
    ready.value = false
  }
  try {
    await workspace.initialize()
    theme.value = await workspace.getTheme()
    applyTheme()
    unsubscribe = workspace.subscribe((snapshot) => {
      data.value = snapshot
      ready.value = true
    }, fail)
  } catch {
    fail()
  }
}
