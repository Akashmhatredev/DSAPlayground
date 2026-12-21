<script setup>
// The two tests for a cycle, side by side. Left, two-way links: the example
// A-B, B-C, C-D, D-B, A-E, where D meets B, visited and not where it came
// from, so B, C and D are a cycle. Right, one-way links: A>B, A>C, B>D, C>D,
// where D is reached twice but no link leads back, so there is no cycle.
const radius = 20

const left = {
  nodes: [
    { id: 'A', x: 62, y: 150 },
    { id: 'B', x: 130, y: 86 },
    { id: 'C', x: 214, y: 86 },
    { id: 'D', x: 172, y: 172 },
    { id: 'E', x: 46, y: 234 },
  ],
  links: [
    ['A', 'B'],
    ['B', 'C'],
    ['C', 'D'],
    ['D', 'B'],
    ['A', 'E'],
  ],
  cycle: ['B', 'C', 'D'],
}

const right = {
  nodes: [
    { id: 'A', x: 392, y: 72 },
    { id: 'B', x: 326, y: 150 },
    { id: 'C', x: 458, y: 150 },
    { id: 'D', x: 392, y: 226 },
  ],
  links: [
    ['A', 'B'],
    ['A', 'C'],
    ['B', 'D'],
    ['C', 'D'],
  ],
}

const at = (side, id) => side.nodes.find((node) => node.id === id)

// A straight link from the edge of one circle to the edge of the other.
function ends(side, [a, b]) {
  const from = at(side, a)
  const to = at(side, b)
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  const ux = (to.x - from.x) / length
  const uy = (to.y - from.y) / length
  return { x1: from.x + ux * radius, y1: from.y + uy * radius, x2: to.x - ux * (radius + 2), y2: to.y - uy * (radius + 2), ux, uy }
}

// The same, with an arrowhead at the far end.
function arrow(link) {
  const { x1, y1, x2, y2, ux, uy } = ends(right, link)
  const back = 11
  const wide = 6
  const head = `M${x2 - ux * back - uy * wide} ${y2 - uy * back + ux * wide} L${x2} ${y2} L${x2 - ux * back + uy * wide} ${y2 - uy * back - ux * wide}`
  return `M${x1} ${y1} L${x2} ${y2} ${head}`
}

const description =
  'Two small graphs side by side. On the left, titled “two-way links”: the nodes A, B, C, D and E with the links A-B, B-C, C-D, D-B and A-E. ' +
  'B, C and D are shaded, and a note under them says “D meets B again: cycle”, because a search coming from C to D finds B visited, and B is not the node it came from. ' +
  'On the right, titled “one-way links”: arrows from A to B, from A to C, from B to D and from C to D. D is shaded, and a note says “two ways into D: no cycle”, because no arrow leads back from D.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text class="fig-note" x="130" y="34" font-size="16" text-anchor="middle">two-way links</text>
    <line v-for="link in left.links" :key="`left-${link.join('')}`" class="fig-line-thin" v-bind="ends(left, link)" />
    <g v-for="node in left.nodes" :key="`left-${node.id}`">
      <circle :class="left.cycle.includes(node.id) ? 'fig-found' : 'fig-sheet'" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 7" font-size="18" text-anchor="middle">{{ node.id }}</text>
    </g>
    <text class="fig-note" x="150" y="280" font-size="15" text-anchor="middle">D meets B again: cycle</text>

    <line class="fig-line-thin" x1="270" y1="30" x2="270" y2="270" stroke-dasharray="6 6" />

    <text class="fig-note" x="392" y="34" font-size="16" text-anchor="middle">one-way links</text>
    <path v-for="link in right.links" :key="`right-${link.join('')}`" class="fig-line-thin" :d="arrow(link)" />
    <g v-for="node in right.nodes" :key="`right-${node.id}`">
      <circle :class="node.id === 'D' ? 'fig-done' : 'fig-sheet'" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 7" font-size="18" text-anchor="middle">{{ node.id }}</text>
    </g>
    <text class="fig-note" x="392" y="280" font-size="15" text-anchor="middle">two ways into D: no cycle</text>
  </svg>
</template>
