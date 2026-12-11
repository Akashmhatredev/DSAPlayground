<script setup>
import BaseIcon from './BaseIcon.vue'

defineProps({
  /** The words on the bar that opens the box, such as "Show the answer". */
  summary: { type: String, required: true },
})
</script>

<template>
  <details class="reveal">
    <!-- The browser's own disclosure element: it works with a keyboard and says whether it is open. -->
    <summary class="reveal-bar label">
      <BaseIcon class="reveal-arrow" name="chevron-right" size="sm" />
      {{ summary }}
    </summary>
    <div class="reveal-body">
      <slot />
    </div>
  </details>
</template>

<style scoped>
.reveal {
  border: var(--border);
  background: var(--surface-raised);
}

.reveal-bar {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-block-size: var(--size-control);
  padding: var(--space-2) var(--space-4);
  background: var(--surface-sunk);
  list-style: none;
  cursor: pointer;
}

/* The built-in triangle is replaced by the arrow icon. */
.reveal-bar::-webkit-details-marker {
  display: none;
}

.reveal-bar:hover {
  background: var(--highlight);
}

.reveal[open] > .reveal-bar {
  border-block-end: var(--border);
  background: var(--highlight);
}

.reveal-arrow {
  transition: rotate var(--duration-fast) var(--ease-step);
}

.reveal[open] > .reveal-bar .reveal-arrow {
  rotate: 90deg;
}

.reveal-body {
  padding: var(--space-4);
}

.reveal-body > :deep(:last-child) {
  margin-block-end: 0;
}
</style>
