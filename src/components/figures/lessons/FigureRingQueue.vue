<script setup>
// The circular queue of the lesson's worked example, after enqueue 1, 2, 3,
// dequeue twice, then enqueue 4, 5, 6 in a row of 4 places: 5 and 6 have
// wrapped around to places 0 and 1, and the front is place 2.
const values = [5, 6, 3, 4]
const front = 2
const cellWidth = 78
const left = 104
const cellX = (place) => left + place * cellWidth

const description =
  'A circular queue in a row of 4 places, numbered 0 to 3, after the worked example. ' +
  'Place 0 holds 5, place 1 holds 6, place 2 holds 3 and place 3 holds 4. ' +
  'Place 2 is shaded, and an arrow under it says front = 2. A note on the left says size = 4, full. ' +
  'A curved arrow goes from the end of the row, after place 3, back over the top to place 0, and is labelled wraps around. ' +
  'Under the arrow is the sum that put 5 in place 0: (2 + 2) % 4 = 0. ' +
  'At the bottom: queue order: 3, 4, 5, 6.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text class="fig-note" x="260" y="34" font-size="16" text-anchor="middle">wraps around</text>
    <path class="fig-pen" :d="`M${cellX(3) + cellWidth / 2} 104 C${cellX(3) + cellWidth / 2} 34 ${cellX(0) + cellWidth / 2} 34 ${cellX(0) + cellWidth / 2} 104`" />
    <path class="fig-pen" :d="`M${cellX(0) + cellWidth / 2 - 7} 95 l7 9 l7 -9`" />
    <text class="fig-body" x="260" y="84" font-size="14" text-anchor="middle">(2 + 2) % 4 = 0</text>

    <g v-for="(value, place) in values" :key="place">
      <rect :class="place === front ? 'fig-active' : 'fig-sheet'" :x="cellX(place)" y="110" :width="cellWidth" height="56" />
      <text class="fig-title" :x="cellX(place) + cellWidth / 2" y="145" font-size="20" text-anchor="middle">{{ value }}</text>
      <text class="fig-soft" :x="cellX(place) + cellWidth / 2" y="188" font-size="14" text-anchor="middle">{{ place }}</text>
    </g>

    <path class="fig-pen" :d="`M${cellX(front) + cellWidth / 2} 236 v-30`" />
    <path class="fig-pen" :d="`M${cellX(front) + cellWidth / 2 - 7} 215 l7 -9 l7 9`" />
    <text class="fig-note" :x="cellX(front) + cellWidth / 2" y="256" font-size="15" text-anchor="middle">front = 2</text>
    <text class="fig-note" :x="left" y="256" font-size="15">size = 4, full</text>
    <text class="fig-body" x="260" y="288" font-size="15" text-anchor="middle">queue order: 3, 4, 5, 6</text>
  </svg>
</template>
