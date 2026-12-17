<script setup>
// The min-heap built from 7, 3, 9, 1 and 5: 1 on top, 3 and 9 under it, 7 and
// 5 under 3. Every parent is no bigger than its children, but the heap is not
// sorted: 9 sits higher than 7 and 5.
const nodes = [
  { id: 'a', value: 1, x: 260, y: 56, parent: null, kind: 'fig-found' },
  { id: 'b', value: 3, x: 160, y: 140, parent: 'a', kind: 'fig-sheet' },
  { id: 'c', value: 9, x: 360, y: 140, parent: 'a', kind: 'fig-sheet' },
  { id: 'd', value: 7, x: 100, y: 224, parent: 'b', kind: 'fig-sheet' },
  { id: 'e', value: 5, x: 220, y: 224, parent: 'b', kind: 'fig-sheet' },
]
const byId = Object.fromEntries(nodes.map((node) => [node.id, node]))
const radius = 24

const description =
  'A min-heap drawn as a tree. At the top, shaded, is 1. Under it are 3 on the left and 9 on the right. Under 3 are 7 and 5; 9 has no children. ' +
  'A note at the top says “most urgent on top”, with an arrow pointing at 1. ' +
  'A note on the right points at 9 and says “higher than 7 and 5, so not sorted”. ' +
  'A line along the bottom reads: every parent is no bigger than its children.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <line
      v-for="node in nodes.filter((candidate) => candidate.parent)"
      :key="`link-${node.id}`"
      class="fig-line-thin"
      :x1="byId[node.parent].x"
      :y1="byId[node.parent].y"
      :x2="node.x"
      :y2="node.y"
    />
    <g v-for="node in nodes" :key="node.id">
      <circle :class="node.kind" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 7" font-size="20" text-anchor="middle">{{ node.value }}</text>
    </g>

    <text class="fig-note" x="330" y="30" font-size="15">most urgent on top</text>
    <path class="fig-pen" d="M326 26 q-20 4 -36 22" />
    <path class="fig-pen" d="M288 38 l1 11 l10 -4" />

    <text class="fig-note" x="508" y="214" font-size="15" text-anchor="end">higher than 7 and 5,</text>
    <text class="fig-note" x="508" y="234" font-size="15" text-anchor="end">so not sorted</text>
    <path class="fig-pen" d="M420 196 q-6 -26 -30 -40" />
    <path class="fig-pen" d="M392 147 l-3 10 l11 1" />

    <text class="fig-body" x="260" y="284" font-size="15" text-anchor="middle">every parent is no bigger than its children</text>
  </svg>
</template>
