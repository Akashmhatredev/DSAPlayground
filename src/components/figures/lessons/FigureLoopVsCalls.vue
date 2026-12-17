<script setup>
// The call stack at its tallest for three ways of working out 2 to the power 8:
// a loop (one frame), calling itself one step at a time (nine frames), and
// repeated squaring (five frames).
const columns = [
  { title: 'a loop', frames: ['power(2, 8)'], x: 20, note: '1 frame' },
  { title: 'calling itself', frames: ['power(2, 0)', 'power(2, 1)', 'power(2, 2)', 'power(2, 3)', 'power(2, 4)', 'power(2, 5)', 'power(2, 6)', 'power(2, 7)', 'power(2, 8)'], x: 190, note: '9 frames' },
  { title: 'repeated squaring', frames: ['power(2, 0)', 'power(2, 1)', 'power(2, 2)', 'power(2, 4)', 'power(2, 8)'], x: 360, note: '5 frames' },
]
const bottom = 262
const frameHeight = 22

const description =
  'Three ways of working out 2 to the power 8, each showing its call stack at the tallest moment. ' +
  'A loop: 1 frame, power(2, 8). ' +
  'Calling itself one step at a time: 9 frames, from power(2, 8) at the bottom through power(2, 7), power(2, 6), power(2, 5), power(2, 4), power(2, 3), power(2, 2) and power(2, 1) to power(2, 0) on top. ' +
  'Repeated squaring: 5 frames, power(2, 8), power(2, 4), power(2, 2), power(2, 1) and power(2, 0) on top, because each call halves the exponent.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 320" role="img" :aria-label="description">
    <g v-for="column in columns" :key="column.title">
      <text class="fig-body" :x="column.x + 70" y="22" font-size="15" text-anchor="middle">{{ column.title }}</text>
      <g v-for="(frame, index) in [...column.frames].reverse()" :key="frame">
        <rect :class="index === column.frames.length - 1 ? 'fig-active' : 'fig-sheet'" :x="column.x" :y="bottom - (index + 1) * frameHeight" width="140" :height="frameHeight" />
        <text class="fig-title" :x="column.x + 70" :y="bottom - index * frameHeight - 6" font-size="13" text-anchor="middle">{{ frame }}</text>
      </g>
      <text class="fig-note" :x="column.x + 70" y="290" font-size="15" text-anchor="middle">{{ column.note }}</text>
    </g>
  </svg>
</template>
