<script setup>
// 12 and 10 in four bits, and the three operators that combine them column by
// column: & (both 1), | (either 1) and ^ (different).
const places = [8, 4, 2, 1]
const inputs = [
  { label: '12', bits: [1, 1, 0, 0] },
  { label: '10', bits: [1, 0, 1, 0] },
]
const results = [
  { label: '12 & 10', bits: [1, 0, 0, 0], value: 8, note: 'both 1' },
  { label: '12 | 10', bits: [1, 1, 1, 0], value: 14, note: 'either 1' },
  { label: '12 ^ 10', bits: [0, 1, 1, 0], value: 6, note: 'different' },
]
const left = 132
const gap = 52
const size = 44
const cellX = (index) => left + index * gap
const top = (row) => 40 + row * 42 + (row >= 2 ? 12 : 0)

const description =
  'Two numbers written in four bits, one above the other, under the place values 8, 4, 2 and 1: 12 is 1100 and 10 is 1010. ' +
  'Below a line are three results, each worked out column by column. ' +
  '12 & 10 is 1000, which is 8, with the note both 1. ' +
  '12 | 10 is 1110, which is 14, with the note either 1. ' +
  '12 ^ 10 is 0110, which is 6, with the note different. ' +
  'The 1s of each result are shaded. A note at the bottom says: each column on its own, nothing carried.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text v-for="(place, index) in places" :key="`place-${place}`" class="fig-soft" :x="cellX(index) + size / 2" y="28" font-size="15" text-anchor="middle">{{ place }}</text>

    <g v-for="(row, rowIndex) in inputs" :key="row.label">
      <text class="fig-title" x="118" :y="top(rowIndex) + 23" font-size="17" text-anchor="end">{{ row.label }}</text>
      <g v-for="(bit, index) in row.bits" :key="index">
        <rect class="fig-sheet" :x="cellX(index)" :y="top(rowIndex)" :width="size" height="34" />
        <text class="fig-title" :x="cellX(index) + size / 2" :y="top(rowIndex) + 24" font-size="18" text-anchor="middle">{{ bit }}</text>
      </g>
    </g>

    <line class="fig-line" :x1="left" y1="128" :x2="cellX(3) + size" y2="128" />

    <g v-for="(row, rowIndex) in results" :key="row.label">
      <text class="fig-title" x="118" :y="top(rowIndex + 2) + 23" font-size="17" text-anchor="end">{{ row.label }}</text>
      <g v-for="(bit, index) in row.bits" :key="index">
        <rect :class="bit ? 'fig-found' : 'fig-sheet'" :x="cellX(index)" :y="top(rowIndex + 2)" :width="size" height="34" />
        <text class="fig-title" :x="cellX(index) + size / 2" :y="top(rowIndex + 2) + 24" font-size="18" text-anchor="middle">{{ bit }}</text>
      </g>
      <text class="fig-body" :x="cellX(3) + size + 14" :y="top(rowIndex + 2) + 23" font-size="17">= {{ row.value }}</text>
      <text class="fig-note" x="412" :y="top(rowIndex + 2) + 23" font-size="16">{{ row.note }}</text>
    </g>

    <text class="fig-note" x="260" y="288" font-size="16" text-anchor="middle">each column on its own, nothing carried</text>
  </svg>
</template>
