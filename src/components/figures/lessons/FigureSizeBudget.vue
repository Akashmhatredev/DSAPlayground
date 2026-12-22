<script setup>
// How far each growth rate gets on a budget of 10⁸ steps: one row per rate,
// with the largest n that fits and a bar on a tenfold scale. A line at
// n = 100,000 shows which rates fit there and which stop short.
const left = 214
const perTenfold = 35
const lengthFor = (largest) => 6 + perTenfold * Math.log10(largest)

const rows = [
  { rate: 'n!', largest: '11', length: lengthFor(11) },
  { rate: '2ⁿ', largest: '26', length: lengthFor(26) },
  { rate: 'n³', largest: '464', length: lengthFor(464) },
  { rate: 'n²', largest: '10,000', length: lengthFor(10000) },
  { rate: 'n log n', largest: '4.5 million', length: lengthFor(4500000) },
  { rate: 'n', largest: '100 million', length: lengthFor(100000000) },
  { rate: 'log n', largest: 'any size', length: 330 },
]
const top = 66
const gap = 36
const yours = left + lengthFor(100000)

const description =
  'A chart of how far each growth rate gets on a budget of 10⁸ steps, worked out, not timed: about one second in this lesson’s illustration. ' +
  'Seven rows, each with a growth rate, the largest n that fits, and a bar whose length grows with that largest n, drawn on a tenfold scale. ' +
  'n! reaches n = 11, 2ⁿ reaches 26, n³ reaches 464, n² reaches 10,000, n log n reaches about 4.5 million, n reaches 100 million, and log n fits any size. ' +
  'A vertical line marks your n: 100,000. The bars for n log n, n and log n are shaded and reach past the line, so they fit; the bars for n!, 2ⁿ, n³ and n² stop short of it.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 360" role="img" :aria-label="description">
    <text class="fig-soft" x="20" y="48" font-size="13">growth rate</text>
    <text class="fig-soft" x="118" y="48" font-size="13">largest n</text>
    <text class="fig-soft" :x="left" y="48" font-size="13">on a budget of 10⁸ steps</text>

    <g v-for="(row, index) in rows" :key="row.rate">
      <text class="fig-title" x="20" :y="top + index * gap + 19" font-size="16">{{ row.rate }}</text>
      <text class="fig-body" x="118" :y="top + index * gap + 19" font-size="14">{{ row.largest }}</text>
      <rect :class="left + row.length > yours ? 'fig-done' : 'fig-sheet'" :x="left" :y="top + index * gap" :width="row.length" height="26" />
    </g>

    <path class="fig-pen" :d="`M${yours} 58 V${top + rows.length * gap + 4}`" />
    <text class="fig-note" :x="yours" y="336" font-size="15" text-anchor="middle">your n: 100,000</text>
    <text class="fig-note" x="20" y="336" font-size="14">worked out, not timed</text>
  </svg>
</template>
