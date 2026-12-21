<script setup>
// Two ways from A to D: one direct link of weight 10, and three links through
// B and C weighing 2, 3 and 1. The way with fewer links costs more.
const nodes = [
  { id: 'A', x: 70, y: 120 },
  { id: 'B', x: 200, y: 220 },
  { id: 'C', x: 360, y: 220 },
  { id: 'D', x: 490, y: 120 },
]
const at = Object.fromEntries(nodes.map((node) => [node.id, node]))
const links = [
  { from: 'A', to: 'D', weight: 10, cheap: false },
  { from: 'A', to: 'B', weight: 2, cheap: true },
  { from: 'B', to: 'C', weight: 3, cheap: true },
  { from: 'C', to: 'D', weight: 1, cheap: true },
]
const middle = (link) => ({ x: (at[link.from].x + at[link.to].x) / 2, y: (at[link.from].y + at[link.to].y) / 2 })

const description =
  'Four nodes, A, B, C and D, and two ways from A to D. ' +
  'Across the top, a single thin link joins A straight to D, with weight 10. A note above it says “fewest links: 1 link, total 10”. ' +
  'Below, the second way runs from A to B with weight 2, from B to C with weight 3, and from C to D with weight 1, drawn thick. ' +
  'A note under it says “cheapest: 3 links, total 2 + 3 + 1 = 6”. The way with more links costs less.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 300" role="img" :aria-label="description">
    <line
      v-for="link in links"
      :key="`${link.from}${link.to}`"
      :class="link.cheap ? 'fig-line' : 'fig-line-thin'"
      :x1="at[link.from].x"
      :y1="at[link.from].y"
      :x2="at[link.to].x"
      :y2="at[link.to].y"
    />
    <g v-for="link in links" :key="`weight-${link.from}${link.to}`">
      <rect class="fig-sheet" :x="middle(link).x - 19" :y="middle(link).y - 15" width="38" height="30" />
      <text :x="middle(link).x" :y="middle(link).y + 6" font-size="16" text-anchor="middle">{{ link.weight }}</text>
    </g>
    <g v-for="node in nodes" :key="node.id">
      <circle class="fig-sheet" :cx="node.x" :cy="node.y" r="24" />
      <text class="fig-title" :x="node.x" :y="node.y + 6" font-size="18" text-anchor="middle">{{ node.id }}</text>
    </g>

    <text class="fig-note" x="280" y="70" font-size="16" text-anchor="middle">fewest links: 1 link, total 10</text>
    <text class="fig-note" x="280" y="282" font-size="16" text-anchor="middle">cheapest: 3 links, total 2 + 3 + 1 = 6</text>
  </svg>
</template>
