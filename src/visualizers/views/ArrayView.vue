<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { listInWords } from '@/utils/words'
import { canAnimate, loadGsap, loadedGsap } from '../motion'
import { formatValue } from '../trace'

const props = defineProps({
  /**
   * A step's array: { name, cells: [{ index, value, state }], pointers: [{ name, index }],
   * capacity, moves: [{ from, to }], outside, window, totals }. See trace.js.
   */
  array: { type: Object, required: true },
})

const root = ref(null)

// What each state is called when the picture is put into words.
const words = { active: 'being looked at', compared: 'being compared', changed: 'just changed', done: 'done', discarded: 'ruled out' }

const capacity = computed(() => Math.max(props.array.capacity ?? 0, props.array.cells.length))
const moves = computed(() => props.array.moves ?? [])
const outside = computed(() => props.array.outside ?? null)

// Every place drawn, in order: the cells that hold values, then the empty
// places the storage still has room for.
const places = computed(() => {
  const filled = props.array.cells.map((cell) => ({ ...cell, empty: false }))
  const empty = Array.from({ length: capacity.value - filled.length }, (unused, offset) => ({
    index: filled.length + offset,
    value: undefined,
    state: 'idle',
    empty: true,
  }))
  return [...filled, ...empty]
})

const movedFrom = (index) => moves.value.find((move) => move.to === index)?.from

// A window is a bracket over a stretch of cells. Running totals are a second
// row with one more entry than the cells, each drawn on the boundary before the
// cell of the same number, so every cell is given the same width.
const bracket = computed(() => props.array.window ?? null)
const totals = computed(() => props.array.totals ?? null)
const inWindow = (index) => bracket.value !== null && index >= bracket.value.from && index <= bracket.value.to
const windowClasses = (index) =>
  inWindow(index) ? ['in-window', { 'window-start': index === bracket.value.from, 'window-end': index === bracket.value.to }] : []
const widest = computed(() =>
  Math.max(2, ...props.array.cells.map((cell) => formatValue(cell.value).length), ...(totals.value?.cells ?? []).map((cell) => formatValue(cell.value).length)),
)
const sizing = computed(() => (totals.value ? { '--cell-width': `max(var(--size-control), calc(${widest.value}ch + 1.25rem))` } : {}))
const pointersAt = (index) => props.array.pointers.filter((pointer) => pointer.index === index)

// A position that was asked for and does not exist is drawn as a dashed ghost,
// before the first place when it is negative, after the last when it is too big.
const ghost = computed(() => {
  if (outside.value === null) return null
  return { index: outside.value, before: outside.value < 0, gap: outside.value > capacity.value }
})

// The picture is one image to a screen reader. This says everything it shows.
const description = computed(() => {
  const { name, cells } = props.array
  const parts = []

  if (cells.length === 0) parts.push(`The list ${name} is empty.`)
  else {
    const items = cells.map((cell) => {
      const from = movedFrom(cell.index)
      const notes = [
        words[cell.state],
        from === undefined ? null : `just copied from position ${from}`,
        ...pointersAt(cell.index).map((pointer) => `${pointer.name} points here`),
      ].filter(Boolean)
      return `position ${cell.index} holds ${formatValue(cell.value)}${notes.length ? ` (${notes.join(', ')})` : ''}`
    })
    parts.push(`The list ${name}: ${items.join('; ')}.`)
  }

  const empty = places.value.filter((place) => place.empty)
  if (empty.length === 1) parts.push(`Position ${empty[0].index} is an empty place, ready for one more item.`)
  if (empty.length > 1) parts.push(`Positions ${listInWords(empty.map((place) => String(place.index)))} are empty places, ready for more items.`)

  if (ghost.value) {
    const pointing = pointersAt(ghost.value.index).map((pointer) => pointer.name)
    parts.push(`Position ${ghost.value.index} was asked for, and it does not exist${pointing.length ? `: ${listInWords(pointing)} points there` : ''}.`)
  }

  if (bracket.value) {
    const { from, to, label } = bracket.value
    parts.push(to < from ? `The ${label} is empty, before position ${from}.` : from === to ? `The ${label} covers position ${from}.` : `The ${label} covers positions ${from} to ${to}.`)
  }
  if (totals.value) {
    const entries = totals.value.cells.map((cell) => `${formatValue(cell.value)}${words[cell.state] ? ` (${words[cell.state]})` : ''}`)
    parts.push(`Running totals ${totals.value.name}, one on each boundary from before position 0 to after the last: ${entries.join(', ')}.`)
  }
  return parts.join(' ')
})

// Movement between steps. It is worked out from the step alone: a value that
// has just been copied slides in from the place it came from, a cell that has
// just changed pops, and a pointer slides from where it was to where it is.
let before = new Map()

function positions(selector, key) {
  const found = new Map()
  for (const element of root.value?.querySelectorAll(selector) ?? []) found.set(element.dataset[key], element.getBoundingClientRect().left)
  return found
}

watch(
  () => props.array,
  async () => {
    if (!canAnimate()) return
    const gsap = await loadGsap()
    const from = before
    await nextTick()
    if (!root.value) return

    const boxes = positions('[data-place]', 'place')
    for (const move of moves.value) {
      const target = root.value.querySelector(`[data-place="${move.to}"] .cell-box`)
      const source = boxes.get(String(move.from))
      const destination = boxes.get(String(move.to))
      if (target && source !== undefined && destination !== undefined) {
        gsap.fromTo(target, { x: source - destination }, { x: 0, duration: 0.4, ease: 'steps(6)', overwrite: true })
      }
    }

    const moved = new Set(moves.value.map((move) => String(move.to)))
    for (const element of root.value.querySelectorAll('.cell.is-changed, .cell.is-active')) {
      if (moved.has(element.dataset.place)) continue
      gsap.fromTo(element.querySelector('.cell-box'), { scale: 1.18 }, { scale: 1, duration: 0.32, ease: 'steps(4)', overwrite: true })
    }

    const now = positions('[data-pointer]', 'pointer')
    for (const element of root.value.querySelectorAll('[data-pointer]')) {
      const was = from.get(element.dataset.pointer)
      const is = now.get(element.dataset.pointer)
      if (was !== undefined && was !== is) gsap.fromTo(element, { x: was - is }, { x: 0, duration: 0.32, ease: 'steps(5)', overwrite: true })
    }
    before = now
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})
</script>

<template>
  <div ref="root" class="array">
    <p class="array-name label">{{ array.name }}</p>

    <!-- A long list scrolls inside its own box, which can be scrolled with the keyboard. -->
    <div class="array-scroll" tabindex="0" role="region" :aria-label="`The list ${array.name}`">
      <div class="array-picture" :class="{ 'has-totals': totals }" :style="sizing" role="img" :aria-label="description">
        <p v-if="places.length === 0 && !ghost" class="array-empty mono">empty: no items</p>

        <ol v-else class="cells" :class="{ 'has-window': bracket }">
          <li v-if="ghost && ghost.before" class="cell is-outside" :data-place="ghost.index">
            <span class="cell-box">?</span>
            <span class="cell-index mono">{{ ghost.index }}</span>
            <span class="cell-pointers">
              <span v-for="pointer in pointersAt(ghost.index)" :key="pointer.name" class="cell-pointer label" :data-pointer="pointer.name">
                {{ pointer.name }}
              </span>
            </span>
          </li>

          <li
            v-for="place in places"
            :key="place.index"
            class="cell"
            :class="[`is-${place.state}`, { 'is-empty': place.empty, 'is-moved': movedFrom(place.index) !== undefined }, ...windowClasses(place.index)]"
            :data-place="place.index"
          >
            <span v-if="bracket" class="cell-bracket mono" aria-hidden="true"><span v-if="place.index === bracket.from" class="bracket-label">{{ bracket.label }}</span></span>
            <span class="cell-move mono" aria-hidden="true">
              <template v-if="movedFrom(place.index) !== undefined">
                {{ movedFrom(place.index) < place.index ? '→' : '←' }} from {{ movedFrom(place.index) }}
              </template>
            </span>
            <span class="cell-box">{{ place.empty ? '' : formatValue(place.value) }}</span>
            <span class="cell-index mono">{{ place.index }}</span>
            <span class="cell-pointers">
              <span v-for="pointer in pointersAt(place.index)" :key="pointer.name" class="cell-pointer label" :data-pointer="pointer.name">
                {{ pointer.name }}
              </span>
            </span>
          </li>

          <li v-if="ghost && ghost.gap" class="cell-gap mono" aria-hidden="true">…</li>
          <li v-if="ghost && !ghost.before" class="cell is-outside" :data-place="ghost.index">
            <span class="cell-move mono" aria-hidden="true"></span>
            <span class="cell-box">?</span>
            <span class="cell-index mono">{{ ghost.index }}</span>
            <span class="cell-pointers">
              <span v-for="pointer in pointersAt(ghost.index)" :key="pointer.name" class="cell-pointer label" :data-pointer="pointer.name">
                {{ pointer.name }}
              </span>
            </span>
          </li>
        </ol>

        <template v-if="totals">
          <p class="totals-name label" aria-hidden="true">{{ totals.name }}: running totals, on the boundaries</p>
          <ol class="totals" aria-hidden="true">
            <li v-for="cell in totals.cells" :key="cell.index" class="total" :class="`is-${cell.state}`">
              <span class="total-box mono">{{ formatValue(cell.value) }}</span>
              <span class="cell-index mono">{{ cell.index }}</span>
            </li>
          </ol>
        </template>
      </div>
    </div>

    <p v-if="ghost" class="array-outside mono">no position {{ ghost.index }}</p>
  </div>
</template>

<style scoped>
.array-name {
  margin: 0 0 var(--space-2);
  color: var(--text-soft);
}

.array-scroll {
  position: relative;
  max-inline-size: 100%;
  overflow-x: auto;
  /* Room for the hard shadow of a cell that has just changed. */
  padding-block-end: var(--space-1);
}

.array-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.array-empty {
  margin: 0;
  padding: var(--space-4);
  border: var(--border-dashed);
  color: var(--text-soft);
}

/* One row, never wrapped: a long list scrolls instead, so positions stay in a line. */
.cells {
  display: flex;
  flex-wrap: nowrap;
  gap: var(--space-2);
  inline-size: max-content;
  margin: 0;
  padding: 0;
  list-style: none;
}

.cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  margin: 0;
  min-inline-size: var(--size-control);
}

/* Room above every cell for the note that a value has just moved in. */
.cell-move {
  min-block-size: var(--space-4);
  color: var(--text-accent);
  font-size: var(--font-size-xs);
  font-weight: var(--weight-bold);
  white-space: nowrap;
}

.cell-box {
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

/* The same colours mean the same things in every visualizer. */
.is-active .cell-box {
  background: var(--viz-active);
  color: var(--viz-on-active);
}

.is-compared .cell-box {
  background: var(--viz-compare);
  color: var(--viz-on-compare);
}

.is-changed .cell-box {
  box-shadow: var(--shadow-sm);
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.is-done .cell-box {
  background: var(--viz-done);
  color: var(--viz-on-done);
}

/* A position that has been ruled out, such as the half a search no longer needs: crossed through. */
.is-discarded .cell-box {
  position: relative;
  border-style: dashed;
  background: var(--viz-discarded);
  color: var(--viz-on-discarded);
}

.is-discarded .cell-box::after {
  position: absolute;
  inset-block-start: 50%;
  inset-inline: 0;
  border-block-start: var(--border);
  rotate: -40deg;
  content: '';
}

.is-discarded .cell-index {
  color: var(--text-soft);
}

/* A place the storage has room for, holding nothing yet. */
.is-empty .cell-box {
  border-style: dashed;
  background: transparent;
}

/* A position that does not exist. */
.is-outside .cell-box {
  border-style: dashed;
  border-color: var(--text-danger);
  background: transparent;
  color: var(--text-danger);
}

.is-outside .cell-index {
  color: var(--text-danger);
}

.cell-gap {
  align-self: center;
  color: var(--text-soft);
}

.cell-index {
  color: var(--text-soft);
}

/* Room for a pointer under every cell, so the row does not jump as it moves. */
.cell-pointers {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  min-block-size: var(--space-5);
}

.cell-pointer {
  padding: 0 var(--space-1);
  border: var(--border-light);
  background: var(--surface-inverse);
  color: var(--text-inverse);
  white-space: nowrap;
}

/* A window: a bracket over the cells it covers, with its name over the first. */
.cell-bracket {
  position: relative;
  align-self: stretch;
  min-block-size: var(--space-4);
  /* Every strip has the line's thickness, drawn only inside the window, so all the boxes stay level. */
  border-block-start: var(--border-base) solid transparent;
  color: var(--text-accent);
  font-size: var(--font-size-xs);
  font-weight: var(--weight-bold);
  white-space: nowrap;
}

.in-window .cell-bracket {
  border-block-start: var(--border-base) solid var(--text-accent);
}

/* The line carries on across the gap to the next cell in the window. */
.in-window:not(.window-end) .cell-bracket {
  margin-inline-end: calc(-1 * var(--space-2));
}

.window-start .cell-bracket {
  border-inline-start: var(--border-base) solid var(--text-accent);
}

/* The window's name sits over its first box without widening it. */
.bracket-label {
  position: absolute;
  inset-block-start: var(--space-1);
  inset-inline-start: var(--space-1);
  white-space: nowrap;
}

.window-end .cell-bracket {
  border-inline-end: var(--border-base) solid var(--text-accent);
}

.in-window .cell-box {
  outline: var(--border-thin) dashed var(--text-accent);
  outline-offset: 2px;
}

/* With running totals, every cell has the same width, and the cells start half a place in, so each total sits on a boundary. */
.has-totals .cell,
.has-totals .cell-box,
.total,
.total-box {
  inline-size: var(--cell-width);
  min-inline-size: var(--cell-width);
}

.has-totals .cells {
  padding-inline-start: calc((var(--cell-width) + var(--space-2)) / 2);
}

.totals-name {
  margin: var(--space-3) 0 var(--space-1);
  color: var(--text-soft);
}

.totals {
  display: flex;
  flex-wrap: nowrap;
  gap: var(--space-2);
  inline-size: max-content;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* margin: 0 undoes the space the site puts between list items, which would push every box after the first down. */
.total {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
}

.total-box {
  display: grid;
  place-items: center;
  min-block-size: 2.25rem;
  border: var(--border-light);
  border-style: dashed;
  background: var(--surface-raised);
  font-weight: var(--weight-bold);
}

.total.is-active .total-box {
  border-style: solid;
  background: var(--viz-active);
  color: var(--viz-on-active);
}

.total.is-changed .total-box {
  border-style: solid;
  box-shadow: var(--shadow-sm);
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.total.is-done .total-box {
  border-style: solid;
  background: var(--viz-done);
  color: var(--viz-on-done);
}

.array-outside {
  margin: var(--space-2) 0 0;
  color: var(--text-danger);
  font-size: var(--font-size-sm);
  font-weight: var(--weight-bold);
}
</style>
