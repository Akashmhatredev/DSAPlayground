<script setup>
// Binary search for 33 in eight sorted numbers, with what you would say at
// each look in a speech bubble: the first look rules out positions 0 to 3,
// the second finds 33 at position 5.
const items = [3, 8, 12, 19, 27, 33, 41, 56]
const ruledOut = [0, 1, 2, 3]
const found = 5
const left = 64
const width = 64
const top = 172
const height = 56
const centre = (index) => left + index * width + width / 2
const kind = (index) => (index === found ? 'fig-found' : ruledOut.includes(index) ? 'fig-sunk' : 'fig-sheet')

const bubbles = [
  { x: 24, lines: ['19 is too small:', 'rule out 0 to 3'], from: 250, to: centre(3) },
  { x: 348, lines: ['33 is the target:', 'return 5'], from: 430, to: centre(found) },
]

const description =
  'Binary search for 33 in eight sorted numbers, 3, 8, 12, 19, 27, 33, 41 and 56, at positions 0 to 7, with two speech bubbles saying each look out loud. ' +
  'The first bubble points at position 3 and says: 19 is too small: rule out 0 to 3. Positions 0 to 3 are shaded and crossed through, with the note “ruled out” under them. ' +
  'The second bubble points at position 5 and says: 33 is the target: return 5. That box is highlighted, with the note “found” under it. ' +
  'Under the picture: say what each look finds, and what it rules out.'
</script>

<template>
  <svg class="figure" viewBox="0 0 640 320" role="img" :aria-label="description">
    <g v-for="bubble in bubbles" :key="bubble.x">
      <rect class="fig-sheet" :x="bubble.x" y="20" width="268" height="78" rx="16" />
      <text v-for="(line, row) in bubble.lines" :key="line" class="fig-body" :x="bubble.x + 134" :y="52 + row * 28" font-size="17" text-anchor="middle">{{ line }}</text>
      <path class="fig-pen" :d="`M${bubble.from} 100 L${bubble.to} 164`" />
      <path class="fig-pen" :d="`M${bubble.to - 7} 155 L${bubble.to} 164 L${bubble.to + 8} 156`" />
    </g>

    <g v-for="(value, index) in items" :key="index">
      <rect :class="kind(index)" :x="left + index * width" :y="top" :width="width" :height="height" />
      <line v-if="ruledOut.includes(index)" class="fig-line-thin" :x1="left + index * width + 8" :y1="top + height - 8" :x2="left + (index + 1) * width - 8" :y2="top + 8" />
      <text :class="ruledOut.includes(index) ? 'fig-soft fig-title' : 'fig-title'" :x="centre(index)" :y="top + 36" font-size="20" text-anchor="middle">{{ value }}</text>
      <text class="fig-soft" :x="centre(index)" :y="top + height + 22" font-size="13" text-anchor="middle">{{ index }}</text>
    </g>

    <text class="fig-note" :x="(centre(0) + centre(3)) / 2" y="276" font-size="15" text-anchor="middle">ruled out</text>
    <text class="fig-note" :x="centre(found)" y="276" font-size="15" text-anchor="middle">found</text>
    <text class="fig-body" x="320" y="308" font-size="15" text-anchor="middle">say what each look finds, and what it rules out</text>
  </svg>
</template>
