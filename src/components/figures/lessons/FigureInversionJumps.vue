<script setup>
// Merging the sorted halves of 5, 2, 8, 1, 9, 3 while counting inversions.
// When 1 is taken from the right half, 2, 5 and 8 are still waiting on the
// left: it jumps over all three. When 3 is taken, only 5 and 8 are left.
const left = [2, 5, 8]
const right = [1, 3, 9]
const jumpers = [1, 3]
const merged = [...left, ...right].sort((a, b) => a - b)
const leftX = (index) => 40 + index * 56
const rightX = (index) => 300 + index * 56
const mergedX = (index) => 110 + index * 58
const cell = 50
const labels = {
  left: 'left half',
  right: 'right half',
  first: '1 jumps over 3',
  second: '3 jumps over 2',
  merged: 'merged',
  total: '1 + 1 inside, 3 + 2 across: 7 inversions',
}

const description =
  `Merging the two sorted halves of 5, 2, 8, 1, 9, 3. The ${labels.left} holds ${left.join(', ')}; the ${labels.right} holds ${right.join(', ')}, with ${jumpers.join(' and ')} shaded. ` +
  `A bracket above all three left numbers says “${labels.first}”: when 1 is taken, 2, 5 and 8 are still waiting. ` +
  `A bracket under 5 and 8 says “${labels.second}”: when 3 is taken, only 5 and 8 are still waiting. ` +
  `Below, the row labelled ${labels.merged} holds ${merged.join(', ')}, with 1 and 3 shaded as in the right half. ` +
  `At the bottom: ${labels.total}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text class="fig-body" :x="leftX(1) + cell / 2" y="22" font-size="14" text-anchor="middle">{{ labels.left }}</text>
    <text class="fig-body" :x="rightX(1) + cell / 2" y="22" font-size="14" text-anchor="middle">{{ labels.right }}</text>

    <text class="fig-note" :x="leftX(1) + cell / 2" y="44" font-size="14" text-anchor="middle">{{ labels.first }}</text>
    <path class="fig-pen" :d="`M${leftX(0) + 2} 58 v-8 H${leftX(2) + cell - 2} v8`" />

    <g v-for="(value, index) in left" :key="`l${value}`">
      <rect class="fig-sheet" :x="leftX(index)" y="64" :width="cell" height="42" />
      <text class="fig-title" :x="leftX(index) + cell / 2" y="92" font-size="19" text-anchor="middle">{{ value }}</text>
    </g>
    <g v-for="(value, index) in right" :key="`r${value}`">
      <rect :class="jumpers.includes(value) ? 'fig-active' : 'fig-sheet'" :x="rightX(index)" y="64" :width="cell" height="42" />
      <text class="fig-title" :x="rightX(index) + cell / 2" y="92" font-size="19" text-anchor="middle">{{ value }}</text>
    </g>

    <path class="fig-pen" :d="`M${leftX(1) + 2} 112 v8 H${leftX(2) + cell - 2} v-8`" />
    <text class="fig-note" :x="(leftX(1) + leftX(2) + cell) / 2" y="140" font-size="14" text-anchor="middle">{{ labels.second }}</text>

    <text class="fig-body" x="40" y="203" font-size="14">{{ labels.merged }}</text>
    <g v-for="(value, index) in merged" :key="`m${value}`">
      <rect :class="jumpers.includes(value) ? 'fig-active' : 'fig-done'" :x="mergedX(index)" y="176" :width="cell" height="42" />
      <text class="fig-title" :x="mergedX(index) + cell / 2" y="204" font-size="19" text-anchor="middle">{{ value }}</text>
    </g>

    <text class="fig-title" x="260" y="270" font-size="16" text-anchor="middle">{{ labels.total }}</text>
  </svg>
</template>
