<script setup>
// The example of the connected components lesson: eight friends, A to H, and
// six links. A dashed box goes round each separate piece, and no link crosses
// from one box to another.
const nodes = [
  { id: 'A', x: 62, y: 96 },
  { id: 'B', x: 148, y: 96 },
  { id: 'C', x: 148, y: 188 },
  { id: 'D', x: 260, y: 96 },
  { id: 'E', x: 260, y: 188 },
  { id: 'F', x: 372, y: 96 },
  { id: 'G', x: 458, y: 96 },
  { id: 'H', x: 415, y: 188 },
]
const links = [
  ['A', 'B'],
  ['B', 'C'],
  ['D', 'E'],
  ['F', 'G'],
  ['G', 'H'],
  ['F', 'H'],
]
const boxes = [
  { label: 'group 1', x: 22, width: 170 },
  { label: 'group 2', x: 214, width: 92 },
  { label: 'group 3', x: 328, width: 172 },
]
const byId = Object.fromEntries(nodes.map((node) => [node.id, node]))
const radius = 22

const description =
  'Eight friends, A to H, drawn as circles, with six links: A-B, B-C, D-E, F-G, G-H and F-H. ' +
  'A dashed box goes round each separate piece. The box labelled “group 1” holds A, B and C, joined in a line. ' +
  'The box labelled “group 2” holds D and E. The box labelled “group 3” holds F, G and H, each joined to the other two. ' +
  'No link crosses from one box to another. A line of text at the bottom says “3 connected components, no link between them”.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <g v-for="box in boxes" :key="box.label">
      <rect class="fig-line-thin" :x="box.x" y="54" :width="box.width" height="180" stroke-dasharray="8 6" />
      <text class="fig-note" :x="box.x + box.width / 2" y="42" font-size="16" text-anchor="middle">{{ box.label }}</text>
    </g>

    <line
      v-for="[a, b] in links"
      :key="`link-${a}${b}`"
      class="fig-line"
      :x1="byId[a].x"
      :y1="byId[a].y"
      :x2="byId[b].x"
      :y2="byId[b].y"
    />
    <g v-for="node in nodes" :key="node.id">
      <circle class="fig-sheet" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 7" font-size="19" text-anchor="middle">{{ node.id }}</text>
    </g>

    <text class="fig-body" x="260" y="276" font-size="15" text-anchor="middle">3 connected components, no link between them</text>
  </svg>
</template>
