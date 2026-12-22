<script setup>
// Two jump games side by side: [2, 3, 1, 1, 4], whose reach grows to cover the
// last position, and [3, 2, 1, 0, 4], where every jump lands on the 0 at
// position 3, so the reach stops there and position 4 is never reached.
const cellX = (index) => 120 + index * 64
const centre = (index) => cellX(index) + 28
const rows = [
  {
    label: 'can cross',
    top: 60,
    jumps: [2, 3, 1, 1, 4],
    reach: 4,
    answer: 'true',
    arcs: [
      [0, 2],
      [1, 4],
    ],
  },
  {
    label: 'stuck',
    top: 205,
    jumps: [3, 2, 1, 0, 4],
    reach: 3,
    answer: 'false',
    trap: 3,
    arcs: [
      [0, 3],
      [1, 3],
      [2, 3],
    ],
  },
]
// An arc over the cells from one position to another, rising more for longer jumps.
const arc = (top, from, to) => `M${centre(from)} ${top - 2} Q${(centre(from) + centre(to)) / 2} ${top - 12 - (to - from) * 14} ${centre(to)} ${top - 2}`
const head = (top, to) => `M${centre(to) - 10} ${top - 3} L${centre(to)} ${top - 2} L${centre(to) - 5} ${top - 10}`
const cellClass = (row, index) => {
  if (index === row.trap) return 'fig-active'
  if (index > row.reach) return 'fig-sunk'
  return 'fig-sheet'
}

const description =
  'Two rows of positions, each numbered 0 to 4. ' +
  'The top row, which can cross, holds the jumps 2, 3, 1, 1 and 4. Arcs above it show the farthest jump from position 0, to position 2, and from position 1, to position 4. ' +
  'A shaded bar under it, labelled can reach, covers every position from 0 to 4, and a note says true. ' +
  'The bottom row, stuck, holds the jumps 3, 2, 1, 0 and 4. Arcs show the farthest jump from positions 0, 1 and 2: all three land on position 3, which is shaded because it holds a 0. ' +
  'Its can reach bar covers positions 0 to 3 only. Position 4 is crossed out, with a note: never reached. A note says false.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 300" role="img" :aria-label="description">
    <g v-for="row in rows" :key="row.label">
      <text class="fig-title" x="10" :y="row.top + 28" font-size="16">{{ row.label }}</text>

      <g v-for="[from, to] in row.arcs" :key="`${row.label}-arc-${from}`">
        <path class="fig-pen" :d="arc(row.top, from, to)" />
      </g>
      <path class="fig-pen" :d="head(row.top, row.arcs[0][1])" />
      <path v-if="row.arcs.length > 1 && row.arcs[1][1] !== row.arcs[0][1]" class="fig-pen" :d="head(row.top, row.arcs[1][1])" />

      <g v-for="(jump, index) in row.jumps" :key="`${row.label}-cell-${index}`">
        <rect :class="cellClass(row, index)" :x="cellX(index)" :y="row.top" width="56" height="44" />
        <text class="fig-title" :x="centre(index)" :y="row.top + 29" font-size="18" text-anchor="middle">{{ jump }}</text>
        <text class="fig-soft" :x="centre(index)" :y="row.top + 80" font-size="13" text-anchor="middle">{{ index }}</text>
      </g>
      <path
        v-if="row.reach < row.jumps.length - 1"
        class="fig-line-thin"
        :d="`M${cellX(row.reach + 1)} ${row.top} l56 44 M${cellX(row.reach + 1) + 56} ${row.top} l-56 44`"
      />

      <rect class="fig-done" :x="cellX(0)" :y="row.top + 52" :width="cellX(row.reach) + 56 - cellX(0)" height="10" />
      <text class="fig-note" x="10" :y="row.top + 62" font-size="14">can reach</text>
      <text class="fig-soft" x="10" :y="row.top + 80" font-size="13">position</text>

      <text class="fig-title" x="446" :y="row.top + 28" font-size="16">{{ row.answer }}</text>
    </g>
    <text class="fig-note" x="446" y="267" font-size="14">never reached</text>
  </svg>
</template>
