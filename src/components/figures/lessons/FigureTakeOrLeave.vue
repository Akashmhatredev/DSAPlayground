<script setup>
// Houses 2, 7, 9, 3 and 1 with the row best under them, and the two choices
// that fill the last place: leave house 4, or take it.
const houses = [2, 7, 9, 3, 1]
const best = [2, 7, 11, 11, 12]
const taken = [0, 2, 4]
const x = (index) => 90 + index * 108

const description =
  'Five houses in a row, named house 0 to house 4, holding 2, 7, 9, 3 and 1 of money. Houses 0, 2 and 4 are shaded: they are the ones taken. ' +
  'Under them is the row best, the most money from the houses up to each one: 2, 7, 11, 11 and 12. The last place, 12, is shaded as the one being filled. ' +
  'Two arrows lead into it from below: a short one from the place before, marked “leave it: 11”, and a long one from two places before, marked “take it: 11 + 1 = 12”.'
</script>

<template>
  <svg class="figure" viewBox="0 0 640 350" role="img" :aria-label="description">
    <text class="fig-body" x="10" y="116" font-size="15">money</text>
    <g v-for="(money, index) in houses" :key="`house-${index}`">
      <polygon :class="taken.includes(index) ? 'fig-found' : 'fig-sheet'" :points="`${x(index) - 6},80 ${x(index) + 45},42 ${x(index) + 96},80`" />
      <rect :class="taken.includes(index) ? 'fig-found' : 'fig-sheet'" :x="x(index)" y="80" width="90" height="56" />
      <text :x="x(index) + 45" y="116" font-size="20" text-anchor="middle">{{ money }}</text>
      <text class="fig-soft" :x="x(index) + 45" y="158" font-size="13" text-anchor="middle">house {{ index }}</text>
    </g>

    <text class="fig-body" x="10" y="208" font-size="15">best</text>
    <g v-for="(total, index) in best" :key="`best-${index}`">
      <rect :class="index === 4 ? 'fig-active' : 'fig-sheet'" :x="x(index)" y="180" width="90" height="44" />
      <text :x="x(index) + 45" y="209" font-size="18" text-anchor="middle">{{ total }}</text>
    </g>

    <path class="fig-pen" :d="`M${x(3) + 45} 228 C ${x(3) + 55} 254, ${x(4) + 25} 254, ${x(4) + 35} 230`" />
    <path class="fig-pen" :d="`M${x(4) + 35} 230 l-8 4 m8 -4 l2 9`" />
    <text class="fig-note" :x="x(3) + 42" y="270" font-size="15" text-anchor="middle">leave it: 11</text>

    <path class="fig-pen" :d="`M${x(2) + 45} 228 C ${x(2) + 60} 318, ${x(4) + 60} 318, ${x(4) + 60} 230`" />
    <path class="fig-pen" :d="`M${x(4) + 60} 230 l-6 8 m6 -8 l6 8`" />
    <text class="fig-note" :x="x(3) + 30" y="336" font-size="16" text-anchor="middle">take it: 11 + 1 = 12</text>
  </svg>
</template>
