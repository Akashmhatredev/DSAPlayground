<script setup>
// Every subset of a, b and c as a mask from 0 to 7: the bits are written
// c, b, a, so item a goes with the rightmost bit. Mask 5 is outlined.
const letters = ['c', 'b', 'a']
const places = [4, 2, 1]
const rows = Array.from({ length: 8 }, (unused, mask) => {
  const bits = places.map((place) => (mask & place ? 1 : 0))
  const chosen = ['a', 'b', 'c'].filter((letter, i) => mask & (1 << i))
  return { mask, bits, subset: `{${chosen.join(', ')}}` }
})
const outlined = 5
const top = (row) => 66 + row * 36
const cellX = (index) => 150 + index * 50

const description =
  'A table of every subset of the items a, b and c, one row for each mask from 0 to 7. ' +
  'The middle three columns are the bits of the mask, headed c, b and a, worth 4, 2 and 1, so item a goes with the rightmost bit. Shaded cells are 1s. ' +
  'The rows read: 0 is 000, the empty subset {}; 1 is 001, {a}; 2 is 010, {b}; 3 is 011, {a, b}; ' +
  '4 is 100, {c}; 5 is 101, {a, c}; 6 is 110, {b, c}; 7 is 111, {a, b, c}. ' +
  'The outer columns are headed mask and subset. The row for mask 5 is outlined.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 370" role="img" :aria-label="description">
    <text class="fig-title" x="80" y="50" font-size="16" text-anchor="middle">mask</text>
    <g v-for="(letter, index) in letters" :key="letter">
      <text class="fig-soft" :x="cellX(index) + 20" y="24" font-size="14" text-anchor="middle">{{ places[index] }}</text>
      <text class="fig-title" :x="cellX(index) + 20" y="50" font-size="17" text-anchor="middle">{{ letter }}</text>
    </g>
    <text class="fig-title" x="330" y="50" font-size="16">subset</text>

    <g v-for="(row, rowIndex) in rows" :key="row.mask">
      <text class="fig-title" x="80" :y="top(rowIndex) + 21" font-size="17" text-anchor="middle">{{ row.mask }}</text>
      <g v-for="(bit, index) in row.bits" :key="index">
        <rect :class="bit ? 'fig-found' : 'fig-sheet'" :x="cellX(index)" :y="top(rowIndex)" width="40" height="30" />
        <text class="fig-title" :x="cellX(index) + 20" :y="top(rowIndex) + 21" font-size="16" text-anchor="middle">{{ bit }}</text>
      </g>
      <text class="fig-body" x="330" :y="top(rowIndex) + 21" font-size="17">{{ row.subset }}</text>
    </g>

    <rect class="fig-line" x="44" :y="top(outlined) - 4" width="440" height="38" />
  </svg>
</template>
