<script setup>
// The same search on three lists of the same size: the number is first, in the middle, or last.
const size = 6
const rows = [
  { where: 'at the front', tag: 'best case', found: 0 },
  { where: 'in the middle', tag: 'a typical case', found: 2 },
  { where: 'at the end', tag: 'worst case', found: 5 },
].map((row, index) => ({ ...row, looks: row.found + 1, y: 14 + index * 62 }))

const looksLabel = (row) => (row.looks === 1 ? '1 look' : `${row.looks} looks`)
const cell = { left: 150, size: 36, gap: 6 }

const description =
  `Three rows of ${size} boxes, each searched from the left for one number. ` +
  rows.map((row) => `With the number ${row.where}, the ${row.tag}, the search takes ${looksLabel(row)}`).join('. ') +
  `. In each row the boxes already checked are shaded, the box holding the number is highlighted, and the boxes after it are never looked at.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 196" role="img" :aria-label="description">
    <g v-for="row in rows" :key="row.tag">
      <text class="fig-title" x="8" :y="row.y + 18" font-size="15">{{ row.where }}</text>
      <text class="fig-soft" x="8" :y="row.y + 36" font-size="12">{{ row.tag }}</text>

      <rect
        v-for="position in size"
        :key="position"
        :class="position - 1 === row.found ? 'fig-found' : position - 1 < row.found ? 'fig-done' : 'fig-sheet'"
        :x="cell.left + (position - 1) * (cell.size + cell.gap)"
        :y="row.y"
        :width="cell.size"
        :height="cell.size"
      />
      <!-- A tick in the box where the number is found -->
      <path
        class="fig-line"
        :d="`M${cell.left + row.found * (cell.size + cell.gap) + 9} ${row.y + 19} l7 8 l12 -16`"
      />

      <text :x="cell.left + size * (cell.size + cell.gap) + 12" :y="row.y + 23" font-size="14">{{ looksLabel(row) }}</text>
    </g>
  </svg>
</template>
