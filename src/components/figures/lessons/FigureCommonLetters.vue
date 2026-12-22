<script setup>
// ABCBDA above BDCABA, with the letters of their longest common subsequence,
// BCBA, joined by lines. The lines never cross, because a subsequence keeps
// the order of the letters.
const first = 'ABCBDA'.split('')
const second = 'BDCABA'.split('')
const pairs = [
  [1, 0],
  [2, 2],
  [3, 4],
  [5, 5],
]
const left = 150
const size = 56
const gap = 8
const x = (index) => left + index * (size + gap)
const inFirst = pairs.map((pair) => pair[0])
const inSecond = pairs.map((pair) => pair[1])

const description =
  'The word ABCBDA in a row of boxes, labelled “first”, above the word BDCABA, labelled “second”. ' +
  'Four letters of each word are shaded and joined by lines: the B, C, B and A of ABCBDA, its 2nd, 3rd, 4th and 6th letters, ' +
  'to the B, C, B and A of BDCABA, its 1st, 3rd, 5th and 6th letters. No two lines cross. ' +
  'The letters left out, A and D above and D and A below, are joined to nothing. ' +
  'A note says: “B C B A: in both words, in the same order”.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 280" role="img" :aria-label="description">
    <text class="fig-body" x="20" y="64" font-size="16">first</text>
    <text class="fig-body" x="20" y="194" font-size="16">second</text>

    <line v-for="[top, bottom] in pairs" :key="`line-${top}`" class="fig-line" :x1="x(top) + size / 2" :y1="84" :x2="x(bottom) + size / 2" :y2="160" />

    <g v-for="(letter, index) in first" :key="`first-${index}`">
      <rect :class="inFirst.includes(index) ? 'fig-found' : 'fig-sheet'" :x="x(index)" y="30" :width="size" :height="size - 2" />
      <text class="fig-title" :x="x(index) + size / 2" y="66" font-size="22" text-anchor="middle">{{ letter }}</text>
    </g>
    <g v-for="(letter, index) in second" :key="`second-${index}`">
      <rect :class="inSecond.includes(index) ? 'fig-found' : 'fig-sheet'" :x="x(index)" y="160" :width="size" :height="size - 2" />
      <text class="fig-title" :x="x(index) + size / 2" y="196" font-size="22" text-anchor="middle">{{ letter }}</text>
    </g>

    <text class="fig-note" x="280" y="258" font-size="17" text-anchor="middle">B C B A: in both words, in the same order</text>
  </svg>
</template>
