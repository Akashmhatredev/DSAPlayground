<script setup>
// The cut property on the village: A and C on one side of a dashed line, B, D
// and E on the other. Four links cross the split; the cheapest, B-C 3, is
// drawn thick, because it belongs to the minimum spanning tree.
const radius = 22
const nodes = {
  A: { x: 70, y: 80, side: true },
  B: { x: 260, y: 60 },
  C: { x: 140, y: 236, side: true },
  D: { x: 380, y: 150 },
  E: { x: 330, y: 284 },
}
const links = [
  ['A', 'B', 7],
  ['A', 'C', 2],
  ['B', 'C', 3],
  ['B', 'D', 1],
  ['C', 'D', 8],
  ['D', 'E', 4],
  ['C', 'E', 9],
]
// Where each weight is written: beside the middle of its link, pushed off the line.
const labelled = links.map(([a, b, weight]) => {
  const [p, q] = [nodes[a], nodes[b]]
  const [dx, dy] = [q.x - p.x, q.y - p.y]
  const length = Math.hypot(dx, dy)
  const [nx, ny] = [-dy / length, dx / length]
  return {
    key: `${a}${b}`,
    weight,
    cheapest: a === 'B' && b === 'C',
    x1: p.x,
    y1: p.y,
    x2: q.x,
    y2: q.y,
    lx: (p.x + q.x) / 2 + nx * 16,
    ly: (p.y + q.y) / 2 + ny * 16 + 6,
  }
})

const description =
  'The village graph with five houses, A to E, and seven links with their weights: A-B 7, A-C 2, B-C 3, B-D 1, C-D 8, D-E 4 and C-E 9. ' +
  'A dashed loop goes round A and C, which are shaded and labelled “one side”; B, D and E are labelled “the other side”. ' +
  'Four links cross the dashed loop: A-B 7, B-C 3, C-D 8 and C-E 9. ' +
  'B-C 3, the cheapest of the four, is drawn thick, with the note “cheapest across: B-C 3”. ' +
  'A-C 2 stays inside one side, and B-D 1 and D-E 4 stay inside the other.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 320" role="img" :aria-label="description">
    <ellipse class="fig-line-thin" cx="104" cy="158" rx="66" ry="124" transform="rotate(-21 104 158)" stroke-dasharray="8 6" />

    <g v-for="link in labelled" :key="link.key">
      <line :class="link.cheapest ? 'fig-line' : 'fig-line-thin'" :x1="link.x1" :y1="link.y1" :x2="link.x2" :y2="link.y2" />
      <text class="fig-body" :x="link.lx" :y="link.ly" font-size="15" text-anchor="middle">{{ link.weight }}</text>
    </g>
    <g v-for="(node, name) in nodes" :key="name">
      <circle :class="node.side ? 'fig-active' : 'fig-sheet'" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 7" font-size="19" text-anchor="middle">{{ name }}</text>
    </g>

    <text class="fig-note" x="14" y="310" font-size="15">one side</text>
    <text class="fig-note" x="506" y="40" font-size="15" text-anchor="end">the other side</text>
    <text class="fig-note" x="96" y="22" font-size="15">cheapest across: B-C 3</text>
    <path class="fig-pen" d="M226 30 Q236 90 210 134" />
    <path class="fig-pen" d="M207 122 L210 134 L219 126" />
  </svg>
</template>
