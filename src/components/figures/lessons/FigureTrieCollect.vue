<script setup>
// Listing the words that start with "ca" in the prefix tree for car, card,
// care, cat and dog: walk down c and a, then visit everything below a, children
// in letter order, collecting each marked node. The dog branch is never visited.
const nodes = [
  { id: 'root', letter: '', x: 200, y: 30, parent: null, kind: 'fig-sheet' },
  { id: 'c', letter: 'c', x: 130, y: 85, parent: 'root', kind: 'fig-active' },
  { id: 'a', letter: 'a', x: 130, y: 140, parent: 'c', kind: 'fig-active' },
  { id: 'r', letter: 'r', x: 90, y: 195, parent: 'a', kind: 'fig-found', order: 1 },
  { id: 't', letter: 't', x: 180, y: 195, parent: 'a', kind: 'fig-found', order: 4 },
  { id: 'rd', letter: 'd', x: 55, y: 250, parent: 'r', kind: 'fig-found', order: 2 },
  { id: 're', letter: 'e', x: 125, y: 250, parent: 'r', kind: 'fig-found', order: 3 },
  { id: 'd', letter: 'd', x: 290, y: 85, parent: 'root', kind: 'fig-sunk' },
  { id: 'o', letter: 'o', x: 290, y: 140, parent: 'd', kind: 'fig-sunk' },
  { id: 'g', letter: 'g', x: 290, y: 195, parent: 'o', kind: 'fig-sunk' },
]
const byId = Object.fromEntries(nodes.map((node) => [node.id, node]))
const radius = 18
const found = ['car', 'card', 'care', 'cat']

const description =
  'The prefix tree for car, card, care, cat and dog, listing the words that start with ca. ' +
  'A note says “walk to ca”: the path from the root node down through c and a is shaded as walked. ' +
  'Below a, every node is visited, children in letter order: r, which ends car, numbered 1; then d under r, which ends card, numbered 2; then e under r, which ends care, numbered 3; then t, which ends cat, numbered 4. ' +
  'These four nodes are shaded as ends of words. The branch d, o, g for dog is greyed out and marked “never visited”. ' +
  'On the right, the list for prefix ca reads: 1 car, 2 card, 3 care, 4 cat.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <line
      v-for="node in nodes.filter((candidate) => candidate.parent)"
      :key="`link-${node.id}`"
      class="fig-line-thin"
      :x1="byId[node.parent].x"
      :y1="byId[node.parent].y + radius"
      :x2="node.x"
      :y2="node.y - radius"
    />
    <g v-for="node in nodes" :key="node.id">
      <circle :class="node.kind" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 6" font-size="17" text-anchor="middle">{{ node.letter }}</text>
      <text v-if="node.order" class="fig-note" :x="node.x + radius + 4" :y="node.y - 10" font-size="14">{{ node.order }}</text>
    </g>

    <text class="fig-note" x="100" y="117" font-size="14" text-anchor="end">walk to ca</text>
    <text class="fig-note" x="290" y="238" font-size="14" text-anchor="middle">never visited</text>

    <text class="fig-title" x="370" y="62" font-size="17">prefix ca</text>
    <text v-for="(word, index) in found" :key="word" class="fig-body" x="370" :y="96 + index * 30" font-size="16">{{ index + 1 }} {{ word }}</text>
  </svg>
</template>
