<script setup>
import { computed, useId } from 'vue'
import BaseIcon from './BaseIcon.vue'
import { calloutKinds as kinds } from './callouts'

const props = defineProps({
  kind: {
    type: String,
    default: 'note',
    validator: (kind) => Object.hasOwn(kinds, kind),
  },
  /** Replaces the default title for this kind. */
  title: { type: String, default: '' },
})

const titleId = useId()
const heading = computed(() => props.title || kinds[props.kind].title)
const icon = computed(() => kinds[props.kind].icon)
</script>

<template>
  <div class="callout" :class="`callout-${kind}`" role="note" :aria-labelledby="titleId">
    <div class="callout-badge">
      <BaseIcon :name="icon" size="lg" />
    </div>
    <div class="callout-body">
      <p :id="titleId" class="callout-title label">{{ heading }}</p>
      <div class="callout-content">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.callout {
  --callout-fill: var(--state-info);

  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  border: var(--border);
  box-shadow: var(--shadow-sm);
  background: var(--surface-raised);
  color: var(--text);
}

.callout-analogy {
  --callout-fill: var(--highlight);
}

.callout-warning {
  --callout-fill: var(--accent);
}

.callout-mistake {
  --callout-fill: var(--state-danger);
}

.callout-badge {
  display: flex;
  align-items: flex-start;
  padding: var(--space-4) var(--space-3);
  border-inline-end: var(--border);
  background: var(--callout-fill);
}

.callout-body {
  padding: var(--space-4);
}

.callout-title {
  margin: 0 0 var(--space-2);
}

.callout-content > :deep(:last-child) {
  margin-block-end: 0;
}
</style>
