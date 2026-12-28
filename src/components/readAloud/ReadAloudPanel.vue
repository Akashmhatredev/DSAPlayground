<script setup>
// Under a page's title while reading aloud is on: how it will sound, ready to
// set before anything is read.
import { useReadAloudStore } from '@/stores/readAloud'
import ReadAloudSettings from './ReadAloudSettings.vue'

const reader = useReadAloudStore()
</script>

<template>
  <section v-if="reader.supported && reader.settings.enabled" class="read-panel" aria-label="Reading aloud settings" data-read-skip>
    <p class="read-panel-lead">
      Press a speaker button beside a part or a paragraph to hear it. Choose how it sounds here, or while it reads.
    </p>
    <ReadAloudSettings />
  </section>
</template>

<style scoped>
.read-panel {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-4);
  border: var(--border);
  background: var(--surface-raised);
}

.read-panel-lead {
  margin: 0;
}
</style>
