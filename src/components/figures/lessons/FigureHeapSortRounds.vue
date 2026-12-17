<script setup>
// The first round of heap sort on [40, 70, 20, 90, 10, 60]: the max-heap after
// heapify, the top swapped to the end, then the new top sifted down. The last
// cell is in its final place and sits behind a line, outside the heap part.
const left = 170
const cell = 52
const step = 56
const rows = [
  { label: 'after heapify', y: 54, values: [90, 70, 60, 40, 10, 20], kinds: ['fig-active', 'fig-sheet', 'fig-sheet', 'fig-sheet', 'fig-sheet', 'fig-sheet'], split: false },
  { label: 'after the swap', y: 138, values: [20, 70, 60, 40, 10, 90], kinds: ['fig-active', 'fig-sheet', 'fig-sheet', 'fig-sheet', 'fig-sheet', 'fig-done'], split: true },
  { label: 'after sifting down', y: 222, values: [70, 40, 60, 20, 10, 90], kinds: ['fig-sheet', 'fig-sheet', 'fig-sheet', 'fig-sheet', 'fig-sheet', 'fig-done'], split: true },
]
const xOf = (index) => left + index * step
const middle = (index) => xOf(index) + cell / 2
const line = xOf(5) - 2

const description =
  'Heap sort on the array 40, 70, 20, 90, 10, 60, drawn as three rows of six cells. ' +
  'The first row, after heapify, is the max-heap 90, 70, 60, 40, 10, 20, with the largest value, 90, shaded on top at the front. ' +
  'A curved arrow marked “swap” goes from the first cell to the last. ' +
  'The second row, after the swap, is 20, 70, 60, 40, 10, 90: 90 is now in the last cell, shaded as finished behind a dividing line, and 20 is shaded on top. ' +
  'The third row, after sifting down, is 70, 40, 60, 20, 10, 90: 20 has sunk and the next largest value, 70, is on top. ' +
  'Under the third row, the five cells before the line are labelled “heap part” and the last cell “final place”.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <path class="fig-pen" :d="`M${middle(0)} ${rows[0].y - 4} Q${(middle(0) + middle(5)) / 2} -2 ${middle(5)} ${rows[0].y - 4}`" />
    <path class="fig-pen" :d="`M${middle(5) - 10} ${rows[0].y - 14} l10 10 l2 -14`" />
    <text class="fig-note" :x="(middle(0) + middle(5)) / 2" y="40" font-size="15" text-anchor="middle">swap</text>

    <g v-for="row in rows" :key="row.label">
      <text class="fig-body" x="12" :y="row.y + 26" font-size="14">{{ row.label }}</text>
      <g v-for="(value, index) in row.values" :key="index">
        <rect :class="row.kinds[index]" :x="xOf(index)" :y="row.y" :width="cell" height="40" />
        <text class="fig-title" :x="middle(index)" :y="row.y + 27" font-size="17" text-anchor="middle">{{ value }}</text>
      </g>
      <line v-if="row.split" class="fig-line" :x1="line" :y1="row.y - 8" :x2="line" :y2="row.y + 48" />
    </g>

    <text class="fig-note" :x="(xOf(0) + xOf(4) + cell) / 2" y="288" font-size="14" text-anchor="middle">heap part</text>
    <text class="fig-note" :x="middle(5)" y="288" font-size="14" text-anchor="middle">final place</text>
  </svg>
</template>
