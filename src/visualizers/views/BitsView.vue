<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { canAnimate, loadGsap, loadedGsap } from '../motion'

// Numbers as rows of binary digits, lined up in columns like a sum written
// on paper: the place value of each column across the top (while there are
// few enough columns to read), a row for each number, and a rule above the
// result. The column being worked on is highlighted in every row, and the
// digits of the result that have just been worked out are marked.
const props = defineProps({
  /** A step's bits: { name, width, rows: [{ label, value, role, digits }], operator, column, changed }. See trace.js. */
  bits: { type: Object, required: true },
})

const root = ref(null)
const OPERATOR_WORDS = { '&': 'AND', '|': 'OR', '^': 'XOR', '~': 'NOT', '<<': 'shift left', '>>': 'shift right, keeping the sign', '>>>': 'shift right, filling with 0' }

// Column i, from the left, holds the digit at position width − 1 − i.
const positions = computed(() => Array.from({ length: props.bits.width }, (unused, i) => props.bits.width - 1 - i))
const placeValues = computed(() => props.bits.width <= 16)
const placeValue = (position) => 2 ** position

const isColumn = (position) => props.bits.column === position
const isChanged = (row, position) => row.role === 'result' && props.bits.changed.includes(position)

const description = computed(() => {
  const { name, rows, operator, column, width } = props.bits
  const parts = [`${name ? `${name}: ` : ''}${rows.length === 1 ? 'a number' : `${rows.length} numbers`} in ${width} binary digits.`]
  for (const row of rows) parts.push(`${row.label}: ${row.digits.join(' ')}, which is ${row.value}${row.role === 'result' ? ', the result' : ''}.`)
  if (operator) parts.push(`The operation is ${OPERATOR_WORDS[operator] ?? operator}.`)
  if (column !== null) parts.push(`Working on the digit at position ${column}${placeValues.value ? `, worth ${placeValue(column)}` : ''}.`)
  return parts.join(' ')
})

// A row whose digits just changed: they drop into place.
watch(
  () => props.bits,
  async () => {
    if (!canAnimate()) return
    const gsap = await loadGsap()
    await nextTick()
    for (const element of root.value?.querySelectorAll('.digit.is-changed') ?? []) {
      gsap.fromTo(element, { y: -8 }, { y: 0, duration: 0.25, ease: 'steps(3)', overwrite: true })
    }
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})
</script>

<template>
  <div ref="root" class="bits">
    <p v-if="bits.name" class="bits-name label">{{ bits.name }}</p>
    <div class="bits-scroll" tabindex="0" role="region" :aria-label="bits.name || 'binary digits'">
      <div class="bits-picture" role="img" :aria-label="description">
        <div class="bits-table mono" aria-hidden="true" :style="{ '--width': bits.width }">
          <template v-if="placeValues">
            <span class="bits-label"></span>
            <span v-for="position in positions" :key="`v${position}`" class="place" :class="{ 'is-column': isColumn(position) }">{{ placeValue(position) }}</span>
            <span class="bits-value"></span>
          </template>

          <template v-for="(row, index) in bits.rows" :key="index">
            <span v-if="row.role === 'result'" class="bits-rule"></span>
            <span class="bits-label" :class="{ 'is-result': row.role === 'result' }">
              <span v-if="row.role === 'result' && bits.operator" class="bits-operator">{{ bits.operator }}</span>
              {{ row.label }}
            </span>
            <span
              v-for="(digit, i) in row.digits"
              :key="`d${index}-${i}`"
              class="digit"
              :class="[`is-${digit ? 'one' : 'zero'}`, { 'is-column': isColumn(positions[i]), 'is-changed': isChanged(row, positions[i]), 'is-result': row.role === 'result', 'is-group': bits.width > 8 && positions[i] % 4 === 3 && i > 0 }]"
              >{{ digit }}</span
            >
            <span class="bits-value" :class="{ 'is-result': row.role === 'result' }">= {{ row.value }}</span>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bits {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.bits-name {
  margin: 0;
  color: var(--text-soft);
}

.bits-scroll {
  overflow-x: auto;
  padding-block-end: var(--space-1);
}

.bits-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.bits-table {
  display: grid;
  grid-template-columns: auto repeat(var(--width), minmax(1.75rem, auto)) auto;
  gap: var(--space-1);
  align-items: center;
  inline-size: max-content;
}

.bits-label {
  padding-inline-end: var(--space-2);
  font-weight: var(--weight-bold);
  white-space: nowrap;
  text-align: end;
}

.bits-operator {
  margin-inline-end: var(--space-1);
  color: var(--text-accent);
}

.place {
  color: var(--text-soft);
  font-size: var(--font-size-xs);
  text-align: center;
}

.place.is-column {
  color: var(--text);
  font-weight: var(--weight-bold);
}

.digit {
  display: grid;
  place-items: center;
  min-block-size: 2rem;
  border: var(--border-light);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
  font-weight: var(--weight-bold);
}

.digit.is-one {
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

/* The rule above the result, as under a sum written on paper. */
.bits-rule {
  grid-column: 1 / -1;
  border-block-start: var(--border);
}

.digit.is-column {
  outline: var(--border-base) solid var(--viz-active);
  outline-offset: 1px;
}

.digit.is-changed {
  background: var(--viz-found);
  color: var(--viz-on-found);
}

/* A little gap every four digits, when there are many. */
.digit.is-group {
  margin-inline-start: var(--space-1);
}

.bits-value {
  padding-inline-start: var(--space-2);
  white-space: nowrap;
}
</style>
