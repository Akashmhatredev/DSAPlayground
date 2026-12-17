<script setup>
// The lowest common ancestor of 4 and 7 in the tree built from
// 8, 3, 10, 1, 6, 14, 4, 7: the walk goes left at 8 and right at 3, while both
// values go the same way, and stops at 6, where they split.
const sorted = [1, 3, 4, 6, 7, 8, 10, 14]
const x = (value) => 150 + sorted.indexOf(value) * 56
const y = (depth) => 40 + depth * 62
const nodes = [
  { value: 8, depth: 0, parent: null, state: 'fig-active' },
  { value: 3, depth: 1, parent: 8, state: 'fig-active' },
  { value: 10, depth: 1, parent: 8, state: 'fig-sheet' },
  { value: 1, depth: 2, parent: 3, state: 'fig-sheet' },
  { value: 6, depth: 2, parent: 3, state: 'fig-found' },
  { value: 14, depth: 2, parent: 10, state: 'fig-sheet' },
  { value: 4, depth: 3, parent: 6, state: 'fig-done' },
  { value: 7, depth: 3, parent: 6, state: 'fig-done' },
]
const byValue = Object.fromEntries(nodes.map((node) => [node.value, node]))
const walk = new Set([3, 6])
const links = nodes.filter((node) => node.parent !== null).map((node) => ({ from: byValue[node.parent], to: node, walk: walk.has(node.value) }))

const description =
  'Finding the lowest common ancestor of 4 and 7 in the binary search tree holding 8, 3, 10, 1, 6, 14, 4 and 7. ' +
  '8 is at the top, with children 3 and 10; 3 has children 1 and 6; 6 has children 4 and 7; 10 has a right child, 14. ' +
  'The two values asked about, 4 and 7, are shaded. The walk from the top is drawn thick: beside 8 a note says “both smaller: go left”; beside 3, “both bigger: go right”; ' +
  'beside 6, “split here”, because 4 is on its left and 7 on its right. 6 is shaded as the answer. ' +
  'A line along the bottom says “lowest common ancestor of 4 and 7: 6”.'
</script>

<template>
  <svg class="figure" viewBox="0 0 580 300" role="img" :aria-label="description">
    <line v-for="link in links" :key="link.to.value" :class="link.walk ? 'fig-line' : 'fig-line-thin'" :x1="x(link.from.value)" :y1="y(link.from.depth)" :x2="x(link.to.value)" :y2="y(link.to.depth)" />
    <g v-for="node in nodes" :key="node.value">
      <circle :class="node.state" :cx="x(node.value)" :cy="y(node.depth)" r="20" />
      <text class="fig-title" :x="x(node.value)" :y="y(node.depth) + 6" font-size="17" text-anchor="middle">{{ node.value }}</text>
    </g>

    <text class="fig-note" :x="x(8) - 28" y="34" font-size="15" text-anchor="end">both smaller: go left</text>
    <text class="fig-note" :x="x(3) - 26" y="92" font-size="15" text-anchor="end">both bigger: go right</text>
    <text class="fig-note" :x="x(6) + 28" y="170" font-size="15">split here</text>

    <text class="fig-body" x="290" y="284" font-size="16" text-anchor="middle">lowest common ancestor of 4 and 7: 6</text>
  </svg>
</template>
