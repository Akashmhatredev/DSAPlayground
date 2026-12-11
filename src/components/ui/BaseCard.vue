<script setup>
defineProps({
  /** The HTML element to render: section, article, li and so on. */
  as: { type: String, default: 'div' },
  /** A short technical label pinned to the top edge, such as "FIG. 01". */
  label: { type: String, default: '' },
  tone: {
    type: String,
    default: 'raised',
    validator: (tone) => ['raised', 'page', 'sunk', 'ink', 'accent', 'cobalt', 'highlight'].includes(tone),
  },
  shadow: {
    type: String,
    default: 'md',
    validator: (shadow) => ['none', 'sm', 'md', 'lg', 'accent', 'cobalt'].includes(shadow),
  },
})
</script>

<template>
  <component :is="as" class="card" :class="[`card-${tone}`, `card-shadow-${shadow}`]">
    <p v-if="label || $slots.label" class="card-label label">
      <slot name="label">{{ label }}</slot>
    </p>
    <slot />
  </component>
</template>

<style scoped>
.card {
  position: relative;
  padding: var(--space-5);
  border: var(--border);
  background: var(--surface-raised);
  color: var(--text);
}

.card > :deep(:last-child) {
  margin-block-end: 0;
}

/* The label straddles the top border like a tab stuck onto the card. */
.card-label {
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: var(--space-4);
  translate: 0 -55%;
  margin: 0;
  padding: var(--space-1) var(--space-2);
  border: var(--border-light);
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.card:has(> .card-label) {
  padding-block-start: var(--space-6);
}

/* Tones. Each one also re-points links and the focus ring so they stay readable. */
.card-page {
  background: var(--surface-page);
}

.card-sunk {
  background: var(--surface-sunk);
}

.card-ink {
  --text-link: var(--text-link-on-dark);
  --focus: var(--focus-on-dark);

  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.card-ink .card-label {
  background: var(--accent);
  color: var(--text);
}

.card-accent {
  --text-link: var(--text);
  --focus: var(--line);

  background: var(--accent);
}

.card-cobalt {
  --text-link: var(--text-inverse);
  --focus: var(--focus-on-dark);

  background: var(--accent-2);
  color: var(--text-inverse);
}

.card-highlight {
  background: var(--highlight);
}

.card-shadow-sm {
  box-shadow: var(--shadow-sm);
}

.card-shadow-md {
  box-shadow: var(--shadow-md);
}

.card-shadow-lg {
  box-shadow: var(--shadow-lg);
}

.card-shadow-accent {
  box-shadow: var(--shadow-accent);
}

.card-shadow-cobalt {
  box-shadow: var(--shadow-accent-2);
}
</style>
