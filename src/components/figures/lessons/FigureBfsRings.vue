<script setup>
// A breadth-first search of the example graph from A, drawn as ripples: every
// node sits on the ring of its number of links from A. Part way through: A and
// B have been visited, C and D wait in the queue (C at the front), and E and F
// have not been found yet.
const centre = { x: 60, y: 115 }
const radius = 19
const ring = 100
const nodes = [
  { id: 'A', x: 60, y: 115, state: 'visited' },
  { id: 'B', x: 147, y: 65, state: 'visited' },
  { id: 'C', x: 147, y: 165, state: 'waiting' },
  { id: 'D', x: 260, y: 115, state: 'waiting' },
  { id: 'E', x: 360, y: 115, state: 'later' },
  { id: 'F', x: 460, y: 115, state: 'later' },
]
const kind = { visited: 'fig-done', waiting: 'fig-sunk', later: 'fig-sheet' }
const byId = Object.fromEntries(nodes.map((node) => [node.id, node]))
const links = [
  ['A', 'B'],
  ['A', 'C'],
  ['B', 'D'],
  ['C', 'D'],
  ['D', 'E'],
  ['E', 'F'],
]

// The ripples: arcs around A, one for each number of links, each about 190 high.
const ripples = [1, 2, 3, 4].map((count) => {
  const r = ring * count
  const angle = Math.asin(Math.min(1, 95 / r))
  const x = centre.x + r * Math.cos(angle)
  return { count, d: `M${x} ${centre.y - r * Math.sin(angle)} A${r} ${r} 0 0 1 ${x} ${centre.y + r * Math.sin(angle)}`, labelX: count === 1 ? 150 : centre.x + r }
})

const queue = ['C', 'D']
const queueLeft = 100
const cell = 44

const description =
  'The example graph drawn with A, the start, on the left, and the other nodes placed by how many links they are from A, on curved lines like ripples spreading around A. ' +
  'B and C are on the first ripple, marked 1 link. D is on the second, marked 2 links. E is on the third, 3 links, and F on the fourth, 4 links. ' +
  'The links are A to B, A to C, B to D, C to D, D to E and E to F. ' +
  'A breadth-first search is part way through: A and B are shaded as visited, and a note says “visited: A B”. ' +
  'C and D wait in the queue, drawn underneath as two boxes, C at the front, marked “front”. E and F have not been found yet.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 320" role="img" :aria-label="description">
    <path v-for="ripple in ripples" :key="`ripple-${ripple.count}`" class="fig-line-thin" :d="ripple.d" stroke-dasharray="6 6" />
    <line
      v-for="[a, b] in links"
      :key="`${a}${b}`"
      class="fig-line"
      :x1="byId[a].x"
      :y1="byId[a].y"
      :x2="byId[b].x"
      :y2="byId[b].y"
    />
    <g v-for="node in nodes" :key="node.id">
      <circle :class="kind[node.state]" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 6" font-size="17" text-anchor="middle">{{ node.id }}</text>
    </g>

    <text class="fig-soft" :x="centre.x" y="236" font-size="14" text-anchor="middle">start</text>
    <text v-for="ripple in ripples" :key="`label-${ripple.count}`" class="fig-soft" :x="ripple.labelX" y="236" font-size="14" text-anchor="middle">
      {{ ripple.count }} {{ ripple.count === 1 ? 'link' : 'links' }}
    </text>

    <text class="fig-title" x="20" y="283" font-size="16">queue</text>
    <g v-for="(id, index) in queue" :key="`queue-${id}`">
      <rect class="fig-sunk" :x="queueLeft + index * cell" y="259" :width="cell" height="36" />
      <text class="fig-title" :x="queueLeft + index * cell + cell / 2" y="283" font-size="16" text-anchor="middle">{{ id }}</text>
    </g>
    <text class="fig-note" :x="queueLeft + cell / 2" y="313" font-size="14" text-anchor="middle">front</text>

    <text class="fig-note" x="300" y="283" font-size="16">visited: A B</text>
  </svg>
</template>
