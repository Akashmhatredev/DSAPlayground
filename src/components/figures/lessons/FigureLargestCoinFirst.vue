<script setup>
// Paying 28 with 25, 10, 5 and 1, largest coin first: what is left to pay
// after each coin taken, with 10 and 5 passed over because they are too big.
const coins = [25, 10, 5, 1]
const left = [28, 3, 2, 1, 0]
const taken = [25, 1, 1, 1]
const boxX = (index) => 120 + index * 90

const description =
  'Paying 28 with coins of 25, 10, 5 and 1, taking the largest coin that fits each time. ' +
  'At the top, the coins, largest first: 25, 10, 5 and 1. ' +
  'Below, a row of boxes shows what is left to pay: 28, then 3, then 2, then 1, then 0, the last box shaded as finished. ' +
  'Above each arrow between two boxes is the coin taken: 25 first, then 1 three times. ' +
  'A note under the box holding 3 says: 10 and 5, too big for 3, passed over. ' +
  'At the bottom: 28 = 25 + 1 + 1 + 1, 4 coins.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 290" role="img" :aria-label="description">
    <text class="fig-note" x="10" y="46" font-size="16">coins, largest first</text>
    <g v-for="(coin, index) in coins" :key="`coin-${coin}`">
      <circle class="fig-sheet" :cx="250 + index * 55" cy="40" r="20" />
      <text :x="250 + index * 55" y="45" font-size="15" text-anchor="middle">{{ coin }}</text>
    </g>

    <text class="fig-note" x="10" y="105" font-size="15">coin taken</text>
    <g v-for="(coin, index) in taken" :key="`taken-${index}`">
      <circle class="fig-done" :cx="boxX(index) + 75" cy="100" r="17" />
      <text :x="boxX(index) + 75" y="105" font-size="14" text-anchor="middle">{{ coin }}</text>
      <path class="fig-line-thin" :d="`M${boxX(index) + 63} 152 h24`" />
      <path class="fig-line-thin" :d="`M${boxX(index) + 81} 146 l6 6 l-6 6`" />
    </g>

    <text class="fig-body" x="10" y="157" font-size="15">left to pay</text>
    <g v-for="(amount, index) in left" :key="`left-${index}`">
      <rect :class="index === left.length - 1 ? 'fig-done' : 'fig-sheet'" :x="boxX(index)" y="130" width="60" height="44" />
      <text class="fig-title" :x="boxX(index) + 30" y="159" font-size="18" text-anchor="middle">{{ amount }}</text>
    </g>

    <path class="fig-pen" d="M240 212 v-30" />
    <path class="fig-pen" d="M233 190 l7 -8 l7 8" />
    <text class="fig-note" x="200" y="234" font-size="15">10 and 5: too big for 3, passed over</text>

    <text class="fig-body" x="280" y="275" font-size="17" text-anchor="middle">28 = 25 + 1 + 1 + 1: 4 coins</text>
  </svg>
</template>
