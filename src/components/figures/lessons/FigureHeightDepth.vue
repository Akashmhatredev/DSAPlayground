<script setup>
// The example tree [8, 3, 10, 1, 6, null, 14, null, null, 4, 7] with each
// level marked by its depth, and the longest path down from the root node,
// 8, 3, 6, 4, shaded: 3 links, so the tree height is 3.
const levelY = [44, 118, 192, 266]
const nodes = [
  { value: 8, x: 290, depth: 0, parent: null, path: true },
  { value: 3, x: 200, depth: 1, parent: 8, path: true },
  { value: 10, x: 380, depth: 1, parent: 8 },
  { value: 1, x: 150, depth: 2, parent: 3 },
  { value: 6, x: 250, depth: 2, parent: 3, path: true },
  { value: 14, x: 430, depth: 2, parent: 10 },
  { value: 4, x: 215, depth: 3, parent: 6, path: true },
  { value: 7, x: 285, depth: 3, parent: 6 },
]
const byValue = Object.fromEntries(nodes.map((node) => [node.value, node]))
const radius = 20

const description =
  'The example tree with eight nodes on four levels, marked depth 0 to depth 3 down the left side. ' +
  'Depth 0: 8. Depth 1: 3 and 10. Depth 2: 1, 6 and 14, where 1 and 6 are the children of 3 and 14 is the right child of 10. ' +
  'Depth 3: 4 and 7, the children of 6. ' +
  'The longest path down from the root node, 8 to 3 to 6 to 4, is shaded and drawn with thick lines: it has 3 links. ' +
  'A note beside it says: tree height = 3 links.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text v-for="(y, depth) in levelY" :key="`depth-${depth}`" class="fig-soft" x="20" :y="y + 5" font-size="14">depth {{ depth }}</text>

    <line
      v-for="node in nodes.filter((candidate) => candidate.parent !== null)"
      :key="`link-${node.value}`"
      :class="node.path ? 'fig-line' : 'fig-line-thin'"
      :x1="byValue[node.parent].x"
      :y1="levelY[byValue[node.parent].depth] + radius"
      :x2="node.x"
      :y2="levelY[node.depth] - radius"
    />
    <g v-for="node in nodes" :key="node.value">
      <circle :class="node.path ? 'fig-active' : 'fig-sheet'" :cx="node.x" :cy="levelY[node.depth]" :r="radius" />
      <text class="fig-title" :x="node.x" :y="levelY[node.depth] + 6" font-size="16" text-anchor="middle">{{ node.value }}</text>
    </g>

    <text class="fig-note" x="340" y="262" font-size="15">tree height = 3 links</text>
  </svg>
</template>
