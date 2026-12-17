<script setup>
// The example tree written in level order, [8, 3, 10, 1, 6, null, 14], place
// by place, above the binary tree it describes. The children of place i are
// at places 2 × i + 1 and 2 × i + 2, so the null at place 5 is 10's empty left place.
const values = [8, 3, 10, 1, 6, null, 14]
const cellLeft = 50
const cellWidth = 60
const radius = 22

// Where each place is drawn in the tree.
const spots = [
  { x: 260, y: 136 },
  { x: 150, y: 206 },
  { x: 370, y: 206 },
  { x: 95, y: 276 },
  { x: 205, y: 276 },
  { x: 315, y: 276 },
  { x: 425, y: 276 },
]
const links = [1, 2, 3, 4, 5, 6].map((child) => ({ child, parent: Math.floor((child - 1) / 2) }))

const description =
  'The list [8, 3, 10, 1, 6, null, 14] drawn as seven numbered places, 0 to 6: place 0 holds 8, place 1 holds 3, place 2 holds 10, ' +
  'place 3 holds 1, place 4 holds 6, place 5 holds null, and place 6 holds 14. ' +
  'Below it is the binary tree the list describes. 8 is the root node. A line marked “left” leads down to its left child, 3, and a line marked “right” leads down to its right child, 10. ' +
  '3 has two children, 1 and 6. 10 has an empty left place, drawn as a dashed circle marked null, and a right child, 14. ' +
  'A note at the bottom says: children of place i are at 2 × i + 1 and 2 × i + 2.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 340" role="img" :aria-label="description">
    <g v-for="(value, index) in values" :key="`cell-${index}`">
      <text class="fig-soft" :x="cellLeft + index * cellWidth + cellWidth / 2" y="22" font-size="13" text-anchor="middle">{{ index }}</text>
      <rect :class="value === null ? 'fig-sunk' : 'fig-sheet'" :x="cellLeft + index * cellWidth" y="30" :width="cellWidth" height="42" />
      <text
        :class="value === null ? 'fig-body' : 'fig-title'"
        :x="cellLeft + index * cellWidth + cellWidth / 2"
        y="58"
        :font-size="value === null ? 14 : 18"
        text-anchor="middle"
      >
        {{ value === null ? 'null' : value }}
      </text>
    </g>

    <line
      v-for="link in links"
      :key="`link-${link.child}`"
      class="fig-line-thin"
      :x1="spots[link.parent].x"
      :y1="spots[link.parent].y + radius"
      :x2="spots[link.child].x"
      :y2="spots[link.child].y - radius"
      :stroke-dasharray="values[link.child] === null ? '6 5' : undefined"
    />
    <text class="fig-note" x="196" y="166" font-size="15" text-anchor="end">left</text>
    <text class="fig-note" x="324" y="166" font-size="15">right</text>

    <g v-for="(value, index) in values" :key="`node-${index}`">
      <circle
        :class="value === null ? 'fig-line-thin' : 'fig-sheet'"
        :cx="spots[index].x"
        :cy="spots[index].y"
        :r="radius"
        :stroke-dasharray="value === null ? '6 5' : undefined"
      />
      <text
        :class="value === null ? 'fig-body' : 'fig-title'"
        :x="spots[index].x"
        :y="spots[index].y + (value === null ? 5 : 7)"
        :font-size="value === null ? 13 : 18"
        text-anchor="middle"
      >
        {{ value === null ? 'null' : value }}
      </text>
    </g>

    <text class="fig-note" x="260" y="328" font-size="15" text-anchor="middle">children of place i are at 2 × i + 1 and 2 × i + 2</text>
  </svg>
</template>
