<script setup>
import { computed } from 'vue'

// A board of squares: a maze to find a way through, or a chessboard to put
// queens on. Every square says what it holds and what is happening to it in a
// mark that is not only a colour: walls are solid, queens are drawn, the
// square being tried is outlined, the path is dotted, and squares ruled out
// are crossed.
const props = defineProps({
  /** A step's board: { name, checkered, cells: [[{ mark, state }]] }. See trace.js. */
  board: { type: Object, required: true },
})

const markWords = { wall: 'wall', start: 'start', exit: 'exit', queen: 'queen' }
const stateWords = { current: 'being tried', attacked: 'under attack', dead: 'ruled out', path: 'on the path' }
const letters = { start: 'S', exit: 'E' }

const columns = computed(() => props.board.cells[0]?.length ?? 0)

const description = computed(() => {
  const { name, cells } = props.board
  const notes = []
  cells.forEach((row, r) =>
    row.forEach((cell, c) => {
      const parts = [markWords[cell.mark], stateWords[cell.state]].filter(Boolean)
      if (parts.length > 0 && cell.mark !== 'wall') notes.push(`row ${r} column ${c}: ${parts.join(', ')}`)
    }),
  )
  const walls = cells.flat().filter((cell) => cell.mark === 'wall').length
  return `${name}: ${cells.length} rows of ${columns.value} squares${walls ? `, ${walls} of them walls` : ''}. ${notes.length ? `${notes.join('; ')}.` : 'Every square is empty.'}`
})
</script>

<template>
  <div class="board">
    <p class="board-name label">{{ board.name }}</p>

    <div class="board-scroll" tabindex="0" role="region" :aria-label="board.name">
      <div class="board-picture" role="img" :aria-label="description" :style="{ '--columns': columns }">
        <span class="board-corner"></span>
        <span v-for="column in columns" :key="`head-${column}`" class="board-head mono">{{ column - 1 }}</span>
        <template v-for="(row, r) in board.cells" :key="`row-${r}`">
          <span class="board-side mono">{{ r }}</span>
          <span
            v-for="(cell, c) in row"
            :key="`cell-${r}-${c}`"
            class="square"
            :class="[`mark-${cell.mark || 'none'}`, `is-${cell.state}`, { 'is-dark': board.checkered && (r + c) % 2 === 1 }]"
          >
            <svg v-if="cell.mark === 'queen'" class="square-queen" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 8l4 4 5-7 5 7 4-4-2 11H5zM5 20h14" />
            </svg>
            <span v-else-if="letters[cell.mark]" class="square-letter">{{ letters[cell.mark] }}</span>
            <span v-else-if="cell.state === 'path'" class="square-dot" aria-hidden="true"></span>
          </span>
        </template>
      </div>
    </div>

    <ul class="board-key">
      <li><span class="key-swatch is-current"></span> being tried</li>
      <li><span class="key-swatch is-path"></span> on the path</li>
      <li><span class="key-swatch is-crossed"></span> ruled out</li>
    </ul>
  </div>
</template>

<style scoped>
.board {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.board-name {
  margin: 0;
  color: var(--text-soft);
}

.board-scroll {
  position: relative;
  max-inline-size: 100%;
  overflow-x: auto;
  padding-block-end: var(--space-1);
}

.board-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.board-picture {
  display: grid;
  grid-template-columns: var(--space-5) repeat(var(--columns), var(--size-control));
  grid-auto-rows: var(--size-control);
  inline-size: max-content;
}

.board-corner {
  block-size: var(--space-5);
}

.board-head,
.board-side {
  display: grid;
  place-items: center;
  color: var(--text-soft);
  font-size: var(--font-size-xs);
}

.board-head {
  align-self: end;
  block-size: var(--space-5);
}

.square {
  position: relative;
  display: grid;
  place-items: center;
  border: var(--border-thin) solid var(--line);
  margin: calc(-0.5 * var(--border-thin));
  background: var(--viz-idle);
  color: var(--viz-on-idle);
}

.square.is-dark {
  background: var(--surface-sunk);
}

.square.mark-wall {
  background: var(--surface-inverse);
}

.square.is-path {
  background: var(--viz-compare);
  color: var(--viz-on-compare);
}

.square.is-current {
  outline: var(--border-thick) solid var(--viz-active);
  outline-offset: calc(-1 * var(--border-thick));
  background: var(--viz-active);
  color: var(--viz-on-active);
}

/* Squares under attack, and squares given up, are crossed: not only a colour. */
.square.is-attacked,
.square.is-dead {
  background: var(--viz-discarded);
  color: var(--viz-on-discarded);
}

.square.is-attacked::after,
.square.is-dead::after,
.key-swatch.is-crossed::after {
  position: absolute;
  inset-inline: 15%;
  inset-block-start: 50%;
  border-block-start: var(--border-thin) solid var(--text-danger);
  rotate: -40deg;
  content: '';
}

.square-queen {
  inline-size: 70%;
  block-size: 70%;
  fill: var(--viz-active);
  stroke: var(--line);
  stroke-width: var(--border-thin);
  stroke-linejoin: miter;
}

.square.is-current .square-queen {
  fill: var(--viz-idle);
}

.square-letter {
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
}

.square-dot {
  inline-size: var(--space-2);
  block-size: var(--space-2);
  background: var(--viz-on-compare);
}

.board-key {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-4);
  margin: 0;
  padding: 0;
  color: var(--text-soft);
  font-size: var(--font-size-xs);
  list-style: none;
}

.board-key li {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.key-swatch {
  position: relative;
  display: inline-block;
  inline-size: var(--space-4);
  block-size: var(--space-4);
  border: var(--border-thin) solid var(--line);
  background: var(--viz-idle);
}

.key-swatch.is-current {
  background: var(--viz-active);
}

.key-swatch.is-path {
  background: var(--viz-compare);
}

.key-swatch.is-crossed {
  background: var(--viz-discarded);
}
</style>
