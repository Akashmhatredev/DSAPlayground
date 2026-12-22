<script setup>
// A staircase of 5 stairs with the number of ways to reach each stair written
// on it, and the two last steps that lead into stair 5.
const ways = [1, 1, 2, 3, 5, 8]
const left = (stair) => 30 + stair * 100
const surface = (stair) => 340 - stair * 44

const description =
  'A staircase of 5 stairs, rising from the floor on the left to stair 5 on the right. Under each stair is its name, stair 0 for the floor up to stair 5. ' +
  'On each stair the number of ways to reach it is written by hand: 1 on the floor, then 1, 2, 3, 5 and 8. ' +
  'Stair 5 is shaded, and two arrows lead into it: one from stair 4, a step of 1, and one from stair 3, a step of 2. ' +
  'A note at the top says: last step from stair 4: 5 ways; last step from stair 3: 3 ways; stair 5: 5 + 3 = 8 ways.'
</script>

<template>
  <svg class="figure" viewBox="0 0 650 390" role="img" :aria-label="description">
    <rect v-for="stair in [1, 2, 3, 4, 5]" :key="`stair-${stair}`" :class="stair === 5 ? 'fig-active' : 'fig-sheet'" :x="left(stair)" :y="surface(stair)" width="100" :height="340 - surface(stair)" />
    <path class="fig-line" d="M10 340 H 640" />
    <g v-for="(count, stair) in ways" :key="`ways-${stair}`">
      <text class="fig-note" :x="left(stair) + 50" :y="surface(stair) - 10" font-size="24" text-anchor="middle">{{ count }}</text>
      <text class="fig-soft" :x="left(stair) + 50" y="364" font-size="14" text-anchor="middle">stair {{ stair }}</text>
    </g>

    <path class="fig-pen" d="M500 172 C 508 148, 526 136, 552 134" />
    <path class="fig-pen" d="M552 134 l-9 -5 m9 5 l-8 6" />
    <path class="fig-pen" d="M402 216 C 410 120, 470 92, 548 112" />
    <path class="fig-pen" d="M548 112 l-10 -2 m10 2 l-6 -8" />

    <text class="fig-body" x="30" y="40" font-size="16">last step from stair 4: 5 ways</text>
    <text class="fig-body" x="30" y="66" font-size="16">last step from stair 3: 3 ways</text>
    <text class="fig-body" x="30" y="96" font-size="17">stair 5: 5 + 3 = 8 ways</text>
  </svg>
</template>
