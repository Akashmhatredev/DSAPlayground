<script setup>
// The counterexample to largest coin first: paying 6 with coins of 1, 3 and 4.
// Largest first takes 4 + 1 + 1, three coins; the fewest is 3 + 3, two coins.
const rows = [
  { label: 'largest first', y: 100, coins: [4, 1, 1], kind: 'fig-sheet', total: '3 coins' },
  { label: 'fewest', y: 196, coins: [3, 3], kind: 'fig-done', total: '2 coins' },
]
const coinX = (index) => 190 + index * 80

const description =
  'Paying 6 with coins of 1, 3 and 4, two ways. ' +
  'The top row, largest first: coins of 4, 1 and 1, which add up to 6: 3 coins. ' +
  'A note under it says: the 4 leaves 2, and only 1s can pay it. ' +
  'The bottom row, fewest: two shaded coins of 3 and 3, which add up to 6: 2 coins.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 250" role="img" :aria-label="description">
    <text class="fig-body" x="280" y="34" font-size="17" text-anchor="middle">pay 6 with coins of 1, 3 and 4</text>
    <g v-for="row in rows" :key="row.label">
      <text class="fig-title" x="10" :y="row.y + 6" font-size="16">{{ row.label }}</text>
      <g v-for="(coin, index) in row.coins" :key="`${row.label}-${index}`">
        <circle :class="row.kind" :cx="coinX(index)" :cy="row.y" r="25" />
        <text class="fig-title" :x="coinX(index)" :y="row.y + 7" font-size="20" text-anchor="middle">{{ coin }}</text>
        <text v-if="index > 0" :x="coinX(index) - 40" :y="row.y + 6" font-size="18" text-anchor="middle">+</text>
      </g>
      <text :x="coinX(row.coins.length - 1) + 40" :y="row.y + 6" font-size="18">= 6</text>
      <text class="fig-title" x="450" :y="row.y + 6" font-size="18">{{ row.total }}</text>
    </g>
    <text class="fig-note" x="165" y="152" font-size="15">the 4 leaves 2, and only 1s can pay it</text>
  </svg>
</template>
