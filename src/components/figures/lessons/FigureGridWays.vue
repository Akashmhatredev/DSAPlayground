<script setup>
// The 3 by 3 map with the middle blocked, each place holding its number of
// ways from the start, and the two lattice paths drawn from corner to corner.
const ways = [
  [1, 1, 1],
  [1, null, 1],
  [1, 1, 2],
]
const left = 60
const top = 40
const size = 72
const x = (c) => left + c * size
const y = (r) => top + r * size

function kind(r, c) {
  if (ways[r][c] === null) return 'fig-dark'
  if (r === 2 && c === 2) return 'fig-active'
  if (r === 0 && c === 0) return 'fig-done'
  return 'fig-sheet'
}

const description =
  'A map of 3 rows and 3 columns. The top left place, marked “start”, holds 1. The middle place is dark and marked “blocked”. ' +
  'The other places hold their number of ways: 1 and 1 along the rest of the top row, 1 and 1 down the rest of the left column, 1 to the right of the blocked place, 1 below it, ' +
  'and 2 in the bottom right corner, marked “end”. ' +
  'Two pen lines run from the start to the end: one along the top and down the right side, the other down the left side and along the bottom. ' +
  'Notes on the right say “ways = above + left”, “corner: 1 + 1 = 2” and “with no blocks: 6”.'
</script>

<template>
  <svg class="figure" viewBox="0 0 600 300" role="img" :aria-label="description">
    <g v-for="(row, r) in ways" :key="`row-${r}`">
      <g v-for="(value, c) in row" :key="`${r}-${c}`">
        <rect :class="kind(r, c)" :x="x(c)" :y="y(r)" :width="size" :height="size" />
        <text v-if="value === null" class="fig-on-dark" :x="x(c) + size / 2" :y="y(r) + 41" font-size="13" text-anchor="middle">blocked</text>
        <text v-else class="fig-title" :x="x(c) + size / 2" :y="y(r) + 44" font-size="22" text-anchor="middle">{{ value }}</text>
      </g>
    </g>

    <text class="fig-note" x="96" y="30" font-size="16" text-anchor="middle">start</text>
    <text class="fig-note" x="240" y="282" font-size="16" text-anchor="middle">end</text>

    <path class="fig-pen" d="M76 52 H264 V234" />
    <path class="fig-pen" d="M257 226 l7 8 l7 -8" />
    <path class="fig-pen" d="M70 58 V246 H254" />
    <path class="fig-pen" d="M246 239 l8 7 l-8 7" />

    <text class="fig-note" x="320" y="100" font-size="18">ways = above + left</text>
    <text class="fig-note" x="320" y="146" font-size="18">corner: 1 + 1 = 2</text>
    <text class="fig-note" x="320" y="192" font-size="18">with no blocks: 6</text>
  </svg>
</template>
