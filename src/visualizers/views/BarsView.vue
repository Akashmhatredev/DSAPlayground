<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { count, listInWords } from '@/utils/words'
import { canAnimate, loadGsap, loadedGsap } from '../motion'

// Values drawn as bars, for watching an array being put in order: the taller
// the bar, the bigger the value. Equal values carry a letter (5a, 5b) so that
// a learner can see whether they kept their order. A second row, under the
// bars, shows a helper array such as the one merge sort merges into.
const props = defineProps({
  /**
   * A step's bars: { name, bars: [{ index, value, tag, state }], pointers, range,
   * boundary, held, helper, largest }. See trace.js.
   */
  bars: { type: Object, required: true },
  /** The operations so far: { comparisons, swaps, writes }, or null. */
  counts: { type: Object, default: null },
})

const root = ref(null)

// What each state is called, in the key and when the picture is put into words.
const STATES = [
  { state: 'compared', word: 'compared' },
  { state: 'moved', word: 'just moved' },
  { state: 'active', word: 'being placed' },
  { state: 'pivot', word: 'the pivot' },
  { state: 'done', word: 'in its final place' },
  { state: 'muted', word: 'set aside for now' },
]
const wordFor = (state) => STATES.find((entry) => entry.state === state)?.word ?? ''

const labelOf = (item) => `${item.value}${item.tag}`
const spoken = (item) => (item.tag ? `${item.value} (copy ${item.tag})` : String(item.value))
// A bar is never shorter than a sliver, so that 0 is still something to see.
const heightOf = (value) => `${Math.max(3, Math.round((Math.max(value, 0) / props.bars.largest) * 100))}%`

const length = computed(() => props.bars.bars.length)
const pointersAt = (index) => props.bars.pointers.filter((pointer) => pointer.index === index)
const pointerPastEnd = computed(() => pointersAt(length.value))
const helperCells = computed(() => props.bars.helper?.cells ?? [])
const helperOffset = computed(() => props.bars.helper?.offset ?? 0)

// Only the states this trace uses are explained, in a fixed order.
const shownStates = computed(() => {
  const used = new Set(props.bars.bars.map((bar) => bar.state))
  return STATES.filter((entry) => used.has(entry.state))
})

const tally = computed(() =>
  props.counts
    ? [
        { label: 'Comparisons', value: props.counts.comparisons },
        { label: 'Swaps', value: props.counts.swaps },
        { label: 'Writes', value: props.counts.writes },
      ]
    : [],
)

// The picture is one image to a screen reader. This says everything it shows.
const description = computed(() => {
  const { name, bars, range, boundary, held } = props.bars
  const parts = []

  if (bars.length === 0) parts.push(`The array ${name} is empty.`)
  else {
    const items = bars.map((bar) => {
      const notes = [wordFor(bar.state), ...pointersAt(bar.index).map((pointer) => `${pointer.name} points here`)].filter(Boolean)
      return `${spoken(bar)} at position ${bar.index}${notes.length ? ` (${notes.join(', ')})` : ''}`
    })
    parts.push(`The array ${name}, drawn as bars: ${items.join('; ')}.`)
  }
  if (range) parts.push(`The part being worked on is positions ${range[0]} to ${range[1]}.`)
  if (boundary !== null) parts.push(boundary >= bars.length ? 'A dividing line stands after the last position.' : `A dividing line stands just before position ${boundary}.`)
  if (pointerPastEnd.value.length) parts.push(`${listInWords(pointerPastEnd.value.map((pointer) => pointer.name))} points just past the end.`)
  if (held) parts.push(`Held to one side, as ${held.name}: ${spoken(held)}.`)

  const helper = props.bars.helper
  if (helper) {
    const filled = helper.cells.filter((cell) => !cell.empty)
    const where = `under positions ${helper.offset} to ${helper.offset + helper.cells.length - 1}`
    parts.push(
      filled.length === 0
        ? `The array ${helper.name}, ${where}, is still empty.`
        : `The array ${helper.name}, ${where}: ${helper.cells.map((cell) => (cell.empty ? 'empty' : `${spoken(cell)}${cell.state === 'moved' ? ' (just put there)' : ''}`)).join(', ')}.`,
    )
  }
  if (props.counts) parts.push(`So far: ${count(props.counts.comparisons, 'comparison')}, ${count(props.counts.swaps, 'swap')} and ${count(props.counts.writes, 'write')}.`)
  return parts.join(' ')
})

// Movement between steps, worked out from the two steps alone. A bar that has
// just moved slides in from where the same item was in the step before: from
// another position for a swap or a shift, or up from the helper row when it
// is copied back. A value just put into the helper row drops down from its bar.
function leftOf(selector) {
  return root.value?.querySelector(selector)?.getBoundingClientRect() ?? null
}

watch(
  () => props.bars,
  async (now, before) => {
    if (!canAnimate() || !before) return
    const gsap = await loadGsap()
    await nextTick()
    if (!root.value) return

    const same = (a, b) => a && b && a.value === b.value && a.tag === b.tag
    for (const bar of now.bars) {
      if (bar.state !== 'moved') continue
      const target = root.value.querySelector(`[data-bar="${bar.index}"] .bar-body`)
      const here = leftOf(`[data-bar="${bar.index}"]`)
      if (!target || !here) continue

      // The nearest position the same item was at before, other than here.
      const sources = before.bars.filter((old) => old.index !== bar.index && same(old, bar)).sort((a, b) => Math.abs(a.index - bar.index) - Math.abs(b.index - bar.index))
      const fromHelper = before.helper?.cells.find((cell) => same(cell, bar))
      if (sources.length > 0) {
        const there = leftOf(`[data-bar="${sources[0].index}"]`)
        if (there) gsap.fromTo(target, { x: there.left - here.left }, { x: 0, duration: 0.4, ease: 'steps(6)', overwrite: true })
      } else if (fromHelper) {
        const there = leftOf(`[data-helper="${fromHelper.index}"]`)
        if (there) gsap.fromTo(target, { x: there.left - here.left, y: there.top - here.bottom }, { x: 0, y: 0, duration: 0.4, ease: 'steps(6)', overwrite: true })
      } else {
        gsap.fromTo(target, { scaleY: 0.6 }, { scaleY: 1, duration: 0.3, ease: 'steps(4)', overwrite: true, transformOrigin: 'bottom' })
      }
    }

    for (const cell of now.helper?.cells ?? []) {
      if (cell.state !== 'moved') continue
      const target = root.value.querySelector(`[data-helper="${cell.index}"] .helper-box`)
      const source = now.bars.find((bar) => same(bar, cell))
      const here = leftOf(`[data-helper="${cell.index}"]`)
      const there = source ? leftOf(`[data-bar="${source.index}"] .bar-body`) : null
      if (target && here && there) gsap.fromTo(target, { x: there.left - here.left, y: there.bottom - here.top }, { x: 0, y: 0, duration: 0.4, ease: 'steps(6)', overwrite: true })
    }
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})
</script>

<template>
  <div ref="root" class="bars" :style="{ '--count': Math.max(length, 1) }">
    <div class="bars-head">
      <p class="bars-name label">{{ bars.name }}</p>
      <dl v-if="tally.length" class="bars-tally">
        <div v-for="entry in tally" :key="entry.label" class="bars-count">
          <dt class="label">{{ entry.label }}</dt>
          {{ ' ' }}
          <dd class="mono">{{ entry.value }}</dd>
        </div>
      </dl>
    </div>

    <p v-if="bars.held" class="bars-held mono" aria-hidden="true">
      <span class="bars-held-name label">{{ bars.held.name }}</span>
      {{ ' ' }}
      <span class="bars-held-bar">{{ labelOf(bars.held) }}</span>
    </p>

    <!-- A long array scrolls inside its own box, which can be scrolled with the keyboard. -->
    <div class="bars-scroll" tabindex="0" role="region" :aria-label="`The array ${bars.name}, drawn as bars`">
      <div class="bars-picture" role="img" :aria-label="description">
        <p v-if="length === 0" class="bars-empty mono">empty: nothing to put in order</p>

        <template v-else>
          <ol class="bars-row">
            <li
              v-for="bar in bars.bars"
              :key="bar.index"
              class="bar"
              :class="[`is-${bar.state}`, { 'has-boundary': bars.boundary === bar.index, 'has-end-boundary': bars.boundary === length && bar.index === length - 1 }]"
              :data-bar="bar.index"
            >
              <span class="bar-value mono">{{ bar.value }}<span v-if="bar.tag" class="bar-tag">{{ bar.tag }}</span></span>
              <span class="bar-track">
                <span class="bar-body" :style="{ blockSize: heightOf(bar.value) }">
                  <span v-if="bar.state === 'done'" class="bar-mark" aria-hidden="true">✓</span>
                </span>
              </span>
              <span class="bar-index mono">{{ bar.index }}</span>
              <span class="bar-pointers">
                <span v-for="pointer in pointersAt(bar.index)" :key="pointer.name" class="bar-pointer label">{{ pointer.name }}</span>
                <template v-if="bar.index === length - 1">
                  <span v-for="pointer in pointerPastEnd" :key="pointer.name" class="bar-pointer bar-pointer-end label">{{ pointer.name }} →</span>
                </template>
              </span>
            </li>
          </ol>

          <div v-if="bars.helper" class="helper" :style="{ '--offset': helperOffset }">
            <p class="helper-name label">{{ bars.helper.name }}</p>
            <ol class="helper-row">
              <li
                v-for="cell in helperCells"
                :key="cell.index"
                class="helper-cell"
                :class="[`is-${cell.state}`, { 'is-empty': cell.empty }]"
                :data-helper="cell.index"
              >
                <span class="helper-box mono">{{ cell.empty ? '' : cell.value }}<span v-if="!cell.empty && cell.tag" class="bar-tag">{{ cell.tag }}</span></span>
                <span class="bar-index mono">{{ cell.index }}</span>
              </li>
            </ol>
          </div>
        </template>
      </div>
    </div>

    <ul v-if="shownStates.length" class="bars-key" aria-hidden="true">
      <li v-for="entry in shownStates" :key="entry.state" class="bars-key-item" :class="`is-${entry.state}`">
        <span class="bars-swatch"></span>
        {{ ' ' }}
        <span class="label">{{ entry.word }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.bars {
  /*
   * One width for a bar, a helper cell and the gap between them, so that the
   * helper row lines up. Bars share the width of the view, between a narrow
   * and a full-size bar; a row that would need narrower bars scrolls instead.
   */
  --bar-gap: var(--space-2);
  --bar-width: clamp(var(--space-5), calc((100cqi - (var(--count) - 1) * var(--bar-gap)) / var(--count)), var(--size-control));
  --bar-height: calc(4 * var(--size-control));

  container-type: inline-size;
  display: grid;
  gap: var(--space-3);
}

.bars-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
}

.bars-name {
  margin: 0;
  color: var(--text-soft);
}

.bars-tally {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-3);
  margin: 0;
}

.bars-count {
  display: flex;
  align-items: baseline;
  gap: var(--space-1);
}

.bars-count dt {
  color: var(--text-soft);
}

.bars-count dd {
  margin: 0;
  font-weight: var(--weight-bold);
}

.bars-held {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
}

.bars-held-name {
  color: var(--text-soft);
}

.bars-held-bar {
  padding: var(--space-1) var(--space-2);
  border: var(--border);
  box-shadow: var(--shadow-sm);
  background: var(--viz-active);
  color: var(--viz-on-active);
  font-weight: var(--weight-bold);
}

.bars-scroll {
  position: relative;
  max-inline-size: 100%;
  overflow-x: auto;
  padding-block-end: var(--space-1);
}

.bars-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.bars-picture {
  inline-size: max-content;
  min-inline-size: 100%;
}

.bars-empty {
  margin: 0;
  padding: var(--space-4);
  border: var(--border-dashed);
  color: var(--text-soft);
}

/* One row, never wrapped: positions stay in a line, and a long array scrolls. */
.bars-row,
.helper-row {
  display: flex;
  flex-wrap: nowrap;
  gap: var(--bar-gap);
  margin: 0;
  padding: 0;
  list-style: none;
}

.bar {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  inline-size: var(--bar-width);
  margin: 0;
}

.bar-value {
  font-size: var(--font-size-sm);
  font-weight: var(--weight-bold);
  white-space: nowrap;
}

.bar-tag {
  color: var(--text-accent);
  font-size: var(--font-size-xs);
}

.bar-track {
  display: flex;
  align-items: flex-end;
  inline-size: 100%;
  block-size: var(--bar-height);
  border-block-end: var(--border);
}

.bar-body {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  inline-size: 100%;
  border: var(--border);
  border-block-end: none;
  background: var(--viz-idle);
  color: var(--viz-on-idle);
}

.bar-mark {
  font-size: var(--font-size-xs);
  font-weight: var(--weight-bold);
}

/* The same colours mean the same things in every visualizer. */
.is-compared .bar-body {
  background: var(--viz-compare);
  color: var(--viz-on-compare);
}

.is-moved .bar-body {
  box-shadow: var(--shadow-sm);
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.is-active .bar-body {
  background: var(--viz-active);
  color: var(--viz-on-active);
}

.is-pivot .bar-body {
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.is-done .bar-body {
  background: var(--viz-done);
  color: var(--viz-on-done);
}

.is-muted .bar-body {
  border-style: dashed;
  background: var(--viz-discarded);
  color: var(--viz-on-discarded);
}

.is-muted .bar-value,
.is-muted .bar-index {
  color: var(--text-soft);
}

/* A dividing line, before a position or after the last one. */
.has-boundary::before,
.has-end-boundary::after {
  position: absolute;
  inset-block: 0;
  border-inline-start: var(--border-thick) dashed var(--text-accent);
  content: '';
}

.has-boundary::before {
  inset-inline-start: calc(-0.5 * var(--bar-gap) - var(--border-thin));
}

.has-end-boundary::after {
  inset-inline-end: calc(-0.5 * var(--bar-gap) - var(--border-thin));
}

.bar-index {
  color: var(--text-soft);
  font-size: var(--font-size-xs);
}

/* Room for pointers under every bar, so the row does not jump as they move. */
.bar-pointers {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  min-block-size: var(--space-5);
}

.bar-pointer {
  padding: 0 var(--space-1);
  border: var(--border-light);
  background: var(--surface-inverse);
  color: var(--text-inverse);
  white-space: nowrap;
}

.helper {
  display: grid;
  gap: var(--space-1);
  margin-block-start: var(--space-3);
}

.helper-name {
  margin: 0;
  padding-inline-start: calc(var(--offset) * (var(--bar-width) + var(--bar-gap)));
  color: var(--text-soft);
}

.helper-row {
  padding-inline-start: calc(var(--offset) * (var(--bar-width) + var(--bar-gap)));
}

.helper-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  inline-size: var(--bar-width);
}

.helper-box {
  display: grid;
  place-items: center;
  inline-size: 100%;
  min-block-size: var(--size-control);
  border: var(--border);
  background: var(--viz-idle);
  color: var(--viz-on-idle);
  font-weight: var(--weight-bold);
}

.helper-cell.is-moved .helper-box {
  box-shadow: var(--shadow-sm);
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.helper-cell.is-empty .helper-box {
  border-style: dashed;
  background: transparent;
}

.bars-key {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.bars-key-item {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--text-soft);
}

.bars-swatch {
  inline-size: var(--space-3);
  block-size: var(--space-3);
  border: var(--border-light);
  background: var(--viz-idle);
}

.bars-key-item.is-compared .bars-swatch {
  background: var(--viz-compare);
}

.bars-key-item.is-moved .bars-swatch {
  background: var(--viz-found);
}

.bars-key-item.is-active .bars-swatch {
  background: var(--viz-active);
}

.bars-key-item.is-pivot .bars-swatch {
  background: var(--surface-inverse);
}

.bars-key-item.is-done .bars-swatch {
  background: var(--viz-done);
}

.bars-key-item.is-muted .bars-swatch {
  border-style: dashed;
  background: var(--viz-discarded);
}
</style>
