<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { canAnimate, loadGsap, loadedGsap } from '../motion'
import { formatValue } from '../trace'

// A two-dimensional array, drawn as rows of numbered places, with the row
// number down the side and the column number along the top, or their names
// when the grid gives them (the nodes of a graph, for a table of distances).
// Infinity, the distance before any way has been found, is written ∞.
const props = defineProps({
  /** A step's grid: { name, rows: [[{ value, state }]], pointers: [{ name, row, column }], rowNames?, columnNames? }. See trace.js. */
  grid: { type: Object, required: true },
})

const root = ref(null)
const words = { active: 'being looked at', compared: 'being compared', changed: 'just changed', done: 'done' }

const columns = computed(() => Math.max(0, ...props.grid.rows.map((row) => row.length)))
const rowName = (r) => props.grid.rowNames?.[r] ?? r
const columnName = (c) => props.grid.columnNames?.[c] ?? c
const cellText = (value) => (value === Infinity ? '∞' : value === -Infinity ? '−∞' : formatValue(value))
const cellSaid = (value) => (value === Infinity ? 'infinity' : value === -Infinity ? 'minus infinity' : formatValue(value))
const rowPointers = (row) => props.grid.pointers.filter((pointer) => pointer.row === row && pointer.column === null)
const columnPointers = (column) => props.grid.pointers.filter((pointer) => pointer.column === column && pointer.row === null)
const cellPointers = (row, column) => props.grid.pointers.filter((pointer) => pointer.row === row && pointer.column === column)

const description = computed(() => {
  const { name, rows, pointers } = props.grid
  if (rows.length === 0) return `The grid ${name} is empty.`

  const lines = rows.map((row, r) => {
    const cells = row.map((cell, c) => {
      const notes = [words[cell.state], ...cellPointers(r, c).map((pointer) => `${pointer.name} points here`)].filter(Boolean)
      return `${props.grid.columnNames ? `${columnName(c)} ` : ''}${cellSaid(cell.value)}${notes.length ? ` (${notes.join(', ')})` : ''}`
    })
    return `row ${rowName(r)}: ${cells.join(', ')}`
  })
  const marks = pointers
    .filter((pointer) => pointer.row === null || pointer.column === null)
    .map((pointer) => (pointer.row === null ? `${pointer.name} marks column ${pointer.column}` : `${pointer.name} marks row ${pointer.row}`))

  return `The grid ${name} has ${rows.length} ${rows.length === 1 ? 'row' : 'rows'} of ${columns.value}. ${lines.join('; ')}.${marks.length ? ` ${marks.join('. ')}.` : ''}`
})

watch(
  () => props.grid,
  async () => {
    if (!canAnimate()) return
    const gsap = await loadGsap()
    await nextTick()
    for (const element of root.value?.querySelectorAll('.grid-cell.is-changed .grid-box, .grid-cell.is-active .grid-box') ?? []) {
      gsap.fromTo(element, { scale: 1.15 }, { scale: 1, duration: 0.3, ease: 'steps(4)', overwrite: true })
    }
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})
</script>

<template>
  <div ref="root" class="grid">
    <p class="grid-name label">{{ grid.name }}</p>

    <div class="grid-scroll" tabindex="0" role="region" :aria-label="`The grid ${grid.name}`">
      <div class="grid-picture" role="img" :aria-label="description">
        <p v-if="grid.rows.length === 0" class="grid-empty mono">empty: no rows</p>

        <div v-else class="grid-table" :style="{ '--columns': columns }">
          <!-- The corner, then a number above each column. -->
          <span class="grid-corner"></span>
          <span v-for="column in columns" :key="`head-${column}`" class="grid-head mono">
            <span v-for="pointer in columnPointers(column - 1)" :key="pointer.name" class="grid-pointer label">{{ pointer.name }}</span>
            {{ ' ' }}
            <span>{{ columnName(column - 1) }}</span>
          </span>

          <template v-for="(row, r) in grid.rows" :key="`row-${r}`">
            <span class="grid-side mono">
              <span v-for="pointer in rowPointers(r)" :key="pointer.name" class="grid-pointer label">{{ pointer.name }}</span>
              {{ ' ' }}
              <span>{{ rowName(r) }}</span>
            </span>
            <span v-for="(cell, c) in row" :key="`cell-${r}-${c}`" class="grid-cell" :class="`is-${cell.state}`">
              <span class="grid-box">{{ cellText(cell.value) }}</span>
              <span v-for="pointer in cellPointers(r, c)" :key="pointer.name" class="grid-pointer label">{{ pointer.name }}</span>
            </span>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.grid-name {
  margin: 0 0 var(--space-2);
  color: var(--text-soft);
}

.grid-scroll {
  position: relative;
  max-inline-size: 100%;
  overflow-x: auto;
  padding-block-end: var(--space-1);
}

.grid-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.grid-empty {
  margin: 0;
  padding: var(--space-4);
  border: var(--border-dashed);
  color: var(--text-soft);
}

.grid-table {
  display: grid;
  grid-template-columns: auto repeat(var(--columns), minmax(var(--size-control), auto));
  gap: var(--space-2);
  inline-size: max-content;
  align-items: center;
}

.grid-head,
.grid-side {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  color: var(--text-soft);
}

.grid-head {
  flex-direction: column;
}

.grid-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
}

.grid-box {
  display: grid;
  place-items: center;
  min-inline-size: var(--size-control);
  min-block-size: var(--size-control);
  padding: var(--space-1) var(--space-2);
  border: var(--border);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
  font-family: var(--font-mono);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
}

.is-active .grid-box {
  background: var(--viz-active);
  color: var(--viz-on-active);
}

.is-compared .grid-box {
  background: var(--viz-compare);
  color: var(--viz-on-compare);
}

.is-changed .grid-box {
  box-shadow: var(--shadow-sm);
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.is-done .grid-box {
  background: var(--viz-done);
  color: var(--viz-on-done);
}

.grid-pointer {
  padding: 0 var(--space-1);
  border: var(--border-light);
  background: var(--surface-inverse);
  color: var(--text-inverse);
  white-space: nowrap;
}
</style>
