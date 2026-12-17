<script setup>
// Reversing 4, 9, 2, 7 after two rounds of the loop: 4 and 9 are turned (9
// points back at 4, 4 at null); 2 and 7 still point forwards. Nothing moved.
const values = [4, 9, 2, 7]
const turned = 2
const left = 70
const gap = 104
const top = 66
const valueWidth = 44
const pointerWidth = 30
const height = 48
const x = (index) => left + index * gap
const middle = top + height / 2
const dot = (index) => x(index) + valueWidth + pointerWidth / 2
const leftNull = 6
const rightNull = x(values.length - 1) + valueWidth + pointerWidth + 14

const description =
  'Reversing the list 4, 9, 2, 7, after round 2 of the loop. The four nodes stay in their places, in a row. ' +
  'On the left is the turned part: the pointer of the node holding 9 curves back to the node holding 4, and the pointer of 4 curves back to a box marked null on the left. A label “prev” is above 9, where the turned part starts. ' +
  'On the right is the part still to turn: a label “current” is above 2, which still points forwards at 7, and 7 still points at a box marked null on the right. ' +
  'No arrow joins 9 to 2 any more. Notes under the row read “turned” below 4 and 9, and “still to turn” below 2 and 7.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 240" role="img" :aria-label="description">
    <text class="fig-note" :x="x(1) + valueWidth / 2" y="24" font-size="15" text-anchor="middle">prev</text>
    <path class="fig-pen" :d="`M${x(1) + valueWidth / 2} 32 v24 M${x(1) + valueWidth / 2 - 6} 49 l6 8 l6 -8`" />
    <text class="fig-note" :x="x(2) + valueWidth / 2" y="24" font-size="15" text-anchor="middle">current</text>
    <path class="fig-pen" :d="`M${x(2) + valueWidth / 2} 32 v24 M${x(2) + valueWidth / 2 - 6} 49 l6 8 l6 -8`" />

    <g v-for="(value, index) in values" :key="index">
      <rect :class="index < turned ? 'fig-done' : index === turned ? 'fig-active' : 'fig-sheet'" :x="x(index)" :y="top" :width="valueWidth" :height="height" />
      <rect class="fig-sunk" :x="x(index) + valueWidth" :y="top" :width="pointerWidth" :height="height" />
      <text class="fig-title" :x="x(index) + valueWidth / 2" :y="top + 32" font-size="21" text-anchor="middle">{{ value }}</text>
      <circle class="fig-ink" :cx="dot(index)" :cy="middle" r="5" />
    </g>

    <!-- The turned part: arrows curve under the row, back to the left. -->
    <path class="fig-line-thin" :d="`M${dot(1)} ${middle} C ${dot(1)} 160, ${x(0) + 22} 160, ${x(0) + 22} ${top + height + 4}`" />
    <path class="fig-line-thin" :d="`M${x(0) + 15} ${top + height + 13} l7 -9 l7 9`" />
    <path class="fig-line-thin" :d="`M${dot(0)} ${middle} C ${dot(0)} 150, ${leftNull + 22} 150, ${leftNull + 22} ${top + height - 4}`" />
    <path class="fig-line-thin" :d="`M${leftNull + 15} ${top + height + 5} l7 -9 l7 9`" />
    <rect class="fig-dark" :x="leftNull" :y="top + 6" width="44" :height="height - 12" />
    <text class="fig-on-dark" :x="leftNull + 22" :y="top + 29" font-size="13" text-anchor="middle">null</text>

    <!-- The part still to turn: arrows point forwards. -->
    <line class="fig-line-thin" :x1="dot(2)" :y1="middle" :x2="x(3) - 4" :y2="middle" />
    <path class="fig-line-thin" :d="`M${x(3) - 12} ${middle - 6} l8 6 l-8 6`" />
    <line class="fig-line-thin" :x1="dot(3)" :y1="middle" :x2="rightNull - 4" :y2="middle" />
    <path class="fig-line-thin" :d="`M${rightNull - 12} ${middle - 6} l8 6 l-8 6`" />
    <rect class="fig-dark" :x="rightNull" :y="top + 6" width="44" :height="height - 12" />
    <text class="fig-on-dark" :x="rightNull + 22" :y="top + 29" font-size="13" text-anchor="middle">null</text>

    <text class="fig-body" :x="(x(0) + x(1) + valueWidth + pointerWidth) / 2" y="200" font-size="15" text-anchor="middle">turned</text>
    <text class="fig-body" :x="(x(2) + x(3) + valueWidth + pointerWidth) / 2" y="200" font-size="15" text-anchor="middle">still to turn</text>
    <text class="fig-note" x="260" y="230" font-size="15" text-anchor="middle">after round 2</text>
  </svg>
</template>
