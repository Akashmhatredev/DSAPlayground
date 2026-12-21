<script setup>
// Prim's algorithm on the village from A, after one step: A and C are in the
// tree, the links leaving it are dashed, and the heap of waiting links has the
// cheapest, C-B 3, on top.
const radius = 22
const nodes = {
  A: { x: 70, y: 80, inTree: true },
  B: { x: 250, y: 60 },
  C: { x: 130, y: 230, inTree: true },
  D: { x: 330, y: 150 },
  E: { x: 290, y: 280 },
}
// kind: 'tree' (in the tree), 'out' (leaves the tree, waiting in the heap), 'idle' (not reachable yet).
const links = [
  ['A', 'B', 7, 'out'],
  ['A', 'C', 2, 'tree'],
  ['B', 'C', 3, 'out'],
  ['B', 'D', 1, 'idle'],
  ['C', 'D', 8, 'out'],
  ['D', 'E', 4, 'idle'],
  ['C', 'E', 9, 'out'],
].map(([a, b, weight, kind]) => {
  const [p, q] = [nodes[a], nodes[b]]
  const [dx, dy] = [q.x - p.x, q.y - p.y]
  const length = Math.hypot(dx, dy)
  const [nx, ny] = [-dy / length, dx / length]
  return { key: `${a}${b}`, weight, kind, x1: p.x, y1: p.y, x2: q.x, y2: q.y, lx: (p.x + q.x) / 2 + nx * 15, ly: (p.y + q.y) / 2 + ny * 15 + 5 }
})
const heap = [
  { text: '3 C-B', top: true },
  { text: '7 A-B' },
  { text: '8 C-D' },
  { text: '9 C-E' },
].map((entry, index) => ({ ...entry, y: 58 + index * 44 }))

const description =
  'Prim’s algorithm on the village from A, after one step. A and C are shaded and joined by the thick link A-C 2, with the note “in the tree”. ' +
  'The links that leave the tree are dashed: A-B 7, C-B 3, C-D 8 and C-E 9. B-D 1 and D-E 4 are thin, because neither of their ends is in the tree yet. ' +
  'On the right, the heap holds the waiting links with their weights: 3 C-B on top, shaded, then 7 A-B, 8 C-D and 9 C-E, with the note “cheapest on top”.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 320" role="img" :aria-label="description">
    <g v-for="link in links" :key="link.key">
      <line :class="link.kind === 'tree' ? 'fig-line' : 'fig-line-thin'" :x1="link.x1" :y1="link.y1" :x2="link.x2" :y2="link.y2" :stroke-dasharray="link.kind === 'out' ? '7 6' : null" />
      <text class="fig-body" :x="link.lx" :y="link.ly" font-size="14" text-anchor="middle">{{ link.weight }}</text>
    </g>
    <g v-for="(node, name) in nodes" :key="name">
      <circle :class="node.inTree ? 'fig-done' : 'fig-sheet'" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 7" font-size="19" text-anchor="middle">{{ name }}</text>
    </g>
    <text class="fig-note" x="14" y="304" font-size="15">in the tree</text>

    <text class="fig-body" x="440" y="42" font-size="15" text-anchor="middle">heap</text>
    <g v-for="entry in heap" :key="entry.text">
      <rect :class="entry.top ? 'fig-active' : 'fig-sheet'" x="390" :y="entry.y" width="100" height="34" />
      <text class="fig-title" x="440" :y="entry.y + 23" font-size="16" text-anchor="middle">{{ entry.text }}</text>
    </g>
    <text class="fig-note" x="440" y="262" font-size="15" text-anchor="middle">cheapest on top</text>
  </svg>
</template>
