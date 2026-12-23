<script setup>
// The learner's own rating of their answer, after comparing it with the model
// answer: solid, shaky or missed. A group of radio buttons, so it works with
// the arrow keys and says which is chosen.
import { useId } from 'vue'
import { RATINGS } from '@/interview/performance'

defineProps({
  /** The question asked above the choices. */
  legend: { type: String, default: 'How did it go?' },
})

const rating = defineModel({ type: String, default: null })
const name = useId()
</script>

<template>
  <fieldset class="rating">
    <legend class="rating-legend">{{ legend }}</legend>
    <div class="rating-options">
      <label v-for="option in RATINGS" :key="option.id" class="rating-option" :class="[`is-${option.id}`, { 'is-chosen': rating === option.id }]">
        <input v-model="rating" class="rating-input" type="radio" :name="name" :value="option.id" />
        <span class="rating-label label">{{ option.label }}</span>
        <span class="rating-meaning">{{ option.meaning }}</span>
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.rating {
  margin: 0;
  padding: 0;
  border: 0;
  min-inline-size: 0;
}

.rating-legend {
  margin-block-end: var(--space-3);
  padding: 0;
  font-weight: var(--weight-bold);
}

.rating-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  gap: var(--space-3);
}

.rating-option {
  position: relative;
  display: grid;
  gap: var(--space-1);
  min-block-size: var(--size-control);
  padding: var(--space-3) var(--space-4) var(--space-3) var(--space-7);
  border: var(--border);
  background: var(--surface-raised);
  cursor: pointer;
}

.rating-input {
  position: absolute;
  inset-block-start: var(--space-4);
  inset-inline-start: var(--space-4);
  margin: 0;
  accent-color: var(--text);
}

.rating-option:has(.rating-input:focus-visible) {
  outline: var(--focus-width) solid var(--focus);
  outline-offset: var(--focus-offset);
}

.rating-option.is-chosen {
  box-shadow: var(--shadow-sm);
}

.rating-option.is-solid.is-chosen {
  background: var(--state-success);
}

.rating-option.is-shaky.is-chosen {
  background: var(--state-warning);
}

.rating-option.is-missed.is-chosen {
  background: var(--state-danger);
}

.rating-meaning {
  font-size: var(--font-size-sm);
}
</style>
