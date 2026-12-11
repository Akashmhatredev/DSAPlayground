<script setup>
defineProps({
  /** The short label across the top. */
  label: { type: String, default: 'Nothing here yet' },
})
</script>

<template>
  <div class="empty">
    <p class="empty-label label">{{ label }}</p>
    <div class="empty-body">
      <slot />
    </div>
    <div v-if="$slots.action" class="empty-action">
      <slot name="action" />
    </div>
  </div>
</template>

<style scoped>
/* Drawn in outline, like anything else that is not there yet. */
.empty {
  padding: var(--space-5);
  border: var(--border-dashed);
  background: var(--surface-page);
  color: var(--text);
}

.empty-label {
  margin: 0 0 var(--space-2);
  color: var(--text-soft);
}

.empty-body > :deep(:last-child) {
  margin-block-end: 0;
}

.empty-action {
  margin-block-start: var(--space-4);
}
</style>
