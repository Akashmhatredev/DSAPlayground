<script setup>
// Why heapify is quick: a complete tree of 15 values, level by level. The many
// values near the bottom can sink only a little, or not at all, so the swaps
// add up to fewer than the number of values.
const levels = [
  { count: 1, y: 44, note: '1 node: up to 3 swaps', kind: 'fig-active' },
  { count: 2, y: 104, note: '2 nodes: up to 2 each', kind: 'fig-sheet' },
  { count: 4, y: 164, note: '4 nodes: up to 1 each', kind: 'fig-sheet' },
  { count: 8, y: 224, note: '8 leaf nodes: none', kind: 'fig-done' },
]
const left = 30
const width = 300
// Each node sits in the middle of its share of the row, so every parent is centred over its two children.
const nodes = levels.flatMap((level, depth) =>
  Array.from({ length: level.count }, (unused, index) => ({
    id: `${depth}-${index}`,
    x: left + ((index + 0.5) * width) / level.count,
    y: level.y,
    depth,
    index,
    kind: level.kind,
  })),
)
const at = (depth, index) => nodes.find((node) => node.depth === depth && node.index === index)
const links = nodes.filter((node) => node.depth > 0).map((node) => ({ id: node.id, from: at(node.depth - 1, Math.floor(node.index / 2)), to: node }))

const description =
  'A complete tree of 15 values drawn as small circles on four levels: 1 at the top, shaded, then 2, then 4, then 8 leaf nodes along the bottom. ' +
  'Beside each level a note gives the most swaps a value there can make while sifting down: 1 node: up to 3 swaps; 2 nodes: up to 2 each; 4 nodes: up to 1 each; 8 leaf nodes: none. ' +
  'The line at the bottom reads: at most 3 + 4 + 4 = 11 swaps for 15 values.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 300" role="img" :aria-label="description">
    <line v-for="link in links" :key="`link-${link.id}`" class="fig-line-thin" :x1="link.from.x" :y1="link.from.y" :x2="link.to.x" :y2="link.to.y" />
    <circle v-for="node in nodes" :key="node.id" :class="node.kind" :cx="node.x" :cy="node.y" r="12" />
    <text v-for="level in levels" :key="level.note" class="fig-note" x="356" :y="level.y + 5" font-size="15">{{ level.note }}</text>
    <text class="fig-body" x="280" y="284" font-size="16" text-anchor="middle">at most 3 + 4 + 4 = 11 swaps for 15 values</text>
  </svg>
</template>
