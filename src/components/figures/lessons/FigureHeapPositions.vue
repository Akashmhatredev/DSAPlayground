<script setup>
// The min-heap [1, 3, 2, 7, 5, 9] drawn twice from the same positions: as a
// tree, numbered level by level, and as an array. Position 1 and its children
// at 2 × 1 + 1 and 2 × 1 + 2 are marked in both.
const values = [1, 3, 2, 7, 5, 9]
const spots = [
  { x: 280, y: 42 },
  { x: 170, y: 112 },
  { x: 390, y: 112 },
  { x: 115, y: 182 },
  { x: 225, y: 182 },
  { x: 335, y: 182 },
]
const marked = { 1: 'fig-active', 3: 'fig-found', 4: 'fig-found' }
const kindOf = (index) => marked[index] || 'fig-sheet'
const cellX = (index) => 94 + index * 62
const links = [1, 2, 3, 4, 5].map((child) => ({ child, parent: Math.floor((child - 1) / 2) }))

const description =
  'The min-heap [1, 3, 2, 7, 5, 9] drawn twice. Above, as a tree, each node with its position written beside it: 1 at the top is position 0; under it are 3 at position 1 and 2 at position 2; under 3 are 7 at position 3 and 5 at position 4; under 2 is 9 at position 5. ' +
  'Below, the same values as an array, with the positions 0 to 5 under the cells. ' +
  'The value 3 at position 1 is shaded in both pictures, and so are its children, 7 and 5, at positions 3 and 4. ' +
  'Two arrows under the array go from position 1 to its children, marked 2 × 1 + 1 = 3 and 2 × 1 + 2 = 4. ' +
  'A line at the bottom reads: children of i at 2i + 1 and 2i + 2, parent at ⌊(i − 1) ÷ 2⌋.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 400" role="img" :aria-label="description">
    <line
      v-for="link in links"
      :key="`link-${link.child}`"
      class="fig-line-thin"
      :x1="spots[link.parent].x"
      :y1="spots[link.parent].y"
      :x2="spots[link.child].x"
      :y2="spots[link.child].y"
    />
    <g v-for="(value, index) in values" :key="`node-${index}`">
      <circle :class="kindOf(index)" :cx="spots[index].x" :cy="spots[index].y" r="22" />
      <text class="fig-title" :x="spots[index].x" :y="spots[index].y + 7" font-size="19" text-anchor="middle">{{ value }}</text>
      <text class="fig-soft" :x="spots[index].x + 27" :y="spots[index].y - 16" font-size="13">[{{ index }}]</text>
    </g>

    <g v-for="(value, index) in values" :key="`cell-${index}`">
      <rect :class="kindOf(index)" :x="cellX(index)" y="236" width="58" height="44" />
      <text class="fig-title" :x="cellX(index) + 29" y="265" font-size="19" text-anchor="middle">{{ value }}</text>
      <text class="fig-soft" :x="cellX(index) + 29" y="300" font-size="13" text-anchor="middle">{{ index }}</text>
    </g>

    <path class="fig-pen" d="M185 308 q62 34 124 0" />
    <path class="fig-pen" d="M299 304 l10 4 l-6 9" />
    <path class="fig-pen" d="M185 308 q93 56 186 0" />
    <path class="fig-pen" d="M361 304 l10 4 l-6 9" />
    <text class="fig-note" x="160" y="342" font-size="14" text-anchor="middle">2 × 1 + 1 = 3</text>
    <text class="fig-note" x="452" y="336" font-size="14" text-anchor="middle">2 × 1 + 2 = 4</text>

    <text class="fig-body" x="280" y="386" font-size="15" text-anchor="middle">children of i at 2i + 1 and 2i + 2, parent at ⌊(i − 1) ÷ 2⌋</text>
  </svg>
</template>
