<script setup>
// Interval merging on its lesson's example: four intervals sorted by start,
// each on its own lane above a number line, and the merged intervals on a
// lane below it. [1, 3] and [2, 6] overlap and become [1, 6].
const intervals = [
  [1, 3],
  [2, 6],
  [8, 10],
  [15, 18],
]
const merged = []
for (const [start, end] of intervals) {
  const last = merged[merged.length - 1]
  if (last && start <= last[1]) last[1] = Math.max(last[1], end)
  else merged.push([start, end])
}
const joined = intervals.slice(0, 2)

const x = (value) => 40 + value * 25
const laneY = (index) => 34 + index * 30
const lineY = 172
const resultY = 222
const ticks = Array.from({ length: 10 }, (unused, index) => index * 2)
const name = ([start, end]) => `${start}-${end}`
const labels = { sorted: 'sorted by start', merged: 'merged' }

const description =
  `Four intervals drawn as bars on separate lanes, labelled “${labels.sorted}”: ${intervals.map(name).join(', ')}. ` +
  `The bars ${joined.map(name).join(' and ')} are highlighted because they overlap. ` +
  `Under them, a number line marked ${ticks.join(', ')}. ` +
  `Below the line, a lane labelled “${labels.merged}” holds ${merged.length} bars: ${merged.map(name).join(', ')}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 260" role="img" :aria-label="description">
    <text class="fig-soft" :x="x(0)" y="20" font-size="14">{{ labels.sorted }}</text>
    <g v-for="(interval, index) in intervals" :key="name(interval)">
      <rect :class="index < joined.length ? 'fig-active' : 'fig-sheet'" :x="x(interval[0])" :y="laneY(index)" :width="x(interval[1]) - x(interval[0])" height="20" />
      <text class="fig-body" :x="x(interval[0]) - 6" :y="laneY(index) + 15" font-size="13" text-anchor="end">{{ name(interval) }}</text>
    </g>

    <line class="fig-line-thin" :x1="x(0)" :y1="lineY" :x2="x(18)" :y2="lineY" />
    <g v-for="tick in ticks" :key="tick">
      <line class="fig-line-thin" :x1="x(tick)" :y1="lineY - 5" :x2="x(tick)" :y2="lineY + 5" />
      <text class="fig-soft" :x="x(tick)" :y="lineY + 20" font-size="12" text-anchor="middle">{{ tick }}</text>
    </g>

    <text class="fig-soft" :x="x(0)" :y="resultY - 10" font-size="14">{{ labels.merged }}</text>
    <g v-for="interval in merged" :key="`m${name(interval)}`">
      <rect class="fig-done" :x="x(interval[0])" :y="resultY" :width="x(interval[1]) - x(interval[0])" height="22" />
      <text class="fig-body" :x="x(interval[0]) - 6" :y="resultY + 16" font-size="13" text-anchor="end">{{ name(interval) }}</text>
    </g>
  </svg>
</template>
