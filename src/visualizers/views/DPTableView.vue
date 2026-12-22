<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { listInWords } from '@/utils/words'
import { canAnimate, loadGsap, loadedGsap } from '../motion'
import { formatValue } from '../trace'

// A dynamic programming table: one row for a list of answers, several for a
// table of them. Places not filled yet are dashed and empty. The place being
// filled is orange, and an arrow runs to it from each place its value is
// worked out from, so the learner sees which earlier answers each new one
// uses. At the end, the places that make up the answer are ringed.
const props = defineProps({
  /** A step's table: { name, rows, rowNames, columnNames, active, reads, done, path, blocked }. See trace.js. */
  dp: { type: Object, required: true },
})

const CELL = 44
// Room under a single row for the arrows that arc below it.
const ARC = 34
const TOP = 28
const markerId = useId()
const root = ref(null)

const rowCount = computed(() => props.dp.rows.length)
const columnCount = computed(() => Math.max(0, ...props.dp.rows.map((row) => row.length)))
// A single row with no names needs no column of names down the side.
const sideNames = computed(() => props.dp.rowNames ?? (rowCount.value > 1 ? props.dp.rows.map((unused, r) => String(r)) : null))
const SIDE = computed(() => (sideNames.value ? Math.max(30, Math.max(...sideNames.value.map((name) => name.length)) * 9 + 14) : 6))
const columnNames = computed(() => props.dp.columnNames ?? Array.from({ length: columnCount.value }, (unused, c) => String(c)))
const width = computed(() => SIDE.value + columnCount.value * CELL + 6)
const height = computed(() => TOP + rowCount.value * CELL + 6 + (rowCount.value === 1 ? ARC : 0))

const xOf = (c) => SIDE.value + c * CELL
const yOf = (r) => TOP + r * CELL
const has = (list, r, c) => list.some(([pr, pc]) => pr === r && pc === c)
const isActive = (r, c) => props.dp.active !== null && props.dp.active[0] === r && props.dp.active[1] === c

function stateOf(r, c) {
  if (has(props.dp.blocked, r, c)) return 'blocked'
  if (isActive(r, c)) return 'active'
  if (has(props.dp.reads, r, c)) return 'read'
  if (has(props.dp.path, r, c)) return 'path'
  if (props.dp.rows[r][c] === null) return 'empty'
  if (has(props.dp.done, r, c)) return 'done'
  return 'filled'
}

const shown = (value) => (value === null ? '' : value === Infinity ? '∞' : value === -Infinity ? '−∞' : typeof value === 'string' ? value : formatValue(value))
const said = (value) => (value === null ? 'empty' : value === Infinity ? 'infinity' : value === -Infinity ? 'minus infinity' : String(value))

const arrows = computed(() => {
  if (!props.dp.active) return []
  const [ar, ac] = props.dp.active
  const [tx, ty] = [xOf(ac) + CELL / 2, yOf(ar) + CELL / 2]
  return props.dp.reads.map(([r, c]) => {
    const [fx, fy] = [xOf(c) + CELL / 2, yOf(r) + CELL / 2]
    // A place two or more along the same row would send a straight arrow across the places
    // between: it arcs under the row instead, deeper the farther it comes from.
    if (r === ar && Math.abs(c - ac) >= 2) {
      const bottom = yOf(r) + CELL - 4
      const drop = Math.min(ARC - 4, 10 + 4 * Math.abs(c - ac))
      return { key: `${r}-${c}`, path: `M${fx} ${bottom} Q${(fx + tx) / 2} ${bottom + drop * 2} ${tx + (fx < tx ? -6 : 6)} ${bottom + 2}` }
    }
    const length = Math.hypot(tx - fx, ty - fy) || 1
    const [ux, uy] = [(tx - fx) / length, (ty - fy) / length]
    // From near the middle of the place read to just short of the place being filled.
    return { key: `${r}-${c}`, path: `M${fx + ux * 9} ${fy + uy * 9} L${tx - ux * 15} ${ty - uy * 15}` }
  })
})

const placeName = (r, c) => (rowCount.value > 1 || props.dp.rowNames ? `row ${sideNames.value[r]}, column ${columnNames.value[c]}` : `place ${columnNames.value[c]}`)

const description = computed(() => {
  const { name, rows, active, reads, path, blocked } = props.dp
  const filled = rows.flat().filter((value) => value !== null).length
  const parts = [`${name}: ${rowCount.value > 1 ? `a table of ${rowCount.value} rows and ${columnCount.value} columns` : `a row of ${columnCount.value} places`}, ${filled} filled.`]
  parts.push(`${rows.map((row, r) => (rowCount.value > 1 || props.dp.rowNames ? `row ${sideNames.value[r]}: ` : '') + row.map(said).join(', ')).join('; ')}.`)
  if (active) parts.push(`Now: ${placeName(active[0], active[1])}, ${said(rows[active[0]][active[1]])}${reads.length ? `, worked out from ${listInWords(reads.map(([r, c]) => `${placeName(r, c)} (${said(rows[r][c])})`))}` : ''}.`)
  if (blocked.length) parts.push(`Blocked: ${listInWords(blocked.map(([r, c]) => placeName(r, c)))}.`)
  if (path.length) parts.push(`The answer is made from ${listInWords(path.map(([r, c]) => placeName(r, c)))}.`)
  return parts.join(' ')
})

// The place just filled pops.
watch(
  () => props.dp,
  async () => {
    if (!canAnimate()) return
    const gsap = await loadGsap()
    await nextTick()
    for (const element of root.value?.querySelectorAll('.place.is-active rect') ?? []) {
      gsap.fromTo(element, { attr: { 'stroke-width': 6 } }, { attr: { 'stroke-width': 3 }, duration: 0.3, ease: 'steps(4)', overwrite: true })
    }
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})
</script>

<template>
  <div ref="root" class="dp">
    <p class="dp-name label">{{ dp.name }}</p>
    <div class="dp-scroll" tabindex="0" role="region" :aria-label="dp.name">
      <svg class="dp-picture" role="img" :aria-label="description" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`">
        <defs>
          <marker :id="`${markerId}-tip`" class="dp-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" />
          </marker>
        </defs>

        <text v-for="(column, c) in columnNames" :key="`c${c}`" class="dp-head" :x="xOf(c) + CELL / 2" :y="TOP - 10" text-anchor="middle">{{ column }}</text>
        <template v-if="sideNames">
          <text v-for="(row, r) in sideNames" :key="`r${r}`" class="dp-head" :x="SIDE - 10" :y="yOf(r) + CELL / 2 + 5" text-anchor="end">{{ row }}</text>
        </template>

        <template v-for="(row, r) in dp.rows" :key="`row${r}`">
          <g v-for="(value, c) in row" :key="`p${r}-${c}`" class="place" :class="`is-${stateOf(r, c)}`">
            <rect :x="xOf(c) + 2" :y="yOf(r) + 2" :width="CELL - 4" :height="CELL - 4" />
            <text class="place-value" :x="xOf(c) + CELL / 2" :y="yOf(r) + CELL / 2 + 5" text-anchor="middle">{{ shown(value) }}</text>
          </g>
        </template>

        <path v-for="arrow in arrows" :key="arrow.key" class="dp-arrow" :d="arrow.path" fill="none" :marker-end="`url(#${markerId}-tip)`" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.dp {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.dp-name {
  margin: 0;
  color: var(--text-soft);
}

.dp-scroll {
  overflow: auto;
  max-block-size: 30rem;
  padding-block-end: var(--space-1);
}

.dp-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.dp-picture {
  display: block;
  max-width: none;
  font-family: var(--font-mono);
}

.dp-head {
  fill: var(--text-soft);
  font-size: var(--font-size-xs);
}

.place rect {
  fill: var(--viz-idle);
  stroke: var(--line);
  stroke-width: 1.5;
}

.place-value {
  fill: var(--viz-on-idle);
  font-size: var(--font-size-sm);
  font-weight: var(--weight-bold);
}

.place.is-empty rect {
  fill: none;
  stroke-dasharray: 4 3;
}

.place.is-done rect {
  fill: var(--viz-done);
}

.place.is-done .place-value {
  fill: var(--viz-on-done);
}

.place.is-active rect {
  fill: var(--viz-active);
  stroke-width: 3;
}

.place.is-active .place-value {
  fill: var(--viz-on-active);
}

.place.is-read rect {
  fill: var(--viz-compare);
}

.place.is-read .place-value {
  fill: var(--viz-on-compare);
}

.place.is-path rect {
  fill: var(--viz-found);
  stroke-width: 3;
}

.place.is-path .place-value {
  fill: var(--viz-on-found);
}

.place.is-blocked rect {
  fill: var(--surface-inverse);
}

.place.is-blocked .place-value {
  fill: var(--text-inverse);
}

.dp-arrow {
  stroke: var(--text-accent);
  stroke-width: 2.5;
}

.dp-tip path {
  fill: var(--text-accent);
}
</style>
