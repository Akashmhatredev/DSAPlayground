<script setup>
// The getting-dressed rules in a working order: the six pieces of clothing in
// a row, as Kahn's algorithm orders them, with each rule drawn as an arrow
// above the row. Every arrow points to the right.
const pieces = [
  { letter: 'A', name: 'underwear' },
  { letter: 'B', name: 'shirt' },
  { letter: 'D', name: 'socks' },
  { letter: 'C', name: 'trousers' },
  { letter: 'F', name: 'jacket' },
  { letter: 'E', name: 'shoes' },
]
const width = 76
const gap = 8
const top = 168
const height = 46
const centre = (index) => 14 + index * (width + gap) + width / 2

// Each rule: from the piece at position `from` to the piece at position `to`,
// leaving and arriving a little off centre, and curving to its own height,
// so that arrows do not meet.
const rules = [
  { from: 0, to: 3, out: 0, into: -16, lift: 96 },
  { from: 1, to: 3, out: 6, into: -4, lift: 60 },
  { from: 1, to: 4, out: 18, into: -6, lift: 136 },
  { from: 2, to: 5, out: 6, into: -16, lift: 112 },
  { from: 3, to: 5, out: 10, into: -4, lift: 68 },
]

function arc({ from, to, out, into, lift }) {
  const x1 = centre(from) + out
  const x2 = centre(to) + into
  const y = top
  const cx = (x1 + x2) / 2
  const cy = y - lift
  // The arrowhead follows the curve's direction where it arrives.
  const dx = x2 - cx
  const dy = y - cy
  const length = Math.hypot(dx, dy)
  const ux = dx / length
  const uy = dy / length
  const back = 11
  const wide = 6
  const head = `M${x2 - ux * back - uy * wide} ${y - uy * back + ux * wide} L${x2} ${y} L${x2 - ux * back + uy * wide} ${y - uy * back - ux * wide}`
  return `M${x1} ${y} Q${cx} ${cy} ${x2} ${y} ${head}`
}

const description =
  'Six pieces of clothing in a row, in a working order from left to right: underwear (A), shirt (B), socks (D), trousers (C), jacket (F) and shoes (E). ' +
  'Curved arrows above the row show the five rules: underwear before trousers, shirt before trousers, shirt before jacket, socks before shoes and trousers before shoes. ' +
  'Every arrow points to the right. A note under the row says “every link points forward”.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <path v-for="rule in rules" :key="`rule-${rule.from}-${rule.to}`" class="fig-line-thin" :d="arc(rule)" />
    <g v-for="(piece, index) in pieces" :key="piece.letter">
      <rect class="fig-sheet" :x="14 + index * (width + gap)" :y="top" :width="width" :height="height" />
      <text class="fig-body" :x="centre(index)" :y="top + 20" font-size="12" text-anchor="middle">{{ piece.name }}</text>
      <text class="fig-title" :x="centre(index)" :y="top + 39" font-size="15" text-anchor="middle">{{ piece.letter }}</text>
    </g>
    <text class="fig-note" x="260" y="262" font-size="16" text-anchor="middle">every link points forward</text>
  </svg>
</template>
