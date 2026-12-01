import { onMounted, onUnmounted, ref } from 'vue'
import { localDate } from './domain'

export function useLocalToday() {
  const today = ref(localDate())
  let timer: ReturnType<typeof setInterval>
  const update = () => {
    today.value = localDate()
  }
  onMounted(() => {
    timer = setInterval(update, 1000)
    window.addEventListener('focus', update)
    document.addEventListener('visibilitychange', update)
  })
  onUnmounted(() => {
    clearInterval(timer)
    window.removeEventListener('focus', update)
    document.removeEventListener('visibilitychange', update)
  })
  return today
}
