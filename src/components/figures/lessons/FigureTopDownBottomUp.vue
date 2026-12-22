<script setup>
// fib(6) worked out in two directions: top-down, each call asking for a smaller
// one and the answers coming back; bottom-up, a table filled from place 0, each
// place from the two before it.
const calls = ['fib(6)', 'fib(5)', 'fib(4)', 'fib(3)', 'fib(2)', 'fib(1)', 'fib(0)']
const callX = (index) => 20 + index * 88
const table = [0, 1, 1, 2, 3, 5, 8]
const cellX = (index) => 40 + index * 80

const description =
  'Two ways to work out fib(6). On top, top-down: a row of boxes, fib(6), fib(5), fib(4), fib(3), fib(2), fib(1) and fib(0), each with an arrow to the next, because each call asks for a smaller one. ' +
  'An arrow underneath points back the other way, marked “answers come back”. ' +
  'Below, bottom-up: a table of seven places, numbered 0 to 6, holding 0, 1, 1, 2, 3, 5 and 8. Places 0 to 5 are shaded as filled, and place 6 is shaded as the one being filled now. ' +
  'Two arrows run into place 6 from places 5 and 4, marked 5 + 3 = 8. An arrow under the table, marked “fill in this order”, points from place 0 to place 6.'
</script>

<template>
  <svg class="figure" viewBox="0 0 640 340" role="img" :aria-label="description">
    <text class="fig-title" x="20" y="30" font-size="18">top-down</text>
    <g v-for="(label, index) in calls" :key="label">
      <rect class="fig-sheet" :x="callX(index)" y="44" width="72" height="34" />
      <text class="fig-title" :x="callX(index) + 36" y="67" font-size="15" text-anchor="middle">{{ label }}</text>
      <path v-if="index < calls.length - 1" class="fig-line-thin" :d="`M${callX(index) + 74} 61 h12 m0 0 l-5 -4 m5 4 l-5 4`" />
    </g>
    <path class="fig-pen" d="M590 96 H 60" />
    <path class="fig-pen" d="M60 96 l9 -6 m-9 6 l9 6" />
    <text class="fig-note" x="325" y="122" font-size="17" text-anchor="middle">answers come back</text>

    <text class="fig-title" x="20" y="168" font-size="18">bottom-up</text>
    <path class="fig-pen" :d="`M${cellX(5) + 40} 214 C ${cellX(5) + 50} 192, ${cellX(6) + 26} 192, ${cellX(6) + 34} 210`" />
    <path class="fig-pen" :d="`M${cellX(4) + 40} 214 C ${cellX(4) + 70} 168, ${cellX(6) + 20} 168, ${cellX(6) + 42} 210`" />
    <path class="fig-pen" :d="`M${cellX(6) + 42} 210 l-8 -6 m8 6 l2 -10`" />
    <text class="fig-note" :x="cellX(6) + 40" y="164" font-size="16" text-anchor="middle">5 + 3 = 8</text>
    <g v-for="(value, index) in table" :key="index">
      <rect :class="index === 6 ? 'fig-active' : 'fig-done'" :x="cellX(index)" y="218" width="80" height="44" />
      <text :x="cellX(index) + 40" y="247" font-size="18" text-anchor="middle">{{ value }}</text>
      <text class="fig-soft" :x="cellX(index) + 40" y="282" font-size="14" text-anchor="middle">{{ index }}</text>
    </g>
    <path class="fig-pen" d="M60 300 H 590" />
    <path class="fig-pen" d="M590 300 l-9 -6 m9 6 l-9 6" />
    <text class="fig-note" x="325" y="326" font-size="17" text-anchor="middle">fill in this order</text>
  </svg>
</template>
