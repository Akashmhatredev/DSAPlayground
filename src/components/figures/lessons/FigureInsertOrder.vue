<script setup>
// The same seven values inserted in two orders: the middle first gives a bushy
// tree of height 2; sorted order gives one long line of height 6. The path to
// 7 is shaded in each.
const bushy = [
  { value: 4, x: 150, y: 70, parent: null },
  { value: 2, x: 82, y: 132, parent: 4 },
  { value: 6, x: 218, y: 132, parent: 4 },
  { value: 1, x: 46, y: 194, parent: 2 },
  { value: 3, x: 118, y: 194, parent: 2 },
  { value: 5, x: 182, y: 194, parent: 6 },
  { value: 7, x: 254, y: 194, parent: 6 },
]
const line = [1, 2, 3, 4, 5, 6, 7].map((value, index) => ({ value, x: 352 + index * 40, y: 52 + index * 42, parent: index === 0 ? null : value - 1 }))
const linksOf = (nodes) => {
  const byValue = Object.fromEntries(nodes.map((node) => [node.value, node]))
  return nodes.filter((node) => node.parent !== null).map((node) => ({ from: byValue[node.parent], to: node }))
}
const bushyPath = new Set([4, 6, 7])
const stateOf = (value, onPath) => {
  if (value === 7) return 'fig-found'
  if (onPath) return 'fig-active'
  return 'fig-sheet'
}

const description =
  'The same seven values, 1 to 7, inserted into an empty binary search tree in two orders. ' +
  'On the left, in the order 4 2 6 1 3 5 7: 4 at the top, 2 and 6 below it, and 1, 3, 5 and 7 on the bottom level. A note says “height 2” and “3 looks to find 7”, and the path 4, 6, 7 is shaded. ' +
  'On the right, in the order 1 2 3 4 5 6 7: every value is the right child of the one before, so the nodes run down in one diagonal line from 1 to 7. A note says “height 6” and “7 looks to find 7”, and every node on that line is shaded.'
</script>

<template>
  <svg class="figure" viewBox="0 0 660 360" role="img" :aria-label="description">
    <text class="fig-title" x="150" y="26" font-size="16" text-anchor="middle">4 2 6 1 3 5 7</text>
    <line v-for="link in linksOf(bushy)" :key="`b-${link.to.value}`" :class="bushyPath.has(link.to.value) ? 'fig-line' : 'fig-line-thin'" :x1="link.from.x" :y1="link.from.y" :x2="link.to.x" :y2="link.to.y" />
    <g v-for="node in bushy" :key="`bn-${node.value}`">
      <circle :class="stateOf(node.value, bushyPath.has(node.value))" :cx="node.x" :cy="node.y" r="18" />
      <text class="fig-title" :x="node.x" :y="node.y + 6" font-size="16" text-anchor="middle">{{ node.value }}</text>
    </g>
    <text class="fig-note" x="150" y="252" font-size="16" text-anchor="middle">height 2</text>
    <text class="fig-note" x="150" y="276" font-size="16" text-anchor="middle">3 looks to find 7</text>

    <line class="fig-line-thin" x1="315" y1="20" x2="315" y2="340" />

    <text class="fig-title" x="520" y="26" font-size="16" text-anchor="middle">1 2 3 4 5 6 7</text>
    <line v-for="link in linksOf(line)" :key="`l-${link.to.value}`" class="fig-line" :x1="link.from.x" :y1="link.from.y" :x2="link.to.x" :y2="link.to.y" />
    <g v-for="node in line" :key="`ln-${node.value}`">
      <circle :class="stateOf(node.value, true)" :cx="node.x" :cy="node.y" r="18" />
      <text class="fig-title" :x="node.x" :y="node.y + 6" font-size="16" text-anchor="middle">{{ node.value }}</text>
    </g>
    <text class="fig-note" x="340" y="300" font-size="16">height 6</text>
    <text class="fig-note" x="340" y="324" font-size="16">7 looks to find 7</text>
  </svg>
</template>
