<script setup>
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'

// An error from the learner's code: what JavaScript said, where, and a
// plain-words hint. The line can be shown in the editor.
defineProps({
  /** { name, message, line, hint } as the runner reports it. */
  error: { type: Object, required: true },
  /** Smaller, for an error inside a test result. */
  compact: { type: Boolean, default: false },
})

defineEmits([
  /** The learner asked to see the line in the editor. */
  'show-line',
])
</script>

<template>
  <div class="run-error" :class="{ 'is-compact': compact }">
    <p class="run-error-title">
      <BaseIcon name="warning" size="sm" />
      <span>
        <strong>{{ error.name }}</strong>
        <template v-if="error.line !== null"> on line {{ error.line }}</template>
      </span>
    </p>
    <p class="run-error-message mono">{{ error.message }}</p>
    <p v-if="error.hint" class="run-error-hint">{{ error.hint }}</p>
    <BaseButton v-if="error.line !== null && !compact" size="sm" @click="$emit('show-line', error.line)">
      Show line {{ error.line }} in the editor
    </BaseButton>
  </div>
</template>

<style scoped>
.run-error {
  display: grid;
  justify-items: start;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border: var(--border);
  border-inline-start-width: var(--border-thick);
  border-inline-start-color: var(--text-danger);
  background: var(--surface-raised);
}

.run-error.is-compact {
  padding: var(--space-2) var(--space-3);
  border: var(--border-light);
  border-inline-start: var(--border-thick) solid var(--text-danger);
}

.run-error-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  color: var(--text-danger);
}

.run-error-message {
  margin: 0;
  overflow-wrap: anywhere;
}

.run-error-hint {
  margin: 0;
  font-size: var(--font-size-sm);
}
</style>
