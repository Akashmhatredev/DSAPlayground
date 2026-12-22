<script setup>
// The scores 3, 1, 4, 1, 5, 9, 2, 6 with the longest increasing run ending at
// each place written under it, and arrows joining the run 3, 4, 5, 9 that the
// walk back finds.
const numbers = [3, 1, 4, 1, 5, 9, 2, 6]
const longest = [1, 1, 2, 1, 3, 4, 2, 4]
const picks = [0, 2, 4, 5]
const left = 130
const size = 52
const step = 58
const x = (index) => left + index * step
const middle = (index) => x(index) + size / 2
const hops = picks.slice(1).map((to, index) => [picks[index], to])
const note = '3 < 4 < 5 < 9: length 4'

const description =
  'Two rows of boxes. The row labelled “numbers” holds 3, 1, 4, 1, 5, 9, 2 and 6. ' +
  'Under it, the row labelled “longest” holds 1, 1, 2, 1, 3, 4, 2 and 4: the longest increasing run ending at each number. ' +
  'The numbers 3, 4, 5 and 9 are shaded, and curved arrows above the row hop from 3 to 4, from 4 to 5 and from 5 to 9. ' +
  'A note says: 3 < 4 < 5 < 9: length 4.'
</script>

<template>
  <svg class="figure" viewBox="0 0 600 250" role="img" :aria-label="description">
    <path v-for="[from, to] in hops" :key="`hop-${from}`" class="fig-pen" :d="`M${middle(from) + 4} 78 Q${(middle(from) + middle(to)) / 2} ${36 - (to - from) * 4} ${middle(to) - 4} 78`" />
    <path v-for="[from, to] in hops" :key="`head-${from}`" class="fig-pen" :d="`M${middle(to) - 14} 70 l10 8 l2 -12`" />

    <text class="fig-body" x="20" y="114" font-size="16">numbers</text>
    <text class="fig-body" x="20" y="180" font-size="16">longest</text>

    <g v-for="(number, index) in numbers" :key="`number-${index}`">
      <rect :class="picks.includes(index) ? 'fig-found' : 'fig-sheet'" :x="x(index)" y="84" :width="size" :height="size - 4" />
      <text class="fig-title" :x="middle(index)" y="116" font-size="20" text-anchor="middle">{{ number }}</text>
      <rect class="fig-sunk" :x="x(index)" y="150" :width="size" :height="size - 4" />
      <text class="fig-title" :x="middle(index)" y="182" font-size="20" text-anchor="middle">{{ longest[index] }}</text>
    </g>

    <text class="fig-note" x="300" y="234" font-size="18" text-anchor="middle">{{ note }}</text>
  </svg>
</template>
