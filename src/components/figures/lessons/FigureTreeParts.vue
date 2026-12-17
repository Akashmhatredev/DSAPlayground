<script setup>
// The parts of a tree, on the example tree 8, 3, 10, 1, 6, 14: the root node
// at the top, a parent node and its child node, the leaf nodes shaded, and the
// subtree under 3 inside a dashed box.
const nodes = [
  { id: 8, x: 260, y: 56, parent: null },
  { id: 3, x: 150, y: 146, parent: 8 },
  { id: 10, x: 370, y: 146, parent: 8 },
  { id: 1, x: 95, y: 236, parent: 3, leaf: true },
  { id: 6, x: 205, y: 236, parent: 3, leaf: true },
  { id: 14, x: 430, y: 236, parent: 10, leaf: true },
]
const byId = Object.fromEntries(nodes.map((node) => [node.id, node]))
const radius = 24

const description =
  'A tree of six nodes. At the top is 8, labelled “root node”. Lines lead down from 8 to 3 and to 10. ' +
  'From 3, lines lead down to 1 and 6; from 10, one line leads down to 14. ' +
  'Beside 10 a note says “parent”, and beside 14 a note says “child”: 10 is the parent node of 14. ' +
  'The nodes 1, 6 and 14 are shaded, and a line of text at the bottom says “shaded: leaf nodes, with no children”. ' +
  'A dashed box goes round 3, 1 and 6, labelled “subtree under 3”.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 310" role="img" :aria-label="description">
    <rect class="fig-line-thin" x="56" y="110" width="190" height="162" stroke-dasharray="8 6" />
    <text class="fig-note" x="62" y="102" font-size="15">subtree under 3</text>

    <line
      v-for="node in nodes.filter((candidate) => candidate.parent !== null)"
      :key="`link-${node.id}`"
      class="fig-line-thin"
      :x1="byId[node.parent].x"
      :y1="byId[node.parent].y + radius"
      :x2="node.x"
      :y2="node.y - radius"
    />
    <g v-for="node in nodes" :key="node.id">
      <circle :class="node.leaf ? 'fig-found' : 'fig-sheet'" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 7" font-size="19" text-anchor="middle">{{ node.id }}</text>
    </g>

    <text class="fig-note" x="78" y="42" font-size="15">root node</text>
    <path class="fig-pen" d="M150 46 q40 14 80 10" />
    <path class="fig-pen" d="M222 50 l9 6 l-10 5" />

    <text class="fig-note" x="402" y="132" font-size="15">parent</text>
    <text class="fig-note" x="462" y="242" font-size="15">child</text>

    <text class="fig-body" x="260" y="298" font-size="15" text-anchor="middle">shaded: leaf nodes, with no children</text>
  </svg>
</template>
