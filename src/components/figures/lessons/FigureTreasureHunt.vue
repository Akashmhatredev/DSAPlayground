<script setup>
// The list 4, 9, 2 as three nodes, like three clues of a treasure hunt: head
// points at the first, each pointer leads to the next, and the last leads to null.
const values = [4, 9, 2]
const left = 30
const gap = 146
const top = 78
const valueWidth = 56
const pointerWidth = 40
const height = 50
const x = (index) => left + index * gap
const nullX = x(values.length)

const description =
  'A linked list holding 4, 9 and 2, drawn as three nodes in a row, labelled clue 1, clue 2 and clue 3. ' +
  'Each node is a box in two parts: on the left its value, on the right its next pointer. The two parts of the first node are labelled “value” and “next”. ' +
  'A label “head” above the first node points down at it: the head node. ' +
  'An arrow leaves the pointer of the node holding 4 and ends at the node holding 9; another leads from 9 to 2. ' +
  'The pointer of the node holding 2 leads to a box marked null, the end of the list. ' +
  'A note says: follow the arrows, one at a time.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 220" role="img" :aria-label="description">
    <text class="fig-note" :x="x(0) + valueWidth / 2" y="26" font-size="16" text-anchor="middle">head</text>
    <path class="fig-pen" :d="`M${x(0) + valueWidth / 2} 34 v36`" />
    <path class="fig-pen" :d="`M${x(0) + valueWidth / 2 - 7} 62 l7 9 l7 -9`" />

    <g v-for="(value, index) in values" :key="index">
      <rect :class="index === 0 ? 'fig-active' : 'fig-sheet'" :x="x(index)" :y="top" :width="valueWidth" :height="height" />
      <rect class="fig-sunk" :x="x(index) + valueWidth" :y="top" :width="pointerWidth" :height="height" />
      <text class="fig-title" :x="x(index) + valueWidth / 2" :y="top + 33" font-size="22" text-anchor="middle">{{ value }}</text>
      <circle class="fig-ink" :cx="x(index) + valueWidth + pointerWidth / 2" :cy="top + height / 2" r="5" />
      <line
        class="fig-line-thin"
        :x1="x(index) + valueWidth + pointerWidth / 2"
        :y1="top + height / 2"
        :x2="(index + 1 < values.length ? x(index + 1) : nullX) - 4"
        :y2="top + height / 2"
      />
      <path class="fig-line-thin" :d="`M${(index + 1 < values.length ? x(index + 1) : nullX) - 13} ${top + height / 2 - 7} l9 7 l-9 7`" />
      <text class="fig-body" :x="x(index) + (valueWidth + pointerWidth) / 2" y="182" font-size="14" text-anchor="middle">clue {{ index + 1 }}</text>
    </g>

    <text class="fig-soft" :x="x(0) + valueWidth / 2" y="150" font-size="12" text-anchor="middle">value</text>
    <text class="fig-soft" :x="x(0) + valueWidth + pointerWidth / 2" y="150" font-size="12" text-anchor="middle">next</text>

    <rect class="fig-dark" :x="nullX" :y="top + 5" width="50" :height="height - 10" />
    <text class="fig-on-dark" :x="nullX + 25" :y="top + 31" font-size="14" text-anchor="middle">null</text>

    <text class="fig-note" x="260" y="212" font-size="15" text-anchor="middle">follow the arrows, one at a time</text>
  </svg>
</template>
