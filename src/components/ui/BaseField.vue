<script setup>
import { computed, useId } from 'vue'
import BaseIcon from './BaseIcon.vue'

const props = defineProps({
  /** The visible name of the field. Every field has one. */
  label: { type: String, required: true },
  /** text, number, search and so on for a typed input; "select", "range" or "textarea" for those controls. */
  type: { type: String, default: 'text' },
  /** Choices for a select: [{ value: 'fast', label: 'Fast' }, ...]. */
  options: { type: Array, default: () => [] },
  /** Extra guidance shown under the field. */
  hint: { type: String, default: '' },
  /** What is wrong with the current value. Shown in place of the hint. */
  error: { type: String, default: '' },
  min: { type: Number, default: undefined },
  max: { type: Number, default: undefined },
  step: { type: Number, default: undefined },
  placeholder: { type: String, default: undefined },
  disabled: { type: Boolean, default: false },
  required: { type: Boolean, default: false },
  /** For a textarea: how many lines tall it starts. */
  rows: { type: Number, default: 3 },
  /** Turns off the browser's spelling and autocorrection, for fields that hold code or values. */
  code: { type: Boolean, default: false },
})

const model = defineModel({ type: [String, Number], default: '' })

const id = useId()
const hintId = `${id}-hint`
const errorId = `${id}-error`

const isNumeric = computed(() => props.type === 'number' || props.type === 'range')

// Tells screen readers which text explains this field.
const describedBy = computed(() => (props.error ? errorId : props.hint ? hintId : undefined))

const shared = computed(() => ({
  id,
  disabled: props.disabled,
  required: props.required,
  'aria-invalid': props.error ? 'true' : undefined,
  'aria-describedby': describedBy.value,
  ...(props.code ? { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off' } : {}),
}))

function update(event) {
  const raw = event.target.value
  // Number fields give numbers, but an emptied field stays empty instead of becoming 0.
  model.value = isNumeric.value && raw !== '' ? Number(raw) : raw
}
</script>

<template>
  <div class="field" :class="{ 'has-error': error, 'is-disabled': disabled }">
    <div class="field-head">
      <label class="field-label label" :for="id">{{ label }}</label>
      <output v-if="type === 'range'" class="field-output label" :for="id">{{ model }}</output>
    </div>

    <div v-if="type === 'select'" class="field-select">
      <select class="field-control" v-bind="shared" :value="model" @change="update">
        <option v-for="option in options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <BaseIcon class="field-chevron" name="chevron-down" size="sm" />
    </div>

    <input
      v-else-if="type === 'range'"
      class="field-range"
      type="range"
      v-bind="shared"
      :value="model"
      :min="min"
      :max="max"
      :step="step"
      @input="update"
    />

    <textarea
      v-else-if="type === 'textarea'"
      class="field-control field-textarea"
      v-bind="shared"
      :value="model"
      :rows="rows"
      :placeholder="placeholder"
      @input="update"
    />

    <input
      v-else
      class="field-control"
      v-bind="shared"
      :type="type"
      :value="model"
      :min="min"
      :max="max"
      :step="step"
      :placeholder="placeholder"
      @input="update"
    />

    <!-- The error replaces the hint, and says "Error" in words, not only in colour. -->
    <p v-if="error" :id="errorId" class="field-error">
      <BaseIcon name="warning" size="sm" />
      <span><span class="sr-only">Error: </span>{{ error }}</span>
    </p>
    <p v-else-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.field-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3);
}

.field-output {
  padding: 0 var(--space-2);
  border: var(--border-light);
  background: var(--highlight);
}

.field-control {
  inline-size: 100%;
  min-block-size: var(--size-control);
  padding: var(--space-2) var(--space-3);
  border: var(--border);
  border-radius: var(--radius-none);
  box-shadow: var(--shadow-sm);
  background: var(--surface-raised);
  color: var(--text);
  font-family: var(--font-mono);
  font-size: var(--font-size-base);
}

.field-textarea {
  resize: vertical;
  line-height: var(--leading-code);
}

.field-control::placeholder {
  color: var(--text-soft);
  opacity: 1;
}

.field-control:focus-visible {
  box-shadow: var(--offset-sm) var(--offset-sm) 0 var(--focus);
}

.field-select {
  position: relative;
}

.field-select .field-control {
  padding-inline-end: var(--space-7);
  appearance: none;
  cursor: pointer;
}

.field-chevron {
  position: absolute;
  inset-block-start: 50%;
  inset-inline-end: var(--space-3);
  translate: 0 -50%;
  pointer-events: none;
}

/* The slider is drawn from scratch so it matches the rest of the interface. */
.field-range {
  inline-size: 100%;
  block-size: var(--size-control);
  margin: 0;
  background: transparent;
  appearance: none;
  cursor: pointer;
}

.field-range::-webkit-slider-runnable-track {
  block-size: var(--size-track);
  border: var(--border-light);
  background: var(--surface-raised);
}

.field-range::-moz-range-track {
  block-size: var(--size-track);
  border: var(--border-light);
  background: var(--surface-raised);
}

.field-range::-webkit-slider-thumb {
  inline-size: var(--size-thumb);
  block-size: var(--size-thumb);
  margin-block-start: calc((var(--size-track) - var(--size-thumb)) / 2 - var(--border-thin));
  border: var(--border);
  border-radius: var(--radius-none);
  box-shadow: var(--shadow-sm);
  background: var(--accent);
  appearance: none;
}

.field-range::-moz-range-thumb {
  inline-size: var(--size-thumb);
  block-size: var(--size-thumb);
  border: var(--border);
  border-radius: var(--radius-none);
  box-shadow: var(--shadow-sm);
  background: var(--accent);
}

.field-hint,
.field-error {
  margin: 0;
  font-size: var(--font-size-sm);
}

.field-hint {
  color: var(--text-soft);
}

.field-error {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  color: var(--text-danger);
  font-weight: var(--weight-bold);
}

.field-error .icon {
  margin-block-start: var(--space-1);
}

.has-error .field-control {
  border-color: var(--text-danger);
  box-shadow: var(--offset-sm) var(--offset-sm) 0 var(--text-danger);
}

.is-disabled .field-control,
.is-disabled .field-range {
  border-style: dashed;
  box-shadow: none;
  background: var(--surface-sunk);
  color: var(--text-soft);
  cursor: not-allowed;
}
</style>
