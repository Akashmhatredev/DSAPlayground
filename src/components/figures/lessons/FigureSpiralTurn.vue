<script setup>
// Two moves on the 3 × 3 grid 1 to 9. Left: spiral order, a pen line round
// the outside ring and into the middle. Right: the grid turned a quarter
// clockwise, its old left column (1, 4, 7) now the top row read bottom up.
const grid = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
]
const turned = grid[0].map((unused, c) => grid.map((row) => row[c]).reverse())
const spiral = [1, 2, 3, 6, 9, 8, 7, 4, 5]
const size = 48
const gap = 4
const cellX = (left, c) => left + c * (size + gap)
const cellY = (r) => 60 + r * (size + gap)
const leftGrid = 40
const rightGrid = 320
const labels = {
  spiral: 'spiral order',
  reads: `reads ${spiral.join(' ')}`,
  turn: 'quarter turn clockwise',
  note: 'column 0, read from the bottom up, becomes row 0',
}

const description =
  `Two copies of a 3 × 3 grid holding 1 to 9. The left one is labelled “${labels.spiral}”: a pen line runs along its top row, down its right column, back along its bottom row, up its left column and into the middle, ending with an arrow at 5. ` +
  `Under it: ${labels.reads}. Its left column, 1, 4 and 7, is shaded. ` +
  `An arrow leads to the right grid, labelled “${labels.turn}”, whose rows are ${turned.map((row) => row.join(' ')).join(', ')}; its top row, ${turned[0].join(' ')}, is shaded. ` +
  `At the bottom: ${labels.note}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text class="fig-body" :x="cellX(leftGrid, 1) + size / 2" y="40" font-size="15" text-anchor="middle">{{ labels.spiral }}</text>
    <g v-for="(row, r) in grid" :key="`l${r}`">
      <g v-for="(value, c) in row" :key="`l${r}-${c}`">
        <rect :class="c === 0 ? 'fig-active' : 'fig-sheet'" :x="cellX(leftGrid, c)" :y="cellY(r)" :width="size" :height="size" />
        <text class="fig-title" :x="cellX(leftGrid, c) + size / 2" :y="cellY(r) + 31" font-size="19" text-anchor="middle">{{ value }}</text>
      </g>
    </g>
    <path class="fig-pen" d="M50 70 H182 V202 H50 V122 H128" />
    <path class="fig-pen" d="M120 115 L128 122 L120 129" />
    <text class="fig-body" :x="cellX(leftGrid, 1) + size / 2" y="240" font-size="14" text-anchor="middle">{{ labels.reads }}</text>

    <path class="fig-pen" d="M214 136 H296" />
    <path class="fig-pen" d="M287 128 L296 136 L287 144" />

    <text class="fig-body" :x="cellX(rightGrid, 1) + size / 2" y="40" font-size="15" text-anchor="middle">{{ labels.turn }}</text>
    <g v-for="(row, r) in turned" :key="`r${r}`">
      <g v-for="(value, c) in row" :key="`r${r}-${c}`">
        <rect :class="r === 0 ? 'fig-active' : 'fig-sheet'" :x="cellX(rightGrid, c)" :y="cellY(r)" :width="size" :height="size" />
        <text class="fig-title" :x="cellX(rightGrid, c) + size / 2" :y="cellY(r) + 31" font-size="19" text-anchor="middle">{{ value }}</text>
      </g>
    </g>

    <text class="fig-note" x="260" y="280" font-size="15" text-anchor="middle">{{ labels.note }}</text>
  </svg>
</template>
