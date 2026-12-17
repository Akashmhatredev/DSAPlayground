<script setup>
// Two 4 × 4 boards. Left: queens in rows 0 and 1 leave no safe square in row 2,
// a dead end. Right: one of the two ways of placing all four queens.
const boards = [
  { x: 24, queens: [0, 2], crossed: [0, 1, 2, 3], title: 'dead end: row 2 has no safe square' },
  { x: 284, queens: [1, 3, 0, 2], crossed: [], title: 'an answer: 1 3 0 2' },
]
const size = 46
const top = 30

const queenPath = (x, y) => `M${x + 9} ${y + 16} l7 7 l7 -11 l7 11 l7 -7 l-3 17 h-22 z`

const description =
  'Two 4 by 4 chessboards. On the left, a queen in row 0, column 0 and a queen in row 1, column 2. ' +
  'Every square in row 2 is crossed out, because each is in the same column or on the same diagonal as one of them: a dead end, labelled: row 2 has no safe square. So the queen in row 1 must move. ' +
  'On the right, an answer: queens in row 0 column 1, row 1 column 3, row 2 column 0 and row 3 column 2, labelled 1 3 0 2. No two share a row, a column or a diagonal.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <g v-for="board in boards" :key="board.x">
      <g v-for="row in 4" :key="row">
        <g v-for="column in 4" :key="column">
          <rect
            :class="(row + column) % 2 === 0 ? 'fig-sheet' : 'fig-sunk'"
            :x="board.x + (column - 1) * size"
            :y="top + (row - 1) * size"
            :width="size"
            :height="size"
          />
          <path
            v-if="row - 1 === 2 && board.crossed.includes(column - 1)"
            class="fig-pen"
            :d="`M${board.x + (column - 1) * size + 10} ${top + (row - 1) * size + 36} L${board.x + (column - 1) * size + 36} ${top + (row - 1) * size + 10}`"
          />
          <path v-if="board.queens[row - 1] === column - 1" class="fig-active" :d="queenPath(board.x + (column - 1) * size, top + (row - 1) * size)" />
        </g>
      </g>
      <text class="fig-body" :x="board.x + 92" y="246" font-size="14" text-anchor="middle">{{ board.title }}</text>
    </g>
  </svg>
</template>
