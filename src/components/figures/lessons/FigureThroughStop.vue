<script setup>
// One question of the Floyd–Warshall algorithm: is A to C shorter through the
// stop B? 3 + 1 = 4 beats the direct 7. Beside it, the lesson's table after B
// has been a stop, with the two places B made shorter shaded.
const radius = 22
const nodes = [
  { id: 'A', x: 50, y: 220 },
  { id: 'B', x: 150, y: 90 },
  { id: 'C', x: 250, y: 220 },
]
const at = Object.fromEntries(nodes.map((node) => [node.id, node]))
const links = [
  { from: 'A', to: 'B', weight: 3, through: true },
  { from: 'B', to: 'C', weight: 1, through: true },
  { from: 'A', to: 'C', weight: 7, through: false },
]

// Each link stops at the edge of the node it points to, with an arrowhead there.
const arrows = links.map(({ from, to, weight, through }) => {
  const a = at[from]
  const b = at[to]
  const length = Math.hypot(b.x - a.x, b.y - a.y)
  const ux = (b.x - a.x) / length
  const uy = (b.y - a.y) / length
  const tipX = b.x - ux * radius
  const tipY = b.y - uy * radius
  const baseX = tipX - ux * 13
  const baseY = tipY - uy * 13
  return {
    key: `${from}${to}`,
    weight,
    through,
    line: { x1: a.x + ux * radius, y1: a.y + uy * radius, x2: baseX, y2: baseY },
    head: `M${tipX} ${tipY} L${baseX - uy * 7} ${baseY + ux * 7} L${baseX + uy * 7} ${baseY - ux * 7} Z`,
    middle: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
  }
})

const names = ['A', 'B', 'C', 'D']
const table = [
  ['0', '3', '4', '∞'],
  ['∞', '0', '1', '∞'],
  ['∞', '∞', '0', '2'],
  ['2', '5', '6', '0'],
]
const shorter = ['0,2', '3,2']
const columnX = (index) => 382 + index * 44
const rowY = (index) => 66 + index * 36

const description =
  'Left: three nodes, A, B and C, and three one-way links: A to B weight 3 and B to C weight 1, both drawn thick, and A to C weight 7, drawn thin. ' +
  'A note above says “through B: 3 + 1 = 4”, and a note under the thin link says “direct: 7”. ' +
  'Right: the table of distances for the lesson’s four nodes after B has been a stop, titled “after stop B”, with a row for each node to go from and a column for each node to go to. ' +
  'Row A: 0, 3, 4, ∞. Row B: ∞, 0, 1, ∞. Row C: ∞, ∞, 0, 2. Row D: 2, 5, 6, 0. ' +
  'Two places are shaded because B has just made them shorter: row A, column C, and row D, column C. ' +
  'A note under the table says “A to C: 7 becomes 4”.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 300" role="img" :aria-label="description">
    <g v-for="arrow in arrows" :key="arrow.key">
      <line :class="arrow.through ? 'fig-line' : 'fig-line-thin'" :x1="arrow.line.x1" :y1="arrow.line.y1" :x2="arrow.line.x2" :y2="arrow.line.y2" />
      <path class="fig-ink" :d="arrow.head" />
    </g>
    <g v-for="arrow in arrows" :key="`weight-${arrow.key}`">
      <rect class="fig-sheet" :x="arrow.middle.x - 15" :y="arrow.middle.y - 14" width="30" height="28" />
      <text :x="arrow.middle.x" :y="arrow.middle.y + 6" font-size="15" text-anchor="middle">{{ arrow.weight }}</text>
    </g>
    <g v-for="node in nodes" :key="node.id">
      <circle class="fig-sheet" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 6" font-size="17" text-anchor="middle">{{ node.id }}</text>
    </g>
    <text class="fig-note" x="150" y="44" font-size="16" text-anchor="middle">through B: 3 + 1 = 4</text>
    <text class="fig-note" x="150" y="276" font-size="16" text-anchor="middle">direct: 7</text>

    <text class="fig-title" x="448" y="26" font-size="16" text-anchor="middle">after stop B</text>
    <text v-for="(name, index) in names" :key="`column-${name}`" class="fig-soft" :x="columnX(index)" y="56" font-size="14" text-anchor="middle">{{ name }}</text>
    <g v-for="(row, r) in table" :key="`row-${names[r]}`">
      <text class="fig-soft" x="346" :y="rowY(r) + 22" font-size="14" text-anchor="middle">{{ names[r] }}</text>
      <g v-for="(value, c) in row" :key="`${r}-${c}`">
        <rect :class="shorter.includes(`${r},${c}`) ? 'fig-found' : 'fig-sheet'" :x="columnX(c) - 20" :y="rowY(r)" width="40" height="32" />
        <text :x="columnX(c)" :y="rowY(r) + 22" font-size="15" text-anchor="middle">{{ value }}</text>
      </g>
    </g>
    <text class="fig-note" x="448" y="232" font-size="16" text-anchor="middle">A to C: 7 becomes 4</text>
  </svg>
</template>
