<script setup>
// The list 4, 9, 2 as a doubly linked list: every node has a previous pointer,
// a value and a next pointer; head and tail point at the two ends.
const values = [4, 9, 2]
const left = 70
const gap = 140
const top = 70
const side = 30
const middleWidth = 44
const height = 52
const width = side * 2 + middleWidth
const x = (index) => left + index * gap
const forward = top + 14
const back = top + height - 14
const leftNull = 6
const rightNull = x(values.length - 1) + width + 18

const description =
  'A doubly linked list holding 4, 9 and 2. Each node is a box in three parts: its previous pointer, labelled prev, its value, and its next pointer, labelled next. ' +
  'A label “head” points at the node holding 4, and a label “tail” points at the node holding 2. ' +
  'Along the top, arrows lead forwards: from 4 to 9, from 9 to 2, and from 2 to a box marked null on the right. ' +
  'Along the bottom, arrows lead back: from 2 to 9, from 9 to 4, and from 4 to a box marked null on the left. ' +
  'A note says: next leads forwards, prev leads back.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 230" role="img" :aria-label="description">
    <text class="fig-note" :x="x(0) + width / 2" y="24" font-size="15" text-anchor="middle">head</text>
    <path class="fig-pen" :d="`M${x(0) + width / 2} 32 v28 M${x(0) + width / 2 - 6} 53 l6 8 l6 -8`" />
    <text class="fig-note" :x="x(2) + width / 2" y="24" font-size="15" text-anchor="middle">tail</text>
    <path class="fig-pen" :d="`M${x(2) + width / 2} 32 v28 M${x(2) + width / 2 - 6} 53 l6 8 l6 -8`" />

    <g v-for="(value, index) in values" :key="index">
      <rect class="fig-sunk" :x="x(index)" :y="top" :width="side" :height="height" />
      <rect :class="index === 1 ? 'fig-active' : 'fig-sheet'" :x="x(index) + side" :y="top" :width="middleWidth" :height="height" />
      <rect class="fig-sunk" :x="x(index) + side + middleWidth" :y="top" :width="side" :height="height" />
      <text class="fig-title" :x="x(index) + side + middleWidth / 2" :y="top + 34" font-size="21" text-anchor="middle">{{ value }}</text>
      <circle class="fig-ink" :cx="x(index) + width - side / 2" :cy="forward" r="4" />
      <circle class="fig-ink" :cx="x(index) + side / 2" :cy="back" r="4" />
    </g>

    <!-- Forward arrows, from each next pointer. -->
    <g v-for="index in values.length" :key="`f${index}`">
      <line class="fig-line-thin" :x1="x(index - 1) + width - side / 2" :y1="forward" :x2="(index < values.length ? x(index) : rightNull) - 4" :y2="forward" />
      <path class="fig-line-thin" :d="`M${(index < values.length ? x(index) : rightNull) - 12} ${forward - 6} l8 6 l-8 6`" />
    </g>
    <!-- Backward arrows, from each previous pointer. -->
    <g v-for="index in values.length" :key="`b${index}`">
      <line class="fig-line-thin" :x1="x(index - 1) + side / 2" :y1="back" :x2="(index > 1 ? x(index - 2) + width : leftNull + 44) + 4" :y2="back" />
      <path class="fig-line-thin" :d="`M${(index > 1 ? x(index - 2) + width : leftNull + 44) + 12} ${back - 6} l-8 6 l8 6`" />
    </g>

    <rect class="fig-dark" :x="leftNull" :y="top + 8" width="44" :height="height - 16" />
    <text class="fig-on-dark" :x="leftNull + 22" :y="top + 31" font-size="13" text-anchor="middle">null</text>
    <rect class="fig-dark" :x="rightNull" :y="top + 8" width="44" :height="height - 16" />
    <text class="fig-on-dark" :x="rightNull + 22" :y="top + 31" font-size="13" text-anchor="middle">null</text>

    <text class="fig-soft" :x="x(0) + side / 2" y="144" font-size="12" text-anchor="middle">prev</text>
    <text class="fig-soft" :x="x(0) + side + middleWidth / 2" y="144" font-size="12" text-anchor="middle">value</text>
    <text class="fig-soft" :x="x(0) + width - side / 2" y="144" font-size="12" text-anchor="middle">next</text>

    <text class="fig-note" x="260" y="200" font-size="16" text-anchor="middle">next leads forwards, prev leads back</text>
  </svg>
</template>
