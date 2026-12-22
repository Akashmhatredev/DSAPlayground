<script setup>
// The Euclidean algorithm on 48 and 18 as a rectangle cut into squares: each
// round cuts off as many squares of the shorter side as fit, and the
// remainder is the strip left over. The last squares, 6 by 6, tile it all.
const unit = 8
const left = 88
const top = 46
const square = (x, y, side, kind) => ({ x: left + x * unit, y: top + y * unit, side: side * unit, label: String(side), kind })

const squares = [
  square(0, 0, 18, 'fig-sheet'),
  square(18, 0, 18, 'fig-sheet'),
  square(36, 0, 12, 'fig-sunk'),
  square(36, 12, 6, 'fig-active'),
  square(42, 12, 6, 'fig-active'),
]
const rounds = ['48 = 2 × 18 + 12', '18 = 1 × 12 + 6', '12 = 2 × 6 + 0']

const description =
  'The Euclidean algorithm drawn as a rectangle 48 wide and 18 tall, cut into squares. ' +
  'Two squares of 18 by 18 fill the left part, leaving a strip 12 wide: 48 = 2 × 18 + 12. ' +
  'One square of 12 by 12 fills the top of that strip, leaving a piece 12 by 6: 18 = 1 × 12 + 6. ' +
  'Two shaded squares of 6 by 6 fill that piece exactly, with nothing left over: 12 = 2 × 6 + 0. ' +
  'A note says that 6 by 6 squares tile it all, so the GCD is 6.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 320" role="img" :aria-label="description">
    <text class="fig-body" :x="left + 24 * unit" :y="top - 12" font-size="15" text-anchor="middle">48</text>
    <text class="fig-body" :x="left - 12" :y="top + 9 * unit + 5" font-size="15" text-anchor="end">18</text>

    <g v-for="(piece, index) in squares" :key="index">
      <rect :class="piece.kind" :x="piece.x" :y="piece.y" :width="piece.side" :height="piece.side" />
      <text class="fig-title" :x="piece.x + piece.side / 2" :y="piece.y + piece.side / 2 + 7" :font-size="piece.side > 60 ? 22 : 17" text-anchor="middle">{{ piece.label }}</text>
    </g>

    <text v-for="(round, index) in rounds" :key="round" class="fig-body" :x="left + index * 144" y="236" font-size="14">{{ round }}</text>
    <text class="fig-note" x="280" y="282" font-size="17" text-anchor="middle">6 by 6 squares tile it all: GCD = 6</text>
  </svg>
</template>
