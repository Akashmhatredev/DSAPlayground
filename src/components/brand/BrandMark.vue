<script setup>
// The logo mark: the letters D, S and A stored in an array of three cells.
// With `indexes` on, each cell shows its position underneath (0, 1, 2), the
// way every array in the lessons is drawn.
defineProps({
  size: {
    type: String,
    default: 'md',
    validator: (size) => ['sm', 'md', 'lg'].includes(size),
  },
  indexes: { type: Boolean, default: false },
  /** Use "dark" on ink surfaces: the outline turns cream and the first cell flips. */
  tone: {
    type: String,
    default: 'light',
    validator: (tone) => ['light', 'dark'].includes(tone),
  },
  /**
   * Names the mark for screen readers. Leave empty when the product name is
   * written out next to it; the mark is then hidden from them.
   */
  label: { type: String, default: '' },
})

const cells = [
  { letter: 'D', index: 0, x: 2, tone: 'ink' },
  { letter: 'S', index: 1, x: 34, tone: 'accent' },
  { letter: 'A', index: 2, x: 66, tone: 'cobalt' },
]
</script>

<template>
  <svg
    class="mark"
    :class="[`mark-${size}`, `mark-${tone}`]"
    :viewBox="indexes ? '0 0 104 56' : '0 0 104 42'"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <!-- The hard shadow, then the three cells on top of it. -->
    <rect class="mark-shadow" x="6" y="6" width="96" height="32" />
    <g v-for="cell in cells" :key="cell.letter">
      <rect class="mark-cell" :class="`mark-${cell.tone}`" :x="cell.x" y="2" width="32" height="32" />
      <text class="mark-letter" :class="`mark-on-${cell.tone}`" :x="cell.x + 16" y="19" font-size="23">
        {{ cell.letter }}
      </text>
      <text v-if="indexes" class="mark-index" :x="cell.x + 16" y="50" font-size="11">
        {{ cell.index }}
      </text>
    </g>
  </svg>
</template>

<style scoped>
.mark {
  flex: none;
  max-inline-size: 100%;
  block-size: auto;
}

.mark-sm {
  inline-size: var(--space-8);
}

.mark-md {
  inline-size: var(--space-9);
}

.mark-lg {
  inline-size: calc(var(--space-10) * 2);
}

.mark-shadow {
  fill: var(--line);
}

.mark-cell {
  stroke: var(--line);
  stroke-width: 3;
}

.mark-ink {
  fill: var(--surface-inverse);
}

.mark-accent {
  fill: var(--accent);
}

.mark-cobalt {
  fill: var(--accent-2);
}

.mark-letter {
  font-family: var(--font-display);
  font-weight: var(--weight-black);
  text-anchor: middle;
  dominant-baseline: central;
}

.mark-on-ink,
.mark-on-cobalt {
  fill: var(--text-inverse);
}

.mark-on-accent {
  fill: var(--text);
}

.mark-index {
  fill: var(--text);
  font-family: var(--font-mono);
  font-weight: var(--weight-bold);
  text-anchor: middle;
}

/*
 * On an ink surface the ink cell and the ink outline would disappear, so the
 * outline is drawn in cream and the first cell swaps its two colours.
 */
.mark-dark .mark-shadow {
  display: none;
}

.mark-dark .mark-cell {
  stroke: var(--text-inverse);
}

.mark-dark .mark-ink {
  fill: var(--text-inverse);
}

.mark-dark .mark-on-ink {
  fill: var(--text);
}

.mark-dark .mark-index {
  fill: var(--text-inverse);
}
</style>
