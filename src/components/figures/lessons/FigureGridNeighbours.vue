<script setup>
// A grid is a graph. Left: a 3 by 3 grid, the middle place at row r, column c,
// with its four neighbours above, below, left and right shaded; the corners
// are not joined. Right: the same nine places as a grid graph, each a node
// joined only to the places beside it.
const size = 60
const left = 40
const top = 64
const labels = {
  '0,1': 'r−1, c',
  '2,1': 'r+1, c',
  '1,0': 'r, c−1',
  '1,2': 'r, c+1',
  '1,1': 'r, c',
}
const kind = (row, column) => {
  if (row === 1 && column === 1) return 'fig-active'
  if (labels[`${row},${column}`]) return 'fig-found'
  return 'fig-sheet'
}
const cells = []
for (let row = 0; row < 3; row++) {
  for (let column = 0; column < 3; column++) cells.push({ row, column })
}

const spacing = 76
const graphLeft = 322
const graphTop = 84
const radius = 17
const point = (row, column) => ({ x: graphLeft + column * spacing, y: graphTop + row * spacing })
const links = []
for (let row = 0; row < 3; row++) {
  for (let column = 0; column < 3; column++) {
    if (column < 2) links.push([point(row, column), point(row, column + 1)])
    if (row < 2) links.push([point(row, column), point(row + 1, column)])
  }
}

const description =
  'Two pictures of the same nine places. On the left, titled “the grid”: a grid of 3 rows and 3 columns. ' +
  'The middle square, marked “r, c”, is highlighted. The four squares beside it are shaded and marked with their positions: “r−1, c” above, “r+1, c” below, “r, c−1” to the left and “r, c+1” to the right. ' +
  'The four corner squares are plain, and a note says “corners: not joined”. ' +
  'On the right, titled “the grid graph”: nine circles in 3 rows of 3, each joined by a line only to the circles directly above, below, left and right of it, 12 lines in all. The middle circle and its four neighbours are shaded the same way.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text class="fig-note" :x="left + size * 1.5" y="44" font-size="16" text-anchor="middle">the grid</text>
    <g v-for="cell in cells" :key="`cell-${cell.row}-${cell.column}`">
      <rect :class="kind(cell.row, cell.column)" :x="left + cell.column * size" :y="top + cell.row * size" :width="size" :height="size" />
      <text
        v-if="labels[`${cell.row},${cell.column}`]"
        class="fig-body"
        :x="left + cell.column * size + size / 2"
        :y="top + cell.row * size + size / 2 + 5"
        font-size="13"
        text-anchor="middle"
      >
        {{ labels[`${cell.row},${cell.column}`] }}
      </text>
    </g>
    <text class="fig-note" :x="left + size * 1.5" y="274" font-size="15" text-anchor="middle">corners: not joined</text>

    <text class="fig-note" :x="graphLeft + spacing" y="44" font-size="16" text-anchor="middle">the grid graph</text>
    <line v-for="([from, to], index) in links" :key="`link-${index}`" class="fig-line-thin" :x1="from.x" :y1="from.y" :x2="to.x" :y2="to.y" />
    <g v-for="cell in cells" :key="`node-${cell.row}-${cell.column}`">
      <circle :class="kind(cell.row, cell.column)" :cx="point(cell.row, cell.column).x" :cy="point(cell.row, cell.column).y" :r="radius" />
    </g>
  </svg>
</template>
