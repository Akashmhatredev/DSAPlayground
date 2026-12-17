<script setup>
// Two ways to dequeue 4 from the queue 4, 7, 2: with shift, the values left
// move one place towards the front; with a front position, nothing moves and
// front goes from 0 to 1.
const cellWidth = 56
const left = 150
const cellX = (index) => left + index * cellWidth
const shifted = [
  { value: '7', kind: 'fig-active' },
  { value: '2', kind: 'fig-sheet' },
  { value: '', kind: 'fig-sunk' },
]
const kept = [
  { value: '4', kind: 'fig-sunk' },
  { value: '7', kind: 'fig-active' },
  { value: '2', kind: 'fig-sheet' },
]

const description =
  'Two ways to dequeue 4 from the queue 4, 7, 2. ' +
  'At the top, with shift: a note says 4 leaves, and the boxes now hold 7 and 2 at positions 0 and 1, with the last place empty. ' +
  'Curved arrows show 7 and 2 each moving one place towards the front, and a note says 2 moves. ' +
  'At the bottom, with a front position: the boxes still hold 4, 7 and 2 at positions 0, 1 and 2. ' +
  'The 4 is crossed out and marked left behind, the 7 is shaded as the new front, and an arrow under it says front = 1. A note says 0 moves.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text class="fig-body" x="20" y="30" font-size="15">with shift</text>
    <text class="fig-note" x="20" y="90" font-size="15">4 leaves</text>
    <path class="fig-pen" d="M226 50 q-28 -22 -56 0" />
    <path class="fig-pen" d="M172 41 l-2 9 l9 1" />
    <path class="fig-pen" d="M282 50 q-28 -22 -56 0" />
    <path class="fig-pen" d="M228 41 l-2 9 l9 1" />
    <g v-for="(cell, index) in shifted" :key="`shift-${index}`">
      <rect :class="cell.kind" :x="cellX(index)" y="58" :width="cellWidth" height="48" />
      <text class="fig-title" :x="cellX(index) + cellWidth / 2" y="89" font-size="18" text-anchor="middle">{{ cell.value }}</text>
      <text class="fig-soft" :x="cellX(index) + cellWidth / 2" y="126" font-size="13" text-anchor="middle">{{ index }}</text>
    </g>
    <text class="fig-note" x="350" y="89" font-size="15">2 moves</text>

    <text class="fig-body" x="20" y="166" font-size="15">with a front position</text>
    <g v-for="(cell, index) in kept" :key="`kept-${index}`">
      <rect :class="cell.kind" :x="cellX(index)" y="180" :width="cellWidth" height="48" />
      <text class="fig-title" :x="cellX(index) + cellWidth / 2" y="211" font-size="18" text-anchor="middle">{{ cell.value }}</text>
      <text class="fig-soft" :x="cellX(index) + cellWidth / 2" y="248" font-size="13" text-anchor="middle">{{ index }}</text>
    </g>
    <path class="fig-line-thin" :d="`M${cellX(0) + 10} 220 L${cellX(0) + cellWidth - 10} 188`" />
    <text class="fig-note" x="20" y="210" font-size="15">left behind</text>
    <path class="fig-pen" :d="`M${cellX(1) + cellWidth / 2} 282 v-26`" />
    <path class="fig-pen" :d="`M${cellX(1) + cellWidth / 2 - 7} 264 l7 -9 l7 9`" />
    <text class="fig-note" :x="cellX(1) + cellWidth / 2 + 14" y="288" font-size="15">front = 1</text>
    <text class="fig-note" x="350" y="211" font-size="15">0 moves</text>
  </svg>
</template>
