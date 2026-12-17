<script setup>
// One-pass two-sum on [3, 8, 1, 6, 4] with target 10, at its last step: the
// 4 needs 6, the Map of numbers already passed has 6 at position 3.
const numbers = [3, 8, 1, 6, 4]
const kinds = ['fig-done', 'fig-done', 'fig-done', 'fig-found', 'fig-active']
const seen = [
  { key: 3, value: 0 },
  { key: 8, value: 1 },
  { key: 1, value: 2 },
  { key: 6, value: 3 },
]
const left = 150
const step = 64
const top = 120
const row = 40

const description =
  'One-pass two-sum on the numbers 3, 8, 1, 6 and 4, at positions 0 to 4, with target 10. ' +
  'The first three numbers are shaded as passed, the 6 at position 3 is marked as found, and the 4 at position 4 is the one being looked at. ' +
  'A note says: 4 needs 10 − 4 = 6. ' +
  'On the right, the Map called seen holds 3 → 0, 8 → 1, 1 → 2 and 6 → 3, each number joined to its position. ' +
  'An arrow leads from the note to the row 6 → 3, which is marked as found. ' +
  'Underneath the note: answer [3, 4].'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 300" role="img" :aria-label="description">
    <text class="fig-body" x="136" y="64" font-size="15" text-anchor="end">numbers</text>
    <g v-for="(number, index) in numbers" :key="`number-${index}`">
      <text class="fig-soft" :x="left + 28 + index * step" y="26" font-size="13" text-anchor="middle">{{ index }}</text>
      <rect :class="kinds[index]" :x="left + index * step" y="34" width="56" height="44" />
      <text class="fig-title" :x="left + 28 + index * step" y="63" font-size="18" text-anchor="middle">{{ number }}</text>
    </g>
    <text class="fig-body" x="474" y="64" font-size="15">target 10</text>

    <text class="fig-note" x="40" y="150" font-size="16">4 needs 10 − 4 = 6</text>
    <path class="fig-pen" d="M180 160 q100 20 136 100" />
    <path class="fig-pen" d="M306 252 l10 8 l2 -12" />
    <text class="fig-title" x="40" y="220" font-size="17">answer [3, 4]</text>

    <text class="fig-title" x="410" y="108" font-size="17" text-anchor="middle">seen</text>
    <g v-for="(entry, index) in seen" :key="`seen-${entry.key}`">
      <rect :class="entry.key === 6 ? 'fig-found' : 'fig-sheet'" x="330" :y="top + index * row" width="48" height="32" />
      <text class="fig-title" x="354" :y="top + 22 + index * row" font-size="16" text-anchor="middle">{{ entry.key }}</text>
      <path class="fig-line-thin" :d="`M382 ${top + 16 + index * row} h40`" />
      <path class="fig-line-thin" :d="`M415 ${top + 10 + index * row} l7 6 l-7 6`" />
      <rect :class="entry.key === 6 ? 'fig-found' : 'fig-sheet'" x="432" :y="top + index * row" width="48" height="32" />
      <text class="fig-title" x="456" :y="top + 22 + index * row" font-size="16" text-anchor="middle">{{ entry.value }}</text>
    </g>
  </svg>
</template>
