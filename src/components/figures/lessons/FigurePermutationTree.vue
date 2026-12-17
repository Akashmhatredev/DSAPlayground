<script setup>
// The choices for every order of [1, 2, 3]: 3 ways to fill the first place,
// then 2 for the second, then the last item is the only one left.
const first = [1, 2, 3]
const orders = [
  [1, 2, 3],
  [1, 3, 2],
  [2, 1, 3],
  [2, 3, 1],
  [3, 1, 2],
  [3, 2, 1],
]
const rootX = 230
const firstX = (index) => 70 + index * 160
const orderX = (index) => 12 + index * 84
const width = 76

const description =
  'The choices for putting [1, 2, 3] in every order. At the top, nothing is placed. Three lines lead down to the first item placed: 1, 2 or 3. ' +
  'From each of those, two lines lead to the bottom row, where the second place is filled and the last item is the only one left. ' +
  'The bottom row holds the six orders, shaded: [1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2] and [3, 2, 1]. ' +
  'A note says 3 × 2 × 1 = 6, with labels for the first place, 3 choices, and the second place, 2 choices.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <line v-for="(item, index) in first" :key="`top-${item}`" class="fig-line-thin" :x1="rootX + width / 2" y1="56" :x2="firstX(index) + width / 2" y2="104" />
    <template v-for="(order, index) in orders" :key="`edge-${index}`">
      <line class="fig-line-thin" :x1="firstX(Math.floor(index / 2)) + width / 2" y1="138" :x2="orderX(index) + width / 2" y2="196" />
    </template>

    <rect class="fig-sheet" :x="rootX" y="22" :width="width" height="34" />
    <text class="fig-title" :x="rootX + width / 2" y="45" font-size="15" text-anchor="middle">[ ]</text>

    <g v-for="(item, index) in first" :key="item">
      <rect class="fig-sheet" :x="firstX(index)" y="104" :width="width" height="34" />
      <text class="fig-title" :x="firstX(index) + width / 2" y="127" font-size="15" text-anchor="middle">[{{ item }}]</text>
    </g>

    <g v-for="(order, index) in orders" :key="order.join()">
      <rect class="fig-found" :x="orderX(index)" y="196" :width="width" height="34" />
      <text class="fig-title" :x="orderX(index) + width / 2" y="219" font-size="13" text-anchor="middle">[{{ order.join(', ') }}]</text>
    </g>

    <text class="fig-note" x="330" y="84" font-size="13">first place: 3 choices</text>
    <text class="fig-note" x="320" y="176" font-size="13">second place: 2 choices</text>
    <text class="fig-body" x="260" y="270" font-size="15" text-anchor="middle">3 × 2 × 1 = 6</text>
  </svg>
</template>
