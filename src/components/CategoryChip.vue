<script setup lang="ts">
import {
  BookOpen,
  Briefcase,
  Dumbbell,
  Ellipsis,
  Lightbulb,
  Plane,
  User,
  Utensils,
  Wallet,
} from '@lucide/vue'
import type { Category } from '../domain'
defineProps<{ category: Category }>()
const icons = {
  BookOpen,
  Briefcase,
  Dumbbell,
  Ellipsis,
  Lightbulb,
  Plane,
  User,
  Utensils,
  Wallet,
}
</script>
<template>
  <span class="chip"
    ><component :is="icons[category.icon]" :size="14" aria-hidden="true" /><span
      class="dot"
      :style="{ backgroundColor: category.color }"
      aria-hidden="true"
    ></span
    >{{ category.name }}</span
  >
</template>
