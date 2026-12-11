<script setup>
// A trace table: one row for each line that ran, one column for each variable.
const columns = [
  { title: 'line that ran', x: 12, width: 212 },
  { title: 'price', x: 224, width: 84 },
  { title: 'total', x: 308, width: 84 },
]
const rows = [
  { line: 'let total = 0', price: '—', total: 0 },
  { line: 'total = total + price', price: 3, total: 3 },
  { line: 'total = total + price', price: 5, total: 8 },
  { line: 'total = total + price', price: 2, total: 10 },
].map((row, index, all) => ({ ...row, y: 44 + index * 32, last: index === all.length - 1 }))

const note = 'the answer builds up'

const description =
  `A trace table with three columns: ${columns.map((column) => column.title).join(', ')}. ` +
  'Each row shows what the variables hold after one line has run. ' +
  rows
    .map((row) =>
      row.price === '—'
        ? `After “${row.line}”, price has no value yet and total is ${row.total}.`
        : `After “${row.line}” with price ${row.price}, total is ${row.total}.`,
    )
    .join(' ') +
  ` The total column reads ${rows.map((row) => row.total).join(', ')} from top to bottom, with a note: ${note}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 190" role="img" :aria-label="description">
    <rect class="fig-ink" x="20" y="20" width="380" height="160" />

    <!-- Column heads -->
    <g v-for="column in columns" :key="column.title">
      <rect class="fig-dark" :x="column.x" y="12" :width="column.width" height="32" />
      <text class="fig-on-dark" :x="column.x + 10" y="33" font-size="12">{{ column.title.toUpperCase() }}</text>
    </g>

    <!-- One row for each line that ran -->
    <g v-for="row in rows" :key="row.y">
      <rect class="fig-sheet" :x="columns[0].x" :y="row.y" :width="columns[0].width" height="32" />
      <rect class="fig-sheet" :x="columns[1].x" :y="row.y" :width="columns[1].width" height="32" />
      <rect :class="row.last ? 'fig-done' : 'fig-found'" :x="columns[2].x" :y="row.y" :width="columns[2].width" height="32" />

      <text class="fig-body" :x="columns[0].x + 10" :y="row.y + 21" font-size="13">{{ row.line }}</text>
      <text :x="columns[1].x + 42" :y="row.y + 22" font-size="15" text-anchor="middle">{{ row.price }}</text>
      <text :x="columns[2].x + 42" :y="row.y + 22" font-size="15" text-anchor="middle">{{ row.total }}</text>
    </g>

    <text class="fig-note" x="412" y="96" font-size="15">the answer</text>
    <text class="fig-note" x="412" y="114" font-size="15">builds up</text>
    <path class="fig-pen" d="M452 124c2 18-8 30-40 30M422 146l-11 8 12 6" />
  </svg>
</template>
