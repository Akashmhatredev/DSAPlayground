<script setup>
// The example tree and its three depth-first orders. The root node, 8, is
// shaded in each list, so that you can see it move: first in pre-order, in
// the middle in in-order, last in post-order.
const nodes = [
  { value: 8, x: 120, y: 60, parent: null },
  { value: 3, x: 66, y: 134, parent: 8 },
  { value: 10, x: 174, y: 134, parent: 8 },
  { value: 1, x: 36, y: 208, parent: 3 },
  { value: 6, x: 96, y: 208, parent: 3 },
  { value: 14, x: 204, y: 208, parent: 10 },
]
const byValue = Object.fromEntries(nodes.map((node) => [node.value, node]))
const radius = 20

const orders = [
  { name: 'pre-order', rule: 'node, left, right', values: [8, 3, 1, 6, 10, 14] },
  { name: 'in-order', rule: 'left, node, right', values: [1, 3, 6, 8, 10, 14] },
  { name: 'post-order', rule: 'left, right, node', values: [1, 6, 3, 14, 10, 8] },
]
const listLeft = 262
const box = 36
const gap = 4
const rowTop = (index) => 30 + index * 84

const description =
  'The example tree on the left: 8 at the top, with 3 and 10 below it; 3 has 1 and 6 below it, and 10 has 14 below it on the right. ' +
  'On the right, three rows of six boxes. Pre-order, node, left, right: 8 3 1 6 10 14. ' +
  'In-order, left, node, right: 1 3 6 8 10 14. Post-order, left, right, node: 1 6 3 14 10 8. ' +
  'In every row the box holding the root node, 8, is shaded, and a note under the tree says: root node 8 comes first, middle, last.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 290" role="img" :aria-label="description">
    <line
      v-for="node in nodes.filter((candidate) => candidate.parent !== null)"
      :key="`link-${node.value}`"
      class="fig-line-thin"
      :x1="byValue[node.parent].x"
      :y1="byValue[node.parent].y + radius"
      :x2="node.x"
      :y2="node.y - radius"
    />
    <g v-for="node in nodes" :key="node.value">
      <circle :class="node.parent === null ? 'fig-active' : 'fig-sheet'" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 6" font-size="16" text-anchor="middle">{{ node.value }}</text>
    </g>
    <text class="fig-note" x="120" y="262" font-size="14" text-anchor="middle">root node 8 comes</text>
    <text class="fig-note" x="120" y="280" font-size="14" text-anchor="middle">first, middle, last</text>

    <g v-for="(order, row) in orders" :key="order.name">
      <text class="fig-title" :x="listLeft" :y="rowTop(row)" font-size="16">{{ order.name }}</text>
      <text class="fig-soft" :x="listLeft + 6 * (box + gap) - gap" :y="rowTop(row)" font-size="12" text-anchor="end">{{ order.rule }}</text>
      <g v-for="(value, index) in order.values" :key="`${order.name}-${index}`">
        <rect :class="value === 8 ? 'fig-active' : 'fig-sheet'" :x="listLeft + index * (box + gap)" :y="rowTop(row) + 12" :width="box" :height="box" />
        <text class="fig-title" :x="listLeft + index * (box + gap) + box / 2" :y="rowTop(row) + 36" font-size="15" text-anchor="middle">{{ value }}</text>
      </g>
    </g>
  </svg>
</template>
