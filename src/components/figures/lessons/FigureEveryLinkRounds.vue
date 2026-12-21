<script setup>
// The Bellman–Ford example: five one-way links, one of weight -3, and the
// distances from A after each round. Round 1 finds them all; round 2 changes
// nothing, so the run stops early.
const radius = 20
const nodes = [
  { id: 'A', x: 50, y: 95 },
  { id: 'B', x: 190, y: 40 },
  { id: 'C', x: 190, y: 150 },
  { id: 'D', x: 330, y: 40 },
  { id: 'E', x: 470, y: 40 },
]
const at = Object.fromEntries(nodes.map((node) => [node.id, node]))
const links = [
  ['A', 'B', 4],
  ['A', 'C', 5],
  ['C', 'B', -3],
  ['B', 'D', 2],
  ['D', 'E', 1],
]

// Each link stops at the edge of the node it points to, with an arrowhead there.
const arrows = links.map(([from, to, weight]) => {
  const a = at[from]
  const b = at[to]
  const length = Math.hypot(b.x - a.x, b.y - a.y)
  const ux = (b.x - a.x) / length
  const uy = (b.y - a.y) / length
  const tipX = b.x - ux * radius
  const tipY = b.y - uy * radius
  const baseX = tipX - ux * 12
  const baseY = tipY - uy * 12
  return {
    key: `${from}${to}`,
    weight,
    line: { x1: a.x + ux * radius, y1: a.y + uy * radius, x2: baseX, y2: baseY },
    head: `M${tipX} ${tipY} L${baseX - uy * 6} ${baseY + ux * 6} L${baseX + uy * 6} ${baseY - ux * 6} Z`,
    middle: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
  }
})

const columns = ['A', 'B', 'C', 'D', 'E']
const columnX = (index) => 192 + index * 50
const rows = [
  { label: 'start', values: ['0', '∞', '∞', '∞', '∞'], changed: [] },
  { label: 'round 1', values: ['0', '2', '5', '4', '5'], changed: ['B', 'C', 'D', 'E'] },
  { label: 'round 2', values: ['0', '2', '5', '4', '5'], changed: [] },
]
const rowY = (index) => 212 + index * 32

const description =
  'The example graph for the Bellman–Ford algorithm: five nodes and five one-way links, drawn as arrows. ' +
  'A to B weight 4, A to C weight 5, C to B weight -3, B to D weight 2, and D to E weight 1. ' +
  'Under it, a table of the distances from A, with a column for each node and a row after each step. ' +
  'After the start: A 0, and B, C, D and E ∞. ' +
  'After round 1: A 0, B 2, C 5, D 4, E 5, with the four places that changed shaded. ' +
  'After round 2: the same, A 0, B 2, C 5, D 4, E 5. A note beside it says “no change: stop”.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 310" role="img" :aria-label="description">
    <g v-for="arrow in arrows" :key="arrow.key">
      <line class="fig-line-thin" :x1="arrow.line.x1" :y1="arrow.line.y1" :x2="arrow.line.x2" :y2="arrow.line.y2" />
      <path class="fig-ink" :d="arrow.head" />
    </g>
    <g v-for="arrow in arrows" :key="`weight-${arrow.key}`">
      <rect class="fig-sheet" :x="arrow.middle.x - 17" :y="arrow.middle.y - 13" width="34" height="26" />
      <text :x="arrow.middle.x" :y="arrow.middle.y + 5" font-size="14" text-anchor="middle">{{ arrow.weight }}</text>
    </g>
    <g v-for="node in nodes" :key="node.id">
      <circle class="fig-sheet" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 6" font-size="17" text-anchor="middle">{{ node.id }}</text>
    </g>

    <text class="fig-soft" x="20" y="196" font-size="14">distances from A</text>
    <text v-for="(column, index) in columns" :key="`head-${column}`" class="fig-title" :x="columnX(index)" y="196" font-size="15" text-anchor="middle">{{ column }}</text>
    <g v-for="(row, index) in rows" :key="row.label">
      <text :x="20" :y="rowY(index) + 20" font-size="14">{{ row.label }}</text>
      <g v-for="(value, column) in row.values" :key="`${row.label}-${column}`">
        <rect :class="row.changed.includes(columns[column]) ? 'fig-found' : 'fig-sheet'" :x="columnX(column) - 22" :y="rowY(index)" width="44" height="28" />
        <text :x="columnX(column)" :y="rowY(index) + 20" font-size="15" text-anchor="middle">{{ value }}</text>
      </g>
    </g>
    <text class="fig-note" x="428" y="296" font-size="15">no change: stop</text>
  </svg>
</template>
