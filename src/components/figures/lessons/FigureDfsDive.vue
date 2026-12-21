<script setup>
// A depth-first search of the example graph from A, finished. Each node is
// numbered in the order it was visited; the thick links are the ones the search
// went deeper along, and the link from A to C was never used. At C the search
// was stuck and backed up to D.
const radius = 19
const nodes = [
  { id: 'A', x: 60, y: 120, visit: 1, dx: -36, dy: -16 },
  { id: 'B', x: 170, y: 55, visit: 2, dx: 24, dy: -18 },
  { id: 'C', x: 170, y: 185, visit: 4, dx: -40, dy: 24 },
  { id: 'D', x: 280, y: 120, visit: 3, dx: 24, dy: -18 },
  { id: 'E', x: 390, y: 120, visit: 5, dx: 24, dy: -18 },
  { id: 'F', x: 500, y: 120, visit: 6, dx: 24, dy: -18 },
]
const byId = Object.fromEntries(nodes.map((node) => [node.id, node]))
const deeper = [
  ['A', 'B'],
  ['B', 'D'],
  ['D', 'C'],
  ['D', 'E'],
  ['E', 'F'],
]
const unused = ['A', 'C']
const order = [...nodes].sort((a, b) => a.visit - b.visit).map((node) => node.id)
const ribbonLeft = 160
const cell = 40

const description =
  'The example graph again: A on the left, B above and C below, then D, E and F in a row to the right. The links are A to B, A to C, B to D, C to D, D to E and E to F. ' +
  'A depth-first search from A has finished. A small number beside each node gives the order it was visited in: A 1, B 2, D 3, C 4, E 5, F 6. ' +
  'Thick lines show the links the search went deeper along: A to B, B to D, D to C, D to E and E to F. The link from A to C is drawn thin and dashed: it was never used, because A was visited already when the search reached C. ' +
  'A curved arrow from C back to D is labelled “dead end, back up”: C had no unvisited neighbours, so the search returned to D and went on to E. ' +
  'Along the bottom, the visit order: A B D C E F.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 300" role="img" :aria-label="description">
    <line class="fig-line-thin" :x1="byId[unused[0]].x" :y1="byId[unused[0]].y" :x2="byId[unused[1]].x" :y2="byId[unused[1]].y" stroke-dasharray="7 6" />
    <line
      v-for="[a, b] in deeper"
      :key="`${a}${b}`"
      class="fig-line"
      :x1="byId[a].x"
      :y1="byId[a].y"
      :x2="byId[b].x"
      :y2="byId[b].y"
    />
    <g v-for="node in nodes" :key="node.id">
      <circle class="fig-done" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 6" font-size="17" text-anchor="middle">{{ node.id }}</text>
      <text class="fig-note" :x="node.x + node.dx" :y="node.y + node.dy" font-size="16">{{ node.visit }}</text>
    </g>

    <path class="fig-pen" d="M186 202 Q250 222 278 142" />
    <path class="fig-pen" d="M268 150 l10 -9 l4 13" />
    <text class="fig-note" x="216" y="232" font-size="15">dead end, back up</text>

    <text class="fig-title" x="20" y="279" font-size="15">visit order</text>
    <g v-for="(id, index) in order" :key="`order-${id}`">
      <rect class="fig-sheet" :x="ribbonLeft + index * cell" y="255" :width="cell" height="34" />
      <text class="fig-title" :x="ribbonLeft + index * cell + cell / 2" y="278" font-size="16" text-anchor="middle">{{ id }}</text>
    </g>
  </svg>
</template>
