<script setup>
// The binary search tree built from 8, 3, 10, 1, 6, 14, 4, 7, with the search
// for 7 drawn as one path down. Each node stands in the column of its place in
// sorted order, so the row along the bottom, read left to right, is in-order.
const sorted = [1, 3, 4, 6, 7, 8, 10, 14]
const x = (value) => 110 + sorted.indexOf(value) * 58
const y = (depth) => 40 + depth * 62
const nodes = [
  { value: 8, depth: 0, parent: null, state: 'fig-active' },
  { value: 3, depth: 1, parent: 8, state: 'fig-active' },
  { value: 10, depth: 1, parent: 8, state: 'fig-sheet' },
  { value: 1, depth: 2, parent: 3, state: 'fig-sheet' },
  { value: 6, depth: 2, parent: 3, state: 'fig-active' },
  { value: 14, depth: 2, parent: 10, state: 'fig-sheet' },
  { value: 4, depth: 3, parent: 6, state: 'fig-sheet' },
  { value: 7, depth: 3, parent: 6, state: 'fig-found' },
]
const byValue = Object.fromEntries(nodes.map((node) => [node.value, node]))
const onPath = new Set([3, 6, 7])
const links = nodes.filter((node) => node.parent !== null).map((node) => ({ from: byValue[node.parent], to: node, path: onPath.has(node.value) }))

const description =
  'A binary search tree holding 8, 3, 10, 1, 6, 14, 4 and 7. The root node, 8, is at the top. Its left child is 3 and its right child is 10. ' +
  '3 has children 1 and 6; 6 has children 4 and 7; 10 has a right child, 14. ' +
  'Notes beside the two links under 8 say “smaller goes left” and “larger goes right”. ' +
  'The path of the search for 7 is drawn thick and its nodes are shaded: 8, 3, 6, and then 7, found. A note says “search for 7: 4 looks”. ' +
  'Along the bottom, labelled “in order”, the values are written again under the column of each node: 1 3 4 6 7 8 10 14. Every node stands directly above its place in that sorted row.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 320" role="img" :aria-label="description">
    <line v-for="link in links" :key="link.to.value" :class="link.path ? 'fig-line' : 'fig-line-thin'" :x1="x(link.from.value)" :y1="y(link.from.depth)" :x2="x(link.to.value)" :y2="y(link.to.depth)" />
    <g v-for="node in nodes" :key="node.value">
      <circle :class="node.state" :cx="x(node.value)" :cy="y(node.depth)" r="20" />
      <text class="fig-title" :x="x(node.value)" :y="y(node.depth) + 6" font-size="17" text-anchor="middle">{{ node.value }}</text>
    </g>

    <text class="fig-note" x="372" y="30" font-size="15" text-anchor="end">smaller goes left</text>
    <text class="fig-note" x="428" y="30" font-size="15">larger goes right</text>
    <text class="fig-note" x="12" y="30" font-size="15">search for 7: 4 looks</text>

    <text class="fig-note" x="12" y="291" font-size="15">in order</text>
    <g v-for="value in sorted" :key="`row-${value}`">
      <rect class="fig-sunk" :x="x(value) - 22" y="268" width="44" height="32" />
      <text :x="x(value)" y="290" font-size="15" text-anchor="middle">{{ value }}</text>
    </g>
  </svg>
</template>
