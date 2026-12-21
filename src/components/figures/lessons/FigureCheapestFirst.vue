<script setup>
// Kruskal's algorithm on the village: on the left the links sorted cheapest
// first, the first four kept and the last three skipped; on the right the
// village with the kept links drawn thick and the skipped ones dashed.
const sorted = [
  ['B', 'D', 1, true],
  ['A', 'C', 2, true],
  ['B', 'C', 3, true],
  ['D', 'E', 4, true],
  ['A', 'B', 7, false],
  ['C', 'D', 8, false],
  ['C', 'E', 9, false],
]
const rows = sorted.map(([a, b, weight, kept], index) => ({ key: `${a}${b}`, text: `${a}-${b} ${weight}`, kept, y: 42 + index * 38 }))

const radius = 20
const nodes = {
  A: { x: 272, y: 84 },
  B: { x: 420, y: 56 },
  C: { x: 300, y: 222 },
  D: { x: 482, y: 150 },
  E: { x: 448, y: 268 },
}
const links = sorted.map(([a, b, weight, kept]) => {
  const [p, q] = [nodes[a], nodes[b]]
  const [dx, dy] = [q.x - p.x, q.y - p.y]
  const length = Math.hypot(dx, dy)
  const [nx, ny] = [-dy / length, dx / length]
  return { key: `${a}${b}`, weight, kept, x1: p.x, y1: p.y, x2: q.x, y2: q.y, lx: (p.x + q.x) / 2 + nx * 14, ly: (p.y + q.y) / 2 + ny * 14 + 5 }
})

const description =
  'Kruskal’s algorithm on the village. On the left, under the heading “cheapest first”, the seven links in order: B-D 1, A-C 2, B-C 3 and D-E 4, each shaded and marked “keep”, then A-B 7, C-D 8 and C-E 9, each marked “skip”. ' +
  'On the right, the village of five houses, A to E, with the four kept links drawn thick and the three skipped links dashed. ' +
  'A note under the village says “total 10”: 1 + 2 + 3 + 4.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 320" role="img" :aria-label="description">
    <text class="fig-note" x="20" y="26" font-size="15">cheapest first</text>
    <g v-for="row in rows" :key="row.key">
      <rect :class="row.kept ? 'fig-done' : 'fig-sunk'" x="20" :y="row.y" width="104" height="30" />
      <text class="fig-title" x="72" :y="row.y + 21" font-size="16" text-anchor="middle">{{ row.text }}</text>
      <text class="fig-body" x="136" :y="row.y + 21" font-size="15">{{ row.kept ? 'keep' : 'skip' }}</text>
    </g>

    <g v-for="link in links" :key="link.key">
      <line :class="link.kept ? 'fig-line' : 'fig-line-thin'" :x1="link.x1" :y1="link.y1" :x2="link.x2" :y2="link.y2" :stroke-dasharray="link.kept ? null : '7 6'" />
      <text class="fig-body" :x="link.lx" :y="link.ly" font-size="14" text-anchor="middle">{{ link.weight }}</text>
    </g>
    <g v-for="(node, name) in nodes" :key="name">
      <circle class="fig-sheet" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 7" font-size="18" text-anchor="middle">{{ name }}</text>
    </g>
    <text class="fig-note" x="330" y="310" font-size="15" text-anchor="middle">total 10</text>
  </svg>
</template>
