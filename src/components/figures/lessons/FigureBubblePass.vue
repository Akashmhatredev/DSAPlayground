<script setup>
// One pass of bubble sort over [5, 1, 4, 2, 8]: a row per comparison, then the result.
const start = [5, 1, 4, 2, 8]
const rows = []
const items = [...start]
for (let i = 0; i < items.length - 1; i++) {
  const swap = items[i] > items[i + 1]
  rows.push({ items: [...items], pair: i, label: swap ? `${items[i]} > ${items[i + 1]}: swap` : `${items[i]} < ${items[i + 1]}: keep`, swap })
  if (swap) [items[i], items[i + 1]] = [items[i + 1], items[i]]
}
const after = [...items]
const x = (position) => 20 + position * 52
const y = (row) => 16 + row * 58
const labels = { after: 'after the pass', place: 'in its final place' }

const description =
  `One pass of bubble sort over ${start.join(', ')}, drawn as ${rows.length + 1} rows of five boxes. ` +
  rows.map((row, number) => `Row ${number + 1}: ${row.items.join(', ')}, with positions ${row.pair} and ${row.pair + 1} highlighted and the note “${row.label}”`).join('. ') +
  `. Last row, “${labels.after}”: ${after.join(', ')}, with ${after.at(-1)} marked “${labels.place}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 320" role="img" :aria-label="description">
    <g v-for="(row, number) in rows" :key="number">
      <g v-for="(value, position) in row.items" :key="position">
        <rect :class="position === row.pair || position === row.pair + 1 ? (row.swap ? 'fig-active' : 'fig-found') : 'fig-sheet'" :x="x(position)" :y="y(number)" width="44" height="40" />
        <text class="fig-title" :x="x(position) + 22" :y="y(number) + 27" font-size="18" text-anchor="middle">{{ value }}</text>
      </g>
      <text class="fig-note" :x="x(5) + 16" :y="y(number) + 26" font-size="16">{{ row.label }}</text>
    </g>

    <g>
      <rect v-for="(value, position) in after" :key="position" :class="position === after.length - 1 ? 'fig-done' : 'fig-sunk'" :x="x(position)" :y="y(rows.length)" width="44" height="40" />
      <text v-for="(value, position) in after" :key="`t${position}`" class="fig-title" :x="x(position) + 22" :y="y(rows.length) + 27" font-size="18" text-anchor="middle">{{ value }}</text>
      <text class="fig-body" :x="x(5) + 16" :y="y(rows.length) + 18" font-size="14">{{ labels.after }}</text>
      <text class="fig-soft" :x="x(5) + 16" :y="y(rows.length) + 36" font-size="13">{{ after.at(-1) }} is {{ labels.place }}</text>
    </g>
  </svg>
</template>
