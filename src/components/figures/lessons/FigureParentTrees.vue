<script setup>
// Union-find after union 0 1, union 2 3, union 1 3 and union 4 5: the groups
// as trees, each item with an arrow to its parent and each top pointing at
// itself, the climb of find 3 shaded, and the parent array underneath.
const radius = 22
const nodes = [
  { id: 0, x: 80, y: 62, parent: 0, kind: 'fig-found' },
  { id: 1, x: 40, y: 145, parent: 0, kind: 'fig-sheet' },
  { id: 2, x: 120, y: 145, parent: 0, kind: 'fig-active' },
  { id: 3, x: 120, y: 225, parent: 2, kind: 'fig-active' },
  { id: 4, x: 230, y: 62, parent: 4, kind: 'fig-sheet' },
  { id: 5, x: 230, y: 145, parent: 4, kind: 'fig-sheet' },
  { id: 6, x: 330, y: 62, parent: 6, kind: 'fig-sheet' },
  { id: 7, x: 410, y: 62, parent: 7, kind: 'fig-sheet' },
]
const byId = Object.fromEntries(nodes.map((node) => [node.id, node]))

// An arrow from a child up to its parent, from edge to edge, with its head at the parent.
const arrows = nodes
  .filter((node) => node.parent !== node.id)
  .map((node) => {
    const to = byId[node.parent]
    const dx = to.x - node.x
    const dy = to.y - node.y
    const length = Math.hypot(dx, dy)
    const [ux, uy] = [dx / length, dy / length]
    const [x1, y1] = [node.x + ux * radius, node.y + uy * radius]
    const [x2, y2] = [to.x - ux * (radius + 2), to.y - uy * (radius + 2)]
    const head = (side) => `${x2 - ux * 10 + side * uy * 6} ${y2 - uy * 10 - side * ux * 6}`
    return { id: node.id, line: `M${x1} ${y1} L${x2} ${y2}`, head: `M${head(1)} L${x2} ${y2} L${head(-1)}` }
  })

// A small loop above each top: it points at itself.
const loops = nodes
  .filter((node) => node.parent === node.id)
  .map(({ id, x, y }) => ({
    id,
    loop: `M${x - 9} ${y - 20} C${x - 24} ${y - 50} ${x + 24} ${y - 50} ${x + 9} ${y - 20}`,
    head: `M${x + 4} ${y - 30} L${x + 9} ${y - 20} L${x + 17} ${y - 27}`,
  }))

const parentArray = [0, 0, 0, 2, 4, 4, 6, 7]
const cellX = (index) => 80 + index * 52

const description =
  'The groups after union 0 1, union 2 3, union 1 3 and union 4 5, drawn as trees, with an arrow from each item up to its parent. ' +
  'In the first tree, 1 and 2 point at the top, 0, and 3 points at 2. In the second tree, 5 points at the top, 4. ' +
  'The items 6 and 7 are alone, each the top of a tree of one. Every top has a small loop arrow back to itself, and a note says “a top points at itself”. ' +
  'The climb of find 3 is shaded: 3 and 2 on the way, and 0, the top, shaded differently, with the note “find 3 climbs 3 → 2 → 0”. ' +
  'Underneath is the array called parent, with positions 0 to 7 holding 0, 0, 0, 2, 4, 4, 6 and 7: each position holds the parent of that item.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 310" role="img" :aria-label="description">
    <g v-for="arrow in arrows" :key="`arrow-${arrow.id}`">
      <path class="fig-line-thin" :d="arrow.line" />
      <path class="fig-line-thin" :d="arrow.head" />
    </g>
    <g v-for="top in loops" :key="`loop-${top.id}`">
      <path class="fig-line-thin" :d="top.loop" />
      <path class="fig-line-thin" :d="top.head" />
    </g>
    <g v-for="node in nodes" :key="node.id">
      <circle :class="node.kind" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 7" font-size="19" text-anchor="middle">{{ node.id }}</text>
    </g>

    <text class="fig-note" x="370" y="118" font-size="15" text-anchor="middle">a top points at itself</text>
    <text class="fig-note" x="154" y="231" font-size="15">find 3 climbs 3 → 2 → 0</text>

    <text class="fig-body" x="10" y="289" font-size="14">parent</text>
    <g v-for="(value, index) in parentArray" :key="`cell-${index}`">
      <text class="fig-soft" :x="cellX(index) + 23" y="261" font-size="12" text-anchor="middle">{{ index }}</text>
      <rect class="fig-sheet" :x="cellX(index)" y="266" width="46" height="34" />
      <text class="fig-title" :x="cellX(index) + 23" y="290" font-size="16" text-anchor="middle">{{ value }}</text>
    </g>
  </svg>
</template>
