<script setup>
// The three kinds of graph from the first graph lesson, side by side, each
// with the same three nodes: friends (links both ways, plain lines), following
// (links one way, arrows) and roads with their lengths (a number on each link).
const radius = 20
const panels = [
  { title: 'undirected', note: 'friends', left: 20, arrows: false, links: [['A', 'B'], ['A', 'C'], ['B', 'C']] },
  { title: 'directed', note: 'following', left: 220, arrows: true, links: [['A', 'B'], ['A', 'C'], ['B', 'C']] },
  { title: 'weighted', note: 'road lengths', left: 420, arrows: false, links: [['A', 'B', 4], ['A', 'C', 3], ['B', 'C', 7]] },
]
const place = { A: { x: 80, y: 78 }, B: { x: 25, y: 178 }, C: { x: 135, y: 178 } }

const at = (panel, node) => ({ x: panel.left + place[node].x, y: place[node].y })

// A link drawn from the edge of one circle to the edge of the other, with an
// arrowhead at the far end when the link goes one way.
function linkShape(panel, [a, b, weight]) {
  const p = at(panel, a)
  const q = at(panel, b)
  const length = Math.hypot(q.x - p.x, q.y - p.y)
  const ux = (q.x - p.x) / length
  const uy = (q.y - p.y) / length
  const start = { x: p.x + ux * radius, y: p.y + uy * radius }
  const tip = { x: q.x - ux * radius, y: q.y - uy * radius }
  const end = panel.arrows ? { x: tip.x - ux * 10, y: tip.y - uy * 10 } : tip
  const head = `M${tip.x} ${tip.y} L${tip.x - ux * 14 - uy * 7} ${tip.y - uy * 14 + ux * 7} L${tip.x - ux * 14 + uy * 7} ${tip.y - uy * 14 - ux * 7} Z`
  // The weight sits beside the middle of the link, on the outside of the triangle.
  const middle = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }
  const centre = { x: panel.left + 80, y: 145 }
  const away = Math.hypot(middle.x - centre.x, middle.y - centre.y) || 1
  const label = { x: middle.x + ((middle.x - centre.x) / away) * 18, y: middle.y + ((middle.y - centre.y) / away) * 18 + 6 }
  return { key: `${a}${b}`, start, end, head, weight, label }
}

const drawn = panels.map((panel) => ({ ...panel, shapes: panel.links.map((link) => linkShape(panel, link)), nodes: ['A', 'B', 'C'].map((node) => ({ node, ...at(panel, node) })) }))

const description =
  'Three small graphs side by side, each with the same three nodes, A, B and C. ' +
  'On the left, an undirected graph, labelled friends: plain lines join A and B, A and C, and B and C, and each line goes both ways. ' +
  'In the middle, a directed graph, labelled following: arrows lead from A to B, from A to C and from B to C, and each arrow goes one way only. ' +
  'On the right, a weighted graph, labelled road lengths: a line joins A and B with the number 4 beside it, A and C with 3, and B and C with 7.'
</script>

<template>
  <svg class="figure" viewBox="0 0 600 250" role="img" :aria-label="description">
    <g v-for="panel in drawn" :key="panel.title">
      <text class="fig-title" :x="panel.left + 80" y="30" font-size="18" text-anchor="middle">{{ panel.title }}</text>
      <g v-for="shape in panel.shapes" :key="shape.key">
        <line class="fig-line" :x1="shape.start.x" :y1="shape.start.y" :x2="shape.end.x" :y2="shape.end.y" />
        <path v-if="panel.arrows" class="fig-ink" :d="shape.head" />
        <text v-if="shape.weight !== undefined" class="fig-title" :x="shape.label.x" :y="shape.label.y" font-size="17" text-anchor="middle">{{ shape.weight }}</text>
      </g>
      <g v-for="item in panel.nodes" :key="item.node">
        <circle class="fig-sheet" :cx="item.x" :cy="item.y" :r="radius" />
        <text class="fig-title" :x="item.x" :y="item.y + 6" font-size="17" text-anchor="middle">{{ item.node }}</text>
      </g>
      <text class="fig-note" :x="panel.left + 80" y="236" font-size="16" text-anchor="middle">{{ panel.note }}</text>
    </g>
  </svg>
</template>
