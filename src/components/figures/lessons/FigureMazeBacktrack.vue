<script setup>
// The lesson's maze after the search: walls, the four squares given up as
// dead ends (crossed), and the way out that was found (shaded and numbered).
const maze = [
  [0, 0, 0, 0],
  [0, 1, 1, 0],
  [0, 0, 1, 1],
  [1, 0, 0, 0],
]
const dead = ['0,1', '0,2', '0,3', '1,3']
const path = ['0,0', '1,0', '2,0', '2,1', '3,1', '3,2', '3,3']
const size = 56
const left = 30
const top = 28

const kind = (row, column) => {
  const key = `${row},${column}`
  if (maze[row][column] === 1) return 'fig-dark'
  if (path.includes(key)) return 'fig-active'
  if (dead.includes(key)) return 'fig-sunk'
  return 'fig-sheet'
}

const description =
  'A maze of 4 rows and 4 columns. S, the start, is the top left square and E, the way out, is the bottom right. Five squares are walls. ' +
  'Going right first, the search went along the top row and down to row 1, column 3, then found no way on. Those four squares, row 0 columns 1, 2 and 3 and row 1 column 3, are crossed out: a dead end, so the search stepped back to the start. ' +
  'The shaded squares are the way out it then found, squares 1 to 7: S, then 2, 3, 4, 5 and 6, then E, down the left side and along the bottom. A note says: dead end, step back.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <g v-for="(row, r) in maze" :key="r">
      <g v-for="(cell, c) in row" :key="c">
        <rect :class="kind(r, c)" :x="left + c * size" :y="top + r * size" :width="size" :height="size" />
        <path v-if="dead.includes(`${r},${c}`)" class="fig-pen" :d="`M${left + c * size + 10} ${top + r * size + 46} L${left + c * size + 46} ${top + r * size + 10}`" />
        <text
          v-if="path.includes(`${r},${c}`)"
          class="fig-title"
          :x="left + c * size + size / 2"
          :y="top + r * size + 35"
          font-size="18"
          text-anchor="middle"
        >
          {{ r === 0 && c === 0 ? 'S' : r === 3 && c === 3 ? 'E' : path.indexOf(`${r},${c}`) + 1 }}
        </text>
      </g>
    </g>
    <path class="fig-pen" d="M290 90 h-36" />
    <path class="fig-pen" d="M262 83 l-9 7 l9 7" />
    <text class="fig-note" x="300" y="86" font-size="15">dead end,</text>
    <text class="fig-note" x="300" y="106" font-size="15">step back</text>
    <text class="fig-body" x="300" y="228" font-size="15">shaded: the way out,</text>
    <text class="fig-body" x="300" y="248" font-size="15">squares 1 to 7</text>
  </svg>
</template>
