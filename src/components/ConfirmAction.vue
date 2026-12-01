<script setup lang="ts">
import { ref, useId } from 'vue'
defineProps<{
  label: string
  question: string
  description: string
  confirmLabel: string
  disabled?: boolean
}>()
const emit = defineEmits<{ confirm: [] }>()
const dialog = ref<HTMLDialogElement>()
const title = useId()
function confirm() {
  dialog.value?.close()
  emit('confirm')
}
</script>
<template>
  <button type="button" :disabled="disabled" @click="dialog?.showModal()">
    {{ label }}
  </button>
  <dialog ref="dialog" :aria-labelledby="title">
    <div class="stack">
      <h2 :id="title">{{ question }}</h2>
      <p>{{ description }}</p>
      <div class="row">
        <button type="button" autofocus @click="dialog?.close()">Cancel</button>
        <button type="button" @click="confirm">{{ confirmLabel }}</button>
      </div>
    </div>
  </dialog>
</template>
