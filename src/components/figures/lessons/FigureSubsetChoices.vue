<script setup>
// The tree of choices for the subsets of [1, 2]: take or leave 1, then take or
// leave 2. The four ends of the tree are the four subsets.
const nodes = [
  { id: 'root', label: '[ ]', x: 230, y: 24, parent: null, edge: '' },
  { id: 't1', label: '[1]', x: 110, y: 112, parent: 'root', edge: 'take 1' },
  { id: 's1', label: '[ ]', x: 350, y: 112, parent: 'root', edge: 'leave 1' },
  { id: 't1t2', label: '[1, 2]', x: 40, y: 200, parent: 't1', edge: 'take 2', end: true },
  { id: 't1s2', label: '[1]', x: 170, y: 200, parent: 't1', edge: 'leave 2', end: true },
  { id: 's1t2', label: '[2]', x: 290, y: 200, parent: 's1', edge: 'take 2', end: true },
  { id: 's1s2', label: '[ ]', x: 420, y: 200, parent: 's1', edge: 'leave 2', end: true },
]
const byId = Object.fromEntries(nodes.map((node) => [node.id, node]))
const width = 74

const description =
  'The tree of choices for the subsets of [1, 2]. At the top, nothing is chosen yet: an empty box. ' +
  'Two lines lead down from it, marked “take 1”, to a box holding [1], and “leave 1”, to an empty box. ' +
  'From each of those, two more lines are marked “take 2” and “leave 2”. ' +
  'The four boxes at the bottom are shaded: [1, 2], [1], [2] and the empty subset. Each is one subset, and there are 2 × 2 = 4 of them. ' +
  'A note says: each item doubles the ends.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <g v-for="node in nodes.filter((candidate) => candidate.parent)" :key="`edge-${node.id}`">
      <line class="fig-line-thin" :x1="byId[node.parent].x + width / 2" :y1="byId[node.parent].y + 34" :x2="node.x + width / 2" :y2="node.y" />
      <text class="fig-note" :x="(byId[node.parent].x + node.x) / 2 + width / 2 + (node.x < byId[node.parent].x ? -34 : 34)" :y="(byId[node.parent].y + node.y) / 2 + 22" font-size="13" text-anchor="middle">{{ node.edge }}</text>
    </g>
    <g v-for="node in nodes" :key="node.id">
      <rect :class="node.end ? 'fig-found' : 'fig-sheet'" :x="node.x" :y="node.y" :width="width" height="34" />
      <text class="fig-title" :x="node.x + width / 2" :y="node.y + 23" font-size="15" text-anchor="middle">{{ node.label }}</text>
    </g>
    <text class="fig-body" x="260" y="282" font-size="15" text-anchor="middle">each item doubles the ends</text>
  </svg>
</template>
