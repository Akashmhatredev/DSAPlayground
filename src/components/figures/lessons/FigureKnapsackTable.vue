<script setup>
// The knapsack table for items [2, 3], [3, 4] and [4, 5] with room 0 to 5, at
// the moment the place for items 1 and 2 with room 5 is filled: it reads the
// place above (item 2 left out) and the place above, 3 to the left (item 2 put
// in), and keeps the larger, 7.
const left = 190
const width = 62
const height = 36
const rowTop = (row) => 60 + row * 60
const columnX = (column) => left + column * width

const rows = [
  { label: 'no items', values: [0, 0, 0, 0, 0, 0] },
  { label: 'item 1 [2, 3]', values: [0, 0, 3, 3, 3, 3] },
  { label: 'item 2 [3, 4]', values: [0, 0, 3, 4, 4, 7] },
  { label: 'item 3 [4, 5]', values: [null, null, null, null, null, null] },
]
const reads = ['1,5', '1,2']

function kind(row, column) {
  if (row === 2 && column === 5) return 'fig-active'
  if (reads.includes(`${row},${column}`)) return 'fig-found'
  if (rows[row].values[column] === null) return 'fig-sunk'
  return 'fig-sheet'
}

const description =
  'The knapsack table for the items [2, 3], [3, 4] and [4, 5], each written as [weight, value], with room 0 to 5 across the top. ' +
  'The row for no items holds 0 in every room. The row for item 1 [2, 3] holds 0, 0, 3, 3, 3 and 3. ' +
  'The row for item 2 [3, 4] holds 0, 0, 3, 4 and 4 so far, and its place for room 5 is being filled: 7. The row for item 3 [4, 5] is still empty. ' +
  'Two places of the row above are shaded, because the new place reads them: room 5, holding 3, and room 2, holding 3. ' +
  'One arrow comes straight down, marked “from above: leave item 2 out, 3”. ' +
  'Another comes along from room 2, marked “from 3 to the left: put it in, 3 + 4 = 7”. The larger, 7, is kept.'
</script>

<template>
  <svg class="figure" viewBox="0 0 600 340" role="img" :aria-label="description">
    <text class="fig-note" x="20" y="46" font-size="15">room</text>
    <text v-for="column in 6" :key="`head-${column}`" class="fig-soft" :x="columnX(column - 1) + width / 2" y="46" font-size="15" text-anchor="middle">{{ column - 1 }}</text>

    <g v-for="(row, r) in rows" :key="row.label">
      <text class="fig-body" x="20" :y="rowTop(r) + 24" font-size="15">{{ row.label }}</text>
      <g v-for="(value, c) in row.values" :key="`${r}-${c}`">
        <rect :class="kind(r, c)" :x="columnX(c)" :y="rowTop(r)" :width="width" :height="height" />
        <text v-if="value !== null" class="fig-title" :x="columnX(c) + width / 2" :y="rowTop(r) + 25" font-size="17" text-anchor="middle">{{ value }}</text>
      </g>
    </g>

    <path class="fig-pen" d="M345 156 V168 H515 V176" />
    <path class="fig-pen" d="M509 170 l6 7 l6 -7" />
    <path class="fig-pen" d="M545 156 V176" />
    <path class="fig-pen" d="M539 170 l6 7 l6 -7" />

    <text class="fig-note" x="20" y="306" font-size="15">from above: leave item 2 out, 3</text>
    <text class="fig-note" x="20" y="330" font-size="15">from 3 to the left: put it in, 3 + 4 = 7</text>
  </svg>
</template>
