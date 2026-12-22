<script setup>
// The segment tree of 5, 3, 8, 1, 6, 2, each node with its total and its
// stretch, shaded by the case it falls in for the range query 1 to 4: part
// overlap (asks both children), inside (used whole) or no overlap (ignored).
// The leaves 3 and 4 are never reached.
const values = [5, 3, 8, 1, 6, 2]
const query = [1, 4]
const nodes = []
function build(place, lo, hi, level) {
  const node = { place, lo, hi, level, total: 0, children: [] }
  nodes.push(node)
  if (lo === hi) {
    node.total = values[lo]
    return node
  }
  const mid = Math.floor((lo + hi) / 2)
  node.children = [build(2 * place, lo, mid, level + 1), build(2 * place + 1, mid + 1, hi, level + 1)]
  node.total = node.children[0].total + node.children[1].total
  return node
}
build(1, 0, values.length - 1, 0)

// The case of every node the query looks at; nodes under an inside or outside node are never reached.
const cases = new Map()
function look(node) {
  if (query[1] < node.lo || node.hi < query[0]) return cases.set(node.place, 'outside')
  if (query[0] <= node.lo && node.hi <= query[1]) return cases.set(node.place, 'inside')
  cases.set(node.place, 'partly')
  node.children.forEach(look)
}
look(nodes[0])
const used = nodes.filter((node) => cases.get(node.place) === 'inside')
const shade = { partly: 'fig-active', inside: 'fig-found', outside: 'fig-sunk' }
const stretch = (node) => (node.lo === node.hi ? `${node.lo}` : `${node.lo}–${node.hi}`)
const nodeX = (node) => 50 + ((node.lo + node.hi) / 2) * 84
const nodeY = (node) => 30 + node.level * 65
const width = 64
const height = 44
const key = [
  { kind: 'partly', text: 'part overlap' },
  { kind: 'inside', text: 'inside' },
  { kind: 'outside', text: 'no overlap' },
]
const answer = `positions ${query[0]} to ${query[1]}: ${used.map((node) => node.total).join(' + ')} = ${used.reduce((sum, node) => sum + node.total, 0)}`
const named = (kind) => nodes.filter((node) => cases.get(node.place) === kind).map(stretch)
const list = (items) => `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

const description =
  `The segment tree of ${values.join(', ')}, drawn as boxes, each with its total and the stretch of positions it holds. ` +
  `At the top, the root holds 0–5, total ${nodes[0].total}. Below it, level by level: ${nodes
    .slice(1)
    .map((node) => `${stretch(node)} (${node.total})`)
    .join(', ')}. ` +
  `A key shades the three cases of the range query for positions ${query[0]} to ${query[1]}: part overlap for ${list(named('partly'))}; inside for ${list(named('inside'))}; no overlap for ${list(named('outside'))}. ` +
  `The leaves 3 and 4 are never looked at. At the bottom: ${answer}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <g v-for="node in nodes" :key="`e${node.place}`">
      <line v-for="child in node.children" :key="child.place" class="fig-line-thin" :x1="nodeX(node)" :y1="nodeY(node) + height" :x2="nodeX(child)" :y2="nodeY(child)" />
    </g>
    <g v-for="node in nodes" :key="`n${node.place}`">
      <rect :class="shade[cases.get(node.place)] || 'fig-sheet'" :x="nodeX(node) - width / 2" :y="nodeY(node)" :width="width" :height="height" />
      <text class="fig-title" :x="nodeX(node)" :y="nodeY(node) + 21" font-size="17" text-anchor="middle">{{ node.total }}</text>
      <text class="fig-soft" :x="nodeX(node)" :y="nodeY(node) + 38" font-size="12" text-anchor="middle">{{ stretch(node) }}</text>
    </g>

    <g v-for="(item, index) in key" :key="item.kind">
      <rect :class="shade[item.kind]" x="404" :y="6 + index * 20" width="14" height="14" />
      <text class="fig-body" x="426" :y="18 + index * 20" font-size="13">{{ item.text }}</text>
    </g>

    <text class="fig-title" x="260" y="292" font-size="16" text-anchor="middle">{{ answer }}</text>
  </svg>
</template>
