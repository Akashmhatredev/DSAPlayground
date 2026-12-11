<script setup>
defineProps({
  as: { type: String, default: 'span' },
  tone: {
    type: String,
    default: 'paper',
    validator: (tone) =>
      ['paper', 'ink', 'accent', 'cobalt', 'success', 'warning', 'danger', 'info'].includes(tone),
  },
})
</script>

<template>
  <component :is="as" class="tag label" :class="`tag-${tone}`">
    <slot />
  </component>
</template>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border: var(--border-light);
  background: var(--surface-raised);
  color: var(--text);
  white-space: nowrap;
}

.tag-ink {
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.tag-accent {
  background: var(--accent);
}

.tag-cobalt {
  background: var(--accent-2);
  color: var(--text-inverse);
}

.tag-success {
  background: var(--state-success);
}

.tag-warning {
  background: var(--state-warning);
}

.tag-danger {
  background: var(--state-danger);
}

.tag-info {
  background: var(--state-info);
}
</style>
