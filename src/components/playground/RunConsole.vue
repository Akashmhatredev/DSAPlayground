<script setup>
import BaseTag from '@/components/ui/BaseTag.vue'
import { OUTPUT_LIMIT } from '@/playground/limits'

// What a run wrote to the console, line by line, with warnings and errors
// marked in words as well as colour.
defineProps({
  /** [{ level: 'log' | 'info' | 'warn' | 'error', text }] */
  entries: { type: Array, required: true },
  /** True when the run printed more than the playground keeps. */
  truncated: { type: Boolean, default: false },
  /** Said when nothing was written. */
  empty: { type: String, default: 'Nothing was written to the console.' },
})

const levels = {
  info: { label: 'info', tone: 'info' },
  warn: { label: 'warning', tone: 'warning' },
  error: { label: 'error', tone: 'danger' },
}
</script>

<template>
  <div class="run-console">
    <p v-if="entries.length === 0 && !truncated" class="run-console-empty">{{ empty }}</p>
    <div v-else class="run-console-scroll scroll-x" tabindex="0" role="region" aria-label="Console output">
      <ol class="run-console-lines">
        <li v-for="(entry, index) in entries" :key="index" class="run-console-line" :class="`is-${entry.level}`">
          <BaseTag v-if="levels[entry.level]" class="run-console-level" :tone="levels[entry.level].tone">{{ levels[entry.level].label }}</BaseTag>
          {{ ' ' }}
          <pre class="run-console-text">{{ entry.text }}</pre>
        </li>
      </ol>
    </div>
    <p v-if="truncated" class="run-console-cut">
      Output stopped here: the run printed more than {{ OUTPUT_LIMIT.lines.toLocaleString('en') }} lines, or more than
      {{ OUTPUT_LIMIT.characters.toLocaleString('en') }} characters. The code itself carried on until it finished.
    </p>
  </div>
</template>

<style scoped>
.run-console {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.run-console-empty,
.run-console-cut {
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.run-console-scroll {
  max-block-size: 20rem;
  overflow: auto;
  border: var(--border-light);
  background: var(--surface-page);
}

.run-console-lines {
  margin: 0;
  padding: var(--space-2) 0;
  list-style: none;
}

.run-console-line {
  display: flex;
  align-items: baseline;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
}

.run-console-line + .run-console-line {
  border-block-start: var(--border-thin) dashed var(--surface-sunk);
}

.run-console-text {
  margin: 0;
  font-size: var(--font-size-sm);
  line-height: var(--leading-code);
  white-space: pre;
}
</style>
