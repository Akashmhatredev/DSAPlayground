<script setup>
// Counting sort on [3, 1, 4, 1, 5, 2]: the items, a counter per value, and the rebuilt array.
const items = [3, 1, 4, 1, 5, 2]
const largest = 5
const counts = Array.from({ length: largest + 1 }, (unused, value) => items.filter((item) => item === value).length)
const sorted = [...items].sort((a, b) => a - b)
const x = (position) => 92 + position * 66
const labels = { items: 'items', counts: 'counts', sorted: 'result', value: 'value' }

const description =
  `Counting sort on ${items.join(', ')}, with values from 0 to ${largest}. Top row, “${labels.items}”: ${items.join(', ')}. ` +
  `Middle row, “${labels.counts}”: one counter for each ${labels.value} 0 to ${largest}, holding ${counts.map((count, value) => `${count} for ${value}`).join(', ')}. ` +
  `Bottom row, “${labels.sorted}”: ${sorted.join(', ')}, read off the counters in order.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 290" role="img" :aria-label="description">
    <text class="fig-body" x="12" y="50" font-size="14">{{ labels.items }}</text>
    <g v-for="(value, position) in items" :key="`i${position}`">
      <rect class="fig-sheet" :x="x(position)" y="24" width="52" height="42" />
      <text class="fig-title" :x="x(position) + 26" y="52" font-size="19" text-anchor="middle">{{ value }}</text>
    </g>

    <text class="fig-body" x="12" y="148" font-size="14">{{ labels.counts }}</text>
    <g v-for="(count, value) in counts" :key="`c${value}`">
      <rect :class="count > 0 ? 'fig-found' : 'fig-sunk'" :x="x(value)" y="122" width="52" height="42" />
      <text class="fig-title" :x="x(value) + 26" y="150" font-size="19" text-anchor="middle">{{ count }}</text>
      <text class="fig-soft" :x="x(value) + 26" y="182" font-size="12" text-anchor="middle">{{ labels.value }} {{ value }}</text>
    </g>
    <path class="fig-pen" d="M300 74 v40" />
    <path class="fig-pen" d="M294 106 l6 10 l6 -10" />

    <text class="fig-body" x="12" y="256" font-size="14">{{ labels.sorted }}</text>
    <g v-for="(value, position) in sorted" :key="`s${position}`">
      <rect class="fig-done" :x="x(position)" y="230" width="52" height="42" />
      <text class="fig-title" :x="x(position) + 26" y="258" font-size="19" text-anchor="middle">{{ value }}</text>
    </g>
    <path class="fig-pen" d="M300 192 v30" />
    <path class="fig-pen" d="M294 214 l6 10 l6 -10" />
  </svg>
</template>
