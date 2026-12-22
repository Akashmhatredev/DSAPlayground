<script setup>
// The list 4, 1, 2, 1, 2: the twins are joined and cancel out, and the 4,
// which has no partner, is what XOR of the whole list leaves.
const numbers = [4, 1, 2, 1, 2]
const left = 60
const gap = 86
const width = 64
const top = 112
const centre = (index) => left + index * gap + width / 2

const description =
  'The list 4, 1, 2, 1, 2 as five boxes in a row. ' +
  'A curved line above the boxes joins the two 1s and is labelled 1 ^ 1 = 0. ' +
  'A curved line below the boxes joins the two 2s and is labelled 2 ^ 2 = 0. ' +
  'The 4 has no partner: its box is shaded and marked left over. ' +
  'Along the bottom: 4 ^ 1 ^ 2 ^ 1 ^ 2 = 4.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <path class="fig-line-thin" :d="`M${centre(1)} ${top} C${centre(1)} 50 ${centre(3)} 50 ${centre(3)} ${top}`" />
    <text class="fig-note" :x="(centre(1) + centre(3)) / 2" y="56" font-size="16" text-anchor="middle">1 ^ 1 = 0</text>

    <path class="fig-line-thin" :d="`M${centre(2)} ${top + 50} C${centre(2)} 226 ${centre(4)} 226 ${centre(4)} ${top + 50}`" />
    <text class="fig-note" :x="(centre(2) + centre(4)) / 2" y="238" font-size="16" text-anchor="middle">2 ^ 2 = 0</text>

    <g v-for="(number, index) in numbers" :key="index">
      <rect :class="index === 0 ? 'fig-found' : 'fig-sheet'" :x="left + index * gap" :y="top" :width="width" height="50" />
      <text class="fig-title" :x="centre(index)" :y="top + 33" font-size="22" text-anchor="middle">{{ number }}</text>
    </g>
    <text class="fig-note" :x="centre(0)" :y="top - 14" font-size="16" text-anchor="middle">left over</text>

    <text class="fig-body" x="260" y="284" font-size="18" text-anchor="middle">4 ^ 1 ^ 2 ^ 1 ^ 2 = 4</text>
  </svg>
</template>
