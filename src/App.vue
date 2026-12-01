<script setup lang="ts">
import { appName, appTagline } from './identity'
</script>

<template>
  <main class="grid min-h-dvh place-items-center px-6 py-12">
    <header class="text-center">
      <h1 class="text-4xl font-semibold tracking-tight text-primary">
        {{ appName }}
      </h1>
      <p class="mt-2 text-secondary">{{ appTagline }}</p>
    </header>
  </main>
</template>
