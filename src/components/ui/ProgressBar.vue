<script setup>
import { computed, useId } from 'vue'

const props = defineProps({
  /** How far along, from 0 to `max`. Values outside that range are clamped. */
  value: { type: Number, required: true },
  max: { type: Number, default: 100 },
  /** What is being measured, such as "Arrays". Always shown. */
  label: { type: String, required: true },
  /** The value in words, such as "3 of 12 lessons". Defaults to a percentage. */
  valueText: { type: String, default: '' },
  tone: {
    type: String,
    default: 'accent',
    validator: (tone) => ['accent', 'success', 'cobalt'].includes(tone),
  },
})

const labelId = useId()

const safeMax = computed(() => (props.max > 0 ? props.max : 1))
const clamped = computed(() => Math.min(Math.max(props.value, 0), safeMax.value))
const percent = computed(() => Math.round((clamped.value / safeMax.value) * 100))
const text = computed(() => props.valueText || `${percent.value}%`)
</script>

<template>
  <div class="progress" :class="`progress-${tone}`">
    <div class="progress-head">
      <span :id="labelId" class="label">{{ label }}</span>
      <!-- The bar itself announces the value, so this visible copy is skipped by screen readers. -->
      <span class="progress-value label" aria-hidden="true">{{ text }}</span>
    </div>
    <div
      class="progress-track"
      role="progressbar"
      :aria-labelledby="labelId"
      aria-valuemin="0"
      :aria-valuemax="safeMax"
      :aria-valuenow="clamped"
      :aria-valuetext="text"
    >
      <div
        class="progress-fill"
        :class="{ 'is-partial': percent > 0 && percent < 100 }"
        :style="{ inlineSize: `${percent}%` }"
      />
    </div>
  </div>
</template>

<style scoped>
.progress {
  --progress-fill: var(--accent);
}

.progress-success {
  --progress-fill: var(--state-success);
}

.progress-cobalt {
  --progress-fill: var(--accent-2);
}

.progress-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-1) var(--space-4);
  margin-block-end: var(--space-2);
}

.progress-track {
  block-size: var(--space-5);
  border: var(--border);
  box-shadow: var(--shadow-sm);
  background: var(--surface-raised);
}

.progress-fill {
  block-size: 100%;
  background: var(--progress-fill);
  transition: inline-size var(--duration-slow) var(--ease-step);
}

/* A dividing line where the fill ends, unless the bar is empty or full. */
.progress-fill.is-partial {
  border-inline-end: var(--border);
}
</style>
