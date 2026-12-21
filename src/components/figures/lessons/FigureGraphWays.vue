<script setup>
// The four one-way roads of the second graph lesson, A>B, B>C, C>A and C>D,
// drawn as a graph and then written down three ways: a list of neighbours for
// each node, a table of 0s and 1s (row = from, column = to), and the links in
// the order they were typed.
const nodes = ['A', 'B', 'C', 'D']
const links = [
  ['A', 'B'],
  ['B', 'C'],
  ['C', 'A'],
  ['C', 'D'],
]
const radius = 17
const place = { A: { x: 30, y: 82 }, B: { x: 120, y: 82 }, C: { x: 75, y: 162 }, D: { x: 75, y: 242 } }

// Each link from the edge of one circle to the edge of the other, with an arrowhead.
const arrows = links.map(([a, b]) => {
  const p = place[a]
  const q = place[b]
  const length = Math.hypot(q.x - p.x, q.y - p.y)
  const ux = (q.x - p.x) / length
  const uy = (q.y - p.y) / length
  const tip = { x: q.x - ux * radius, y: q.y - uy * radius }
  return {
    key: `${a}${b}`,
    x1: p.x + ux * radius,
    y1: p.y + uy * radius,
    x2: tip.x - ux * 9,
    y2: tip.y - uy * 9,
    head: `M${tip.x} ${tip.y} L${tip.x - ux * 13 - uy * 6} ${tip.y - uy * 13 + ux * 6} L${tip.x - ux * 13 + uy * 6} ${tip.y - uy * 13 - ux * 6} Z`,
  }
})

const lists = nodes.map((node) => ({ node, list: links.filter(([a]) => a === node).map(([, b]) => b) }))
const table = nodes.map((from) => nodes.map((to) => (links.some(([a, b]) => a === from && b === to) ? 1 : 0)))

const rowY = (i) => 70 + i * 40
const box = 28
const listLeft = 170
const tableLeft = 340
const cell = 30
const linksLeft = 522

const description =
  'One small directed graph, written down three ways. On the left, the graph: four nodes, A, B, C and D, with arrows from A to B, from B to C, from C to A and from C to D. ' +
  'Next, the lists: one list of neighbours for each node. A’s list holds B, B’s holds C, C’s holds A and D, and D’s list is empty. ' +
  'Next, the table: a row and a column for each node, the row saying where a link starts and the column where it ends. It holds 1 in row A column B, row B column C, row C column A and row C column D, and 0 in the other 12 places. ' +
  'On the right, the links, one after another in the order they were typed: A to B, B to C, C to A, C to D. ' +
  'A note underneath says: the same four one-way roads, three ways.'
</script>

<template>
  <svg class="figure" viewBox="0 0 640 300" role="img" :aria-label="description">
    <text class="fig-title" x="75" y="32" font-size="17" text-anchor="middle">graph</text>
    <g v-for="arrow in arrows" :key="arrow.key">
      <line class="fig-line-thin" :x1="arrow.x1" :y1="arrow.y1" :x2="arrow.x2" :y2="arrow.y2" />
      <path class="fig-ink" :d="arrow.head" />
    </g>
    <g v-for="node in nodes" :key="node">
      <circle class="fig-sheet" :cx="place[node].x" :cy="place[node].y" :r="radius" />
      <text class="fig-title" :x="place[node].x" :y="place[node].y + 6" font-size="16" text-anchor="middle">{{ node }}</text>
    </g>

    <text class="fig-title" :x="listLeft + 55" y="32" font-size="17" text-anchor="middle">lists</text>
    <g v-for="(entry, i) in lists" :key="`list-${entry.node}`">
      <rect class="fig-dark" :x="listLeft" :y="rowY(i)" :width="box" :height="box" />
      <text class="fig-on-dark" :x="listLeft + box / 2" :y="rowY(i) + 20" font-size="15" text-anchor="middle">{{ entry.node }}</text>
      <g v-for="(next, j) in entry.list" :key="`next-${entry.node}-${next}`">
        <rect class="fig-sheet" :x="listLeft + 40 + j * (box + 4)" :y="rowY(i)" :width="box" :height="box" />
        <text class="fig-title" :x="listLeft + 40 + j * (box + 4) + box / 2" :y="rowY(i) + 20" font-size="15" text-anchor="middle">{{ next }}</text>
      </g>
      <text v-if="entry.list.length === 0" class="fig-soft" :x="listLeft + 40" :y="rowY(i) + 20" font-size="14">empty</text>
    </g>

    <text class="fig-title" :x="tableLeft + 2 * cell" y="32" font-size="17" text-anchor="middle">table</text>
    <text v-for="(node, j) in nodes" :key="`column-${node}`" class="fig-soft" :x="tableLeft + j * cell + cell / 2" y="62" font-size="14" text-anchor="middle">{{ node }}</text>
    <g v-for="(row, i) in table" :key="`row-${i}`">
      <text class="fig-soft" :x="tableLeft - 12" :y="78 + i * cell + 20" font-size="14" text-anchor="middle">{{ nodes[i] }}</text>
      <g v-for="(value, j) in row" :key="`cell-${i}-${j}`">
        <rect :class="value === 1 ? 'fig-found' : 'fig-sheet'" :x="tableLeft + j * cell" :y="78 + i * cell" :width="cell" :height="cell" />
        <text class="fig-title" :x="tableLeft + j * cell + cell / 2" :y="78 + i * cell + 20" font-size="14" text-anchor="middle">{{ value }}</text>
      </g>
    </g>

    <text class="fig-title" :x="linksLeft + 50" y="32" font-size="17" text-anchor="middle">links</text>
    <g v-for="([a, b], i) in links" :key="`link-${a}${b}`">
      <rect class="fig-sunk" :x="linksLeft" :y="rowY(i)" width="100" :height="box" />
      <text class="fig-title" :x="linksLeft + 50" :y="rowY(i) + 20" font-size="15" text-anchor="middle">{{ a }} → {{ b }}</text>
    </g>

    <text class="fig-note" x="400" y="280" font-size="16" text-anchor="middle">the same four one-way roads, three ways</text>
  </svg>
</template>
