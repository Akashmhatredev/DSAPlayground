<script setup>
// The histogram [2, 1, 5, 6, 2, 3] with its largest rectangle: 5 tall over
// positions 2 and 3, stopped on each side by the first lower bar.
const heights = [2, 1, 5, 6, 2, 3]
// Stretch from every bar to the first lower bar on each side, and keep the largest.
let best = { area: -1 }
heights.forEach((height, position) => {
  let left = position
  while (left > 0 && heights[left - 1] >= height) left -= 1
  let right = position
  while (right < heights.length - 1 && heights[right + 1] >= height) right += 1
  const area = height * (right - left + 1)
  if (area > best.area) best = { area, height, left, right }
})
const width = best.right - best.left + 1
const walls = [best.left - 1, best.right + 1]

const unit = 30
const base = 250
const barWidth = 58
const x = (position) => 70 + position * barWidth
const top = (height) => base - height * unit
const labels = {
  area: `${best.height} × ${width} = ${best.area}`,
  leftStop: `${heights[walls[0]]} < ${best.height}: stop`,
  rightStop: `${heights[walls[1]]} < ${best.height}: stop`,
  largest: 'the largest rectangle',
}
const barClass = (position) => (walls.includes(position) ? 'fig-active' : 'fig-sheet')

const description =
  `A histogram of ${heights.length} bars, each 1 wide, with heights ${heights.join(', ')} over positions ${heights.map((unused, position) => position).join(', ')}. ` +
  `A rectangle ${best.height} tall over the bars at positions ${best.left} and ${best.right} is shaded and labelled “${labels.area}”, with a note “${labels.largest}”. ` +
  `The bars at positions ${walls[0]} and ${walls[1]}, of heights ${heights[walls[0]]} and ${heights[walls[1]]}, are highlighted as the first lower bars on each side, ` +
  `with notes “${labels.leftStop}” and “${labels.rightStop}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 310" role="img" :aria-label="description">
    <g v-for="(height, position) in heights" :key="position">
      <rect :class="barClass(position)" :x="x(position)" :y="top(height)" :width="barWidth" :height="height * unit" />
    </g>
    <rect class="fig-found" :x="x(best.left)" :y="top(best.height)" :width="width * barWidth" :height="best.height * unit" />
    <text class="fig-title" :x="x(best.left) + (width * barWidth) / 2" :y="base - 70" font-size="19" text-anchor="middle">{{ labels.area }}</text>
    <g v-for="(height, position) in heights" :key="`label-${position}`">
      <text class="fig-title" :x="x(position) + barWidth / 2" :y="top(height) - 8" font-size="15" text-anchor="middle">{{ height }}</text>
      <text class="fig-soft" :x="x(position) + barWidth / 2" :y="base + 22" font-size="13" text-anchor="middle">{{ position }}</text>
    </g>
    <line class="fig-line" x1="50" :y1="base" x2="440" :y2="base" />

    <text class="fig-note" :x="x(walls[0]) + barWidth / 2" :y="base + 48" font-size="14" text-anchor="middle">{{ labels.leftStop }}</text>
    <text class="fig-note" :x="x(walls[1]) + barWidth / 2" :y="base + 48" font-size="14" text-anchor="middle">{{ labels.rightStop }}</text>
    <text class="fig-note" x="420" y="40" font-size="14" text-anchor="middle">{{ labels.largest }}</text>
    <path class="fig-pen" d="M400 50 C 380 70, 350 90, 306 112" />
    <path class="fig-pen" d="M306 112 l11 0 m-11 0 l6 -9" />
  </svg>
</template>
