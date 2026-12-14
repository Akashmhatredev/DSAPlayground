<script setup>
// Selection sort on [29, 10, 14, 37, 13]: the array at the start and after each round.
const start = [29, 10, 14, 37, 13]
const rows = [{ items: [...start], placed: 0, moved: [], label: 'start' }]
const items = [...start]
for (let i = 0; i < items.length - 1; i++) {
  let smallest = i
  for (let j = i + 1; j < items.length; j++) if (items[j] < items[smallest]) smallest = j
  const swapped = smallest !== i
  ;[items[i], items[smallest]] = [items[smallest], items[i]]
  rows.push({
    items: [...items],
    placed: i + 1,
    moved: swapped ? [i, smallest] : [],
    label: swapped ? `round ${i + 1}: ${items[i]} swapped in` : `round ${i + 1}: ${items[i]} already there`,
  })
}
const x = (position) => 20 + position * 52
const y = (row) => 14 + row * 58
const labels = { done: 'in place' }

const description =
  `Selection sort on ${start.join(', ')}, drawn as ${rows.length} rows of five boxes. ` +
  rows
    .map((row) => `“${row.label}”: ${row.items.join(', ')}${row.placed ? `, with the first ${row.placed} marked ${labels.done}` : ''}${row.moved.length ? `, positions ${row.moved[0]} and ${row.moved[1]} just swapped` : ''}`)
    .join('. ') +
  '.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 304" role="img" :aria-label="description">
    <g v-for="(row, number) in rows" :key="number">
      <g v-for="(value, position) in row.items" :key="position">
        <rect :class="row.moved.includes(position) ? 'fig-active' : position < row.placed ? 'fig-done' : 'fig-sheet'" :x="x(position)" :y="y(number)" width="44" height="40" />
        <text class="fig-title" :x="x(position) + 22" :y="y(number) + 27" font-size="17" text-anchor="middle">{{ value }}</text>
      </g>
      <text :class="number === 0 ? 'fig-body' : 'fig-note'" :x="x(5) + 16" :y="y(number) + 26" font-size="15">{{ row.label }}</text>
    </g>
  </svg>
</template>
