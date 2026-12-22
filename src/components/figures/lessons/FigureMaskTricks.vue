<script setup>
// The four one-bit moves on 13 with a mask for bit 2: only the column worth 4,
// under the "hole" of the mask, can change.
const places = [8, 4, 2, 1]
const column = 1
const rows = [
  { label: 'n', bits: [1, 1, 0, 1], value: 13 },
  { label: 'mask', bits: [0, 1, 0, 0], value: 4 },
  { label: 'n & mask', bits: [0, 1, 0, 0], value: 4, note: 'test' },
  { label: 'n | mask', bits: [1, 1, 0, 1], value: 13, note: 'set' },
  { label: 'n & ~mask', bits: [1, 0, 0, 1], value: 9, note: 'clear' },
  { label: 'n ^ mask', bits: [1, 0, 0, 1], value: 9, note: 'flip' },
]
const left = 140
const gap = 50
const size = 42
const cellX = (index) => left + index * gap
const top = (row) => 40 + row * 40 + (row >= 2 ? 14 : 0)

const description =
  'The four moves on one bit of n = 13, using a mask for bit 2. The columns are headed by the place values 8, 4, 2 and 1. ' +
  'n is 1101, which is 13, and mask is 0100, which is 4: a single 1 in the column worth 4. ' +
  'That column is outlined from top to bottom, like the hole in a card, and its cells are shaded. ' +
  'Below a line are the four results. n & mask is 0100, which is 4, marked test: it is not 0, so bit 2 is on. ' +
  'n | mask is 1101, still 13, marked set, because bit 2 was already 1. ' +
  'n & ~mask is 1001, which is 9, marked clear. n ^ mask is 1001, which is 9, marked flip. ' +
  'In every row the other three columns are the same as in n. A note at the bottom says: only bit 2 can change.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 340" role="img" :aria-label="description">
    <text v-for="(place, index) in places" :key="`place-${place}`" class="fig-soft" :x="cellX(index) + size / 2" y="24" font-size="15" text-anchor="middle">{{ place }}</text>

    <g v-for="(row, rowIndex) in rows" :key="row.label">
      <text class="fig-title" x="126" :y="top(rowIndex) + 22" font-size="16" text-anchor="end">{{ row.label }}</text>
      <g v-for="(bit, index) in row.bits" :key="index">
        <rect :class="index === column ? 'fig-active' : 'fig-sheet'" :x="cellX(index)" :y="top(rowIndex)" :width="size" height="32" />
        <text class="fig-title" :x="cellX(index) + size / 2" :y="top(rowIndex) + 23" font-size="17" text-anchor="middle">{{ bit }}</text>
      </g>
      <text class="fig-body" :x="cellX(3) + size + 14" :y="top(rowIndex) + 22" font-size="16">= {{ row.value }}</text>
      <text v-if="row.note" class="fig-note" x="420" :y="top(rowIndex) + 22" font-size="16">{{ row.note }}</text>
    </g>

    <line class="fig-line" :x1="left" y1="128" :x2="cellX(3) + size" y2="128" />
    <rect class="fig-line" :x="cellX(column) - 6" y="32" :width="size + 12" height="270" />

    <text class="fig-note" x="260" y="328" font-size="16" text-anchor="middle">only bit 2 can change</text>
  </svg>
</template>
