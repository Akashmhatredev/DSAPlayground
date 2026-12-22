<script setup>
// 13 as a row of four light switches: the switches worth 8, 4 and 1 are on,
// the one worth 2 is off, so the bits read 1101.
const switches = [
  { worth: 8, on: true },
  { worth: 4, on: true },
  { worth: 2, on: false },
  { worth: 1, on: true },
]
const left = 30
const gap = 95
const width = 75
const centre = (index) => left + index * gap + width / 2

const description =
  'A row of four light switches showing the number 13. Above the switches are their place values: 8, 4, 2 and 1, from the left. ' +
  'The switches worth 8, 4 and 1 are on: shaded, with the lever pushed up. The switch worth 2 is off, with the lever pushed down. ' +
  'Under each switch is its bit, 1 for on and 0 for off: 1, 1, 0 and 1, so the bits read 1101. ' +
  'The leftmost bit is marked most significant and the rightmost bit least significant. ' +
  'Notes on the right name the three rows: place values, switches and bits. Along the bottom: 8 + 4 + 1 = 13.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 320" role="img" :aria-label="description">
    <g v-for="(item, index) in switches" :key="item.worth">
      <text class="fig-title" :x="centre(index)" y="42" font-size="22" text-anchor="middle">{{ item.worth }}</text>
      <rect :class="item.on ? 'fig-found' : 'fig-sheet'" :x="left + index * gap" y="56" :width="width" height="110" />
      <rect class="fig-dark" :x="centre(index) - 12" :y="item.on ? 70 : 116" width="24" height="36" />
      <text class="fig-body" :x="centre(index)" y="190" font-size="15" text-anchor="middle">{{ item.on ? 'on' : 'off' }}</text>
      <text class="fig-title" :x="centre(index)" y="228" font-size="28" text-anchor="middle">{{ item.on ? 1 : 0 }}</text>
    </g>

    <text class="fig-note" :x="centre(0)" y="258" font-size="15" text-anchor="middle">most significant</text>
    <text class="fig-note" :x="centre(3)" y="258" font-size="15" text-anchor="middle">least significant</text>

    <text class="fig-note" x="420" y="42" font-size="16">place values</text>
    <text class="fig-note" x="420" y="116" font-size="16">switches</text>
    <text class="fig-note" x="420" y="228" font-size="16">bits</text>

    <text class="fig-body" :x="centre(0) + (centre(3) - centre(0)) / 2" y="300" font-size="18" text-anchor="middle">8 + 4 + 1 = 13</text>
  </svg>
</template>
