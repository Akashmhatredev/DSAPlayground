<script setup>
// A rotation right at the top of the tree built from 8, 5, 10, 3, 6, 1.
// 5 comes up, 8 goes down to its right, and 6 moves across to be the left
// child of 8. Nodes stand in the columns of their sorted order, which the
// rotation does not change.
const sorted = [1, 3, 5, 6, 8, 10]
const column = (left) => (value) => left + sorted.indexOf(value) * 50
const y = (depth) => 74 + depth * 58
const beforeX = column(36)
const afterX = column(406)

const before = [
  { value: 8, depth: 0, parent: null, state: 'fig-sheet' },
  { value: 5, depth: 1, parent: 8, state: 'fig-found' },
  { value: 10, depth: 1, parent: 8, state: 'fig-sheet' },
  { value: 3, depth: 2, parent: 5, state: 'fig-sheet' },
  { value: 6, depth: 2, parent: 5, state: 'fig-active' },
  { value: 1, depth: 3, parent: 3, state: 'fig-sheet' },
]
const after = [
  { value: 5, depth: 0, parent: null, state: 'fig-found' },
  { value: 3, depth: 1, parent: 5, state: 'fig-sheet' },
  { value: 8, depth: 1, parent: 5, state: 'fig-sheet' },
  { value: 1, depth: 2, parent: 3, state: 'fig-sheet' },
  { value: 6, depth: 2, parent: 8, state: 'fig-active' },
  { value: 10, depth: 2, parent: 8, state: 'fig-sheet' },
]
const changed = new Set(['5-8', '8-6'])

const linksOf = (nodes) => {
  const byValue = Object.fromEntries(nodes.map((node) => [node.value, node]))
  return nodes
    .filter((node) => node.parent !== null)
    .map((node) => ({ from: byValue[node.parent], to: node, changed: changed.has(`${node.parent}-${node.value}`) }))
}

const description =
  'A rotation right at the top of the binary search tree built from 8, 5, 10, 3, 6 and 1, before and after. ' +
  'Before: root points at 8. 8 has children 5 and 10; 5 has children 3 and 6; 3 has a left child, 1. 5 and 6 are shaded. A note says “height 3”. ' +
  'An arrow labelled “rotate right” leads to the after picture. ' +
  'After: root points at 5. 5 has children 3 and 8; 3 still has its left child, 1; 8 now has children 6 and 10. ' +
  'The two new links, 5 to 8 and 8 to 6, are drawn thick, and a note under 6 says “6 moves across”. A note says “height 2”. ' +
  'Under both trees is written “in order: 1 3 5 6 8 10”: the same before and after.'
</script>

<template>
  <svg class="figure" viewBox="0 0 700 340" role="img" :aria-label="description">
    <text class="fig-title" x="16" y="30" font-size="17">before</text>
    <text class="fig-note" :x="beforeX(8)" y="26" font-size="15" text-anchor="middle">root</text>
    <path class="fig-pen" :d="`M${beforeX(8)} 32 v18 M${beforeX(8) - 6} 44 l6 7 l6 -7`" />
    <line v-for="link in linksOf(before)" :key="`b-${link.to.value}`" class="fig-line-thin" :x1="beforeX(link.from.value)" :y1="y(link.from.depth)" :x2="beforeX(link.to.value)" :y2="y(link.to.depth)" />
    <g v-for="node in before" :key="`bn-${node.value}`">
      <circle :class="node.state" :cx="beforeX(node.value)" :cy="y(node.depth)" r="18" />
      <text class="fig-title" :x="beforeX(node.value)" :y="y(node.depth) + 6" font-size="16" text-anchor="middle">{{ node.value }}</text>
    </g>
    <text class="fig-note" x="160" y="290" font-size="16" text-anchor="middle">height 3</text>
    <text class="fig-body" x="160" y="320" font-size="15" text-anchor="middle">in order: 1 3 5 6 8 10</text>

    <text class="fig-note" x="346" y="90" font-size="15" text-anchor="middle">rotate right</text>
    <path class="fig-pen" d="M312 102 h66 M370 95 l8 7 l-8 7" />

    <text class="fig-title" x="386" y="30" font-size="17">after</text>
    <text class="fig-note" :x="afterX(5)" y="26" font-size="15" text-anchor="middle">root</text>
    <path class="fig-pen" :d="`M${afterX(5)} 32 v18 M${afterX(5) - 6} 44 l6 7 l6 -7`" />
    <line v-for="link in linksOf(after)" :key="`a-${link.to.value}`" :class="link.changed ? 'fig-line' : 'fig-line-thin'" :x1="afterX(link.from.value)" :y1="y(link.from.depth)" :x2="afterX(link.to.value)" :y2="y(link.to.depth)" />
    <g v-for="node in after" :key="`an-${node.value}`">
      <circle :class="node.state" :cx="afterX(node.value)" :cy="y(node.depth)" r="18" />
      <text class="fig-title" :x="afterX(node.value)" :y="y(node.depth) + 6" font-size="16" text-anchor="middle">{{ node.value }}</text>
    </g>
    <text class="fig-note" :x="afterX(6)" y="236" font-size="15" text-anchor="middle">6 moves across</text>
    <text class="fig-note" x="530" y="290" font-size="16" text-anchor="middle">height 2</text>
    <text class="fig-body" x="530" y="320" font-size="15" text-anchor="middle">in order: 1 3 5 6 8 10</text>
  </svg>
</template>
