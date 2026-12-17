<script setup>
// Deleting 3, a node with two children, from the tree built from
// 8, 3, 10, 1, 6, 14, 4, 7. Before: the walk to its in-order successor, 4
// (right once, then left). After: 4 sits where 3 was and the old 4 is gone.
// Each node stands in the column of its place in sorted order.
const panel = (values, left, gap) => (value) => left + values.indexOf(value) * gap
const y = (depth) => 70 + depth * 58

const beforeX = panel([1, 3, 4, 6, 7, 8, 10, 14], 24, 40)
const before = [
  { value: 8, depth: 0, parent: null, state: 'fig-sheet' },
  { value: 3, depth: 1, parent: 8, state: 'fig-active' },
  { value: 10, depth: 1, parent: 8, state: 'fig-sheet' },
  { value: 1, depth: 2, parent: 3, state: 'fig-sheet' },
  { value: 6, depth: 2, parent: 3, state: 'fig-sheet' },
  { value: 14, depth: 2, parent: 10, state: 'fig-sheet' },
  { value: 4, depth: 3, parent: 6, state: 'fig-found' },
  { value: 7, depth: 3, parent: 6, state: 'fig-sheet' },
]
const walk = new Set([6, 4])

const afterX = panel([1, 4, 6, 7, 8, 10, 14], 374, 44)
const after = [
  { value: 8, depth: 0, parent: null, state: 'fig-sheet' },
  { value: 4, depth: 1, parent: 8, state: 'fig-done' },
  { value: 10, depth: 1, parent: 8, state: 'fig-sheet' },
  { value: 1, depth: 2, parent: 4, state: 'fig-sheet' },
  { value: 6, depth: 2, parent: 4, state: 'fig-sheet' },
  { value: 14, depth: 2, parent: 10, state: 'fig-sheet' },
  { value: 7, depth: 3, parent: 6, state: 'fig-sheet' },
]

const linksOf = (nodes) => {
  const byValue = Object.fromEntries(nodes.map((node) => [node.value, node]))
  return nodes.filter((node) => node.parent !== null).map((node) => ({ from: byValue[node.parent], to: node }))
}

const description =
  'Deleting 3 from the binary search tree holding 8, 3, 10, 1, 6, 14, 4 and 7, in two pictures. ' +
  'On the left, headed “delete 3”, the tree before: 8 at the top with children 3 and 10; 3 has children 1 and 6; 6 has children 4 and 7; 10 has a right child, 14. ' +
  '3 is shaded: it has two children. The walk to its in-order successor is drawn thick, with notes “right once”, from 3 to 6, and “then left”, from 6 to 4. 4 is shaded and labelled “successor”. ' +
  'Under that tree: “in order: 1 3 4 6 7 8 10 14”. ' +
  'On the right, headed “after”: 4 now stands where 3 was, shaded, with children 1 and 6; 6 has only a right child, 7; the rest is unchanged. ' +
  'A note says “4 copied up, old 4 removed”, and under the tree: “in order: 1 4 6 7 8 10 14”.'
</script>

<template>
  <svg class="figure" viewBox="0 0 680 350" role="img" :aria-label="description">
    <text class="fig-title" x="164" y="28" font-size="17" text-anchor="middle">delete 3</text>
    <line v-for="link in linksOf(before)" :key="`b-${link.to.value}`" :class="walk.has(link.to.value) ? 'fig-line' : 'fig-line-thin'" :x1="beforeX(link.from.value)" :y1="y(link.from.depth)" :x2="beforeX(link.to.value)" :y2="y(link.to.depth)" />
    <g v-for="node in before" :key="`bn-${node.value}`">
      <circle :class="node.state" :cx="beforeX(node.value)" :cy="y(node.depth)" r="17" />
      <text class="fig-title" :x="beforeX(node.value)" :y="y(node.depth) + 6" font-size="15" text-anchor="middle">{{ node.value }}</text>
    </g>
    <text class="fig-note" x="112" y="150" font-size="15">right once</text>
    <text class="fig-note" x="106" y="218" font-size="15" text-anchor="end">then left</text>
    <text class="fig-note" :x="beforeX(4)" y="272" font-size="15" text-anchor="middle">successor</text>
    <text class="fig-body" x="164" y="320" font-size="15" text-anchor="middle">in order: 1 3 4 6 7 8 10 14</text>

    <line class="fig-line-thin" x1="346" y1="16" x2="346" y2="334" />

    <text class="fig-title" x="506" y="28" font-size="17" text-anchor="middle">after</text>
    <line v-for="link in linksOf(after)" :key="`a-${link.to.value}`" class="fig-line-thin" :x1="afterX(link.from.value)" :y1="y(link.from.depth)" :x2="afterX(link.to.value)" :y2="y(link.to.depth)" />
    <g v-for="node in after" :key="`an-${node.value}`">
      <circle :class="node.state" :cx="afterX(node.value)" :cy="y(node.depth)" r="17" />
      <text class="fig-title" :x="afterX(node.value)" :y="y(node.depth) + 6" font-size="15" text-anchor="middle">{{ node.value }}</text>
    </g>
    <text class="fig-note" x="506" y="272" font-size="15" text-anchor="middle">4 copied up, old 4 removed</text>
    <text class="fig-body" x="506" y="320" font-size="15" text-anchor="middle">in order: 1 4 6 7 8 10 14</text>
  </svg>
</template>
