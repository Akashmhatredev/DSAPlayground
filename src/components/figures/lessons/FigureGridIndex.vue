<script setup>
// A grid of 3 rows and 4 columns, with grid[1][2] highlighted.
const grid = [
  [1, 0, 5, 8],
  [3, 9, 6, 2],
  [7, 4, 0, 1],
]
const row = 1
const column = 2
const x = (c) => 120 + c * 78
const y = (r) => 52 + r * 54
const labels = { row: 'row index', column: 'column index', pick: `grid[${row}][${column}]` }

const description =
  `A grid of ${grid.length} rows and ${grid[0].length} columns. Row numbers 0 to 2 run down the left side, labelled “${labels.row}”, ` +
  `and column numbers 0 to 3 run along the top, labelled “${labels.column}”. ` +
  grid.map((values, r) => `Row ${r} holds ${values.join(', ')}`).join('. ') +
  `. The value at row ${row}, column ${column} is highlighted: it is ${labels.pick}, which holds ${grid[row][column]}. Column ${column} is shaded from top to bottom.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 244" role="img" :aria-label="description">
    <text class="fig-note" x="120" y="18" font-size="15">{{ labels.column }}</text>
    <text class="fig-note" x="10" y="214" font-size="15">{{ labels.row }}</text>

    <!-- The column being read, shaded from top to bottom -->
    <rect class="fig-sunk" :x="x(column) - 6" y="26" width="78" height="186" />

    <text v-for="(unused, c) in grid[0]" :key="`c${c}`" class="fig-soft" :x="x(c) + 33" y="42" font-size="13" text-anchor="middle">{{ c }}</text>
    <g v-for="(values, r) in grid" :key="`r${r}`">
      <text class="fig-soft" x="92" :y="y(r) + 30" font-size="13" text-anchor="middle">{{ r }}</text>
      <g v-for="(value, c) in values" :key="`v${r}${c}`">
        <rect :class="r === row && c === column ? 'fig-active' : 'fig-sheet'" :x="x(c)" :y="y(r)" width="66" height="44" />
        <text class="fig-title" :x="x(c) + 33" :y="y(r) + 29" font-size="18" text-anchor="middle">{{ value }}</text>
      </g>
    </g>

    <!-- The name of the highlighted value, under its column -->
    <text class="fig-note" :x="x(column) + 33" y="236" font-size="15" text-anchor="middle">{{ labels.pick }}</text>
  </svg>
</template>
