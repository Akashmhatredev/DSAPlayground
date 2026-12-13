<script setup>
// Changing one element: the computer goes straight to index 2 and replaces it.
const before = [4, 9, 2, 7]
const index = 2
const value = 5
const after = before.map((item, position) => (position === index ? value : item))
const labels = { before: 'before', after: 'after', note: `lockers[${index}] = ${value}`, nothing: 'nothing else moves' }
const x = (position) => 110 + position * 92

const description =
  `Two rows of four lockers, numbered 0, 1, 2 and 3. The row marked “${labels.before}” holds ${before.join(', ')}. ` +
  `The row marked “${labels.after}” holds ${after.join(', ')}: only index ${index} has changed, from ${before[index]} to ${value}. ` +
  `An arrow labelled “${labels.note}” goes straight to index ${index}, and a note says “${labels.nothing}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 220" role="img" :aria-label="description">
    <g v-for="(row, r) in [before, after]" :key="r">
      <text class="fig-soft" x="12" :y="r === 0 ? 62 : 172" font-size="13">{{ r === 0 ? labels.before : labels.after }}</text>
      <g v-for="(item, position) in row" :key="position">
        <rect
          :class="r === 1 && position === index ? 'fig-found' : position === index ? 'fig-active' : 'fig-sheet'"
          :x="x(position)"
          :y="r === 0 ? 30 : 140"
          width="72"
          height="56"
        />
        <text class="fig-title" :x="x(position) + 36" :y="r === 0 ? 67 : 177" font-size="22" text-anchor="middle">{{ item }}</text>
        <text class="fig-soft" :x="x(position) + 36" :y="r === 0 ? 102 : 212" font-size="12" text-anchor="middle">{{ position }}</text>
      </g>
    </g>
    <path class="fig-pen" :d="`M${x(index) + 36} 108 v24 m0 0 l-6 -9 m6 9 l6 -9`" />
    <text class="fig-note" :x="x(index) + 50" y="126" font-size="15">{{ labels.note }}</text>
    <text class="fig-body" x="12" y="126" font-size="13">{{ labels.nothing }}</text>
  </svg>
</template>
