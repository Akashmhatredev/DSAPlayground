<script setup>
// Merge sort on [38, 27, 43, 3]: split down to single items, then merge back up.
const rows = [
  { pieces: [[38, 27, 43, 3]], label: 'start', kind: 'sheet' },
  { pieces: [[38, 27], [43, 3]], label: 'split in half', kind: 'sheet' },
  { pieces: [[38], [27], [43], [3]], label: 'one item each', kind: 'sunk' },
  { pieces: [[27, 38], [3, 43]], label: 'merge pairs', kind: 'found' },
  { pieces: [[3, 27, 38, 43]], label: 'merge halves', kind: 'done' },
]
const box = 44
const gap = 16
const width = (piece) => piece.length * box
const total = (row) => row.pieces.reduce((sum, piece) => sum + width(piece), 0) + gap * (row.pieces.length - 1)
const left = (row, index) => 20 + (300 - total(row)) / 2 + row.pieces.slice(0, index).reduce((sum, piece) => sum + width(piece) + gap, 0)
const y = (row) => 14 + row * 62

const description =
  'Merge sort on 38, 27, 43, 3, drawn as five rows. ' +
  rows.map((row) => `“${row.label}”: ${row.pieces.map((piece) => `[${piece.join(', ')}]`).join(' ')}`).join('. ') +
  '. The first three rows go down, splitting; the last two go up, merging.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 320" role="img" :aria-label="description">
    <g v-for="(row, number) in rows" :key="number">
      <g v-for="(piece, index) in row.pieces" :key="index">
        <g v-for="(value, position) in piece" :key="position">
          <rect :class="`fig-${row.kind}`" :x="left(row, index) + position * box" :y="y(number)" :width="box" height="40" />
          <text class="fig-title" :x="left(row, index) + position * box + box / 2" :y="y(number) + 27" font-size="17" text-anchor="middle">{{ value }}</text>
        </g>
      </g>
      <text :class="number < 3 ? 'fig-body' : 'fig-note'" x="350" :y="y(number) + 26" font-size="15">{{ row.label }}</text>
    </g>
    <path class="fig-pen" d="M336 40 v104" />
    <path class="fig-pen" d="M330 136 l6 10 l6 -10" />
    <path class="fig-pen" d="M336 300 v-104" />
    <path class="fig-pen" d="M330 204 l6 -10 l6 10" />
  </svg>
</template>
