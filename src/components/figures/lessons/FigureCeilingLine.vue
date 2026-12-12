<script setup>
// A step count and a ceiling over it: 3n + 5 under 4 × n from n = 5 on.
const count = { label: '3n + 5', value: (n) => 3 * n + 5 }
const ceiling = { label: '4 × n', value: (n) => 4 * n }
const start = 5
const last = 12
const axis = { x: 'input size', y: 'steps' }
const notes = { start: 'starting point', after: 'under the ceiling from here on', before: 'above it here' }

// The plot area, and the two straight lines worked out from the functions themselves.
const plot = { left: 64, right: 404, top: 22, bottom: 168 }
const top = ceiling.value(last)
const x = (n) => plot.left + (n / last) * (plot.right - plot.left)
const y = (value) => plot.bottom - (value / top) * (plot.bottom - plot.top)
const line = (fn) => `M${x(0)} ${y(fn(0))} L${x(last)} ${y(fn(last))}`

const description =
  `A chart with ${axis.x} along the bottom and ${axis.y} up the side. One line is the step count ${count.label}. ` +
  `The other is the ceiling ${ceiling.label}. To the left of the ${notes.start}, n = ${start}, the step count is the higher line: it is ${notes.before}. ` +
  `At n = ${start} the two lines meet at ${count.value(start)} steps. To the right the step count stays ${notes.after}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 210" role="img" :aria-label="description">
    <!-- The region where the claim has to hold -->
    <rect class="fig-found" :x="x(start)" :y="plot.top" :width="plot.right - x(start)" :height="plot.bottom - plot.top" opacity="0.45" style="stroke: none" />

    <!-- Axes -->
    <path class="fig-line" :d="`M${plot.left} ${plot.top - 6} V${plot.bottom} H${plot.right + 8}`" />
    <text class="fig-soft" :x="plot.left - 10" :y="plot.top + 4" font-size="12" text-anchor="end">{{ axis.y }}</text>
    <text class="fig-soft" :x="plot.right" :y="plot.bottom + 34" font-size="12" text-anchor="end">{{ axis.x }}</text>

    <!-- The ceiling and the step count -->
    <path class="fig-line" :d="line(ceiling.value)" />
    <path class="fig-pen" :d="line(count.value)" />
    <text :x="x(last) + 10" :y="y(ceiling.value(last)) + 5" font-size="14">{{ ceiling.label }}</text>
    <text class="fig-note" :x="x(last) + 10" :y="y(count.value(last)) + 8" font-size="16">{{ count.label }}</text>

    <!-- The starting point -->
    <path class="fig-line-thin" :d="`M${x(start)} ${plot.top} V${plot.bottom + 8}`" />
    <text :x="x(start)" :y="plot.bottom + 22" font-size="12" text-anchor="middle">{{ notes.start }}</text>
    <circle class="fig-ink" :cx="x(start)" :cy="y(count.value(start))" r="5" />

    <text class="fig-body" :x="x(start) + 12" :y="plot.bottom - 14" font-size="13">{{ notes.after }}</text>
    <text class="fig-body" :x="x(0) + 12" :y="y(count.value(start)) - 30" font-size="13">{{ notes.before }}</text>
  </svg>
</template>
