<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { listInWords } from '@/utils/words'
import { canAnimate, loadGsap, loadedGsap } from '../motion'
import { formatValue } from '../trace'

// A linked list, drawn as boxes joined by arrows. Each node is a box holding
// its value and its pointer (two pointers in a doubly linked list); an arrow
// leaves the pointer and ends at the node it points at, and a pointer that
// holds null says so. Named variables that hold a node (head, current, slow…)
// are labels above it. A node that is not linked in yet, or has just been
// taken out, is drawn below the line. Arrows changed by this step are drawn
// thick, in the accent colour. Nodes keep their places: when arrows are
// turned round, only the arrows move.
const props = defineProps({
  /** A step's list: { name, doubly, nodes, pointers, rewired }. See trace.js. */
  list: { type: Object, required: true },
})

const VALUE = 46
const POINTER = 36
const HEIGHT = 40
const GAP = 46
const LABEL = 22
const LIFT = 40
const PAD = 10
const NULL_WIDTH = 50

const markerId = useId()
const root = ref(null)
const scroller = ref(null)

const nodeWidth = computed(() => (props.list.doubly ? POINTER * 2 + VALUE : POINTER + VALUE))
const slot = computed(() => nodeWidth.value + GAP)
const nodes = computed(() => props.list.nodes)
const placed = computed(() => nodes.value.map((node, index) => ({ ...node, slot: index })))
const byId = computed(() => new Map(placed.value.map((node) => [node.id, node])))

// Labels are stacked above the node they point at; pointers holding null sit over a "null" box at the end.
const labelsAt = computed(() => {
  const at = new Map()
  for (const pointer of props.list.pointers) {
    const key = pointer.node ?? 'null'
    at.set(key, [...(at.get(key) ?? []), pointer.name])
  }
  return at
})
const labelRows = computed(() => Math.max(1, ...[...labelsAt.value.values()].map((names) => names.length)))
const hasNull = computed(() => labelsAt.value.has('null'))
const hasLifted = computed(() => nodes.value.some((node) => node.lifted))

const top = computed(() => PAD + labelRows.value * LABEL + 8)
const xOf = (slotIndex) => PAD + slotIndex * slot.value
const yOf = (node) => top.value + (node.lifted ? HEIGHT + LIFT : 0)
const valueX = (node) => xOf(node.slot) + (props.list.doubly ? POINTER : 0)

// Arrows that go back to an earlier node curve under the row, deeper for longer ones.
const backArrows = computed(() =>
  nodes.value.flatMap((node, index) => {
    const target = node.next ? byId.value.get(node.next) : null
    return target && target.slot <= index && !node.lifted && !target.lifted ? [index - target.slot] : []
  }),
)
const deepest = computed(() => (backArrows.value.length ? 26 + Math.max(...backArrows.value) * 10 : 0))

const width = computed(() => PAD * 2 + Math.max(1, nodes.value.length) * slot.value + (hasNull.value ? NULL_WIDTH : 0))
const height = computed(() => top.value + HEIGHT + (hasLifted.value ? HEIGHT + LIFT : 0) + deepest.value + PAD + 4)
const nullX = computed(() => xOf(nodes.value.length))

/** The height an arrow runs at, inside a node: next arrows above prev arrows in a doubly linked list. */
const lane = (side) => (props.list.doubly ? (side === 'next' ? 13 : 27) : HEIGHT / 2)

const isRewired = (id, side) => props.list.rewired.some((change) => change.from === id && change.side === side)

const arrows = computed(() => {
  const made = []
  for (const node of placed.value) {
    for (const side of props.list.doubly ? ['next', 'prev'] : ['next']) {
      const target = node[side] ? byId.value.get(node[side]) : null
      if (!target) continue
      const y = yOf(node)
      const startX = side === 'next' ? xOf(node.slot) + nodeWidth.value - POINTER / 2 : xOf(node.slot) + POINTER / 2
      const startY = y + lane(side)
      const targetY = yOf(target)
      let path
      if (target.slot > node.slot || (side === 'prev' && target.slot < node.slot) || target.lifted !== node.lifted) {
        // To the side, or between the line and a node below it: a straight arrow to the near edge of the target.
        const endX = target.slot > node.slot ? xOf(target.slot) : target.slot < node.slot ? xOf(target.slot) + nodeWidth.value : xOf(target.slot) + nodeWidth.value / 2
        const endY = target.slot === node.slot ? targetY : targetY + lane(side)
        path = `M${startX} ${startY} L${endX} ${endY}`
      } else {
        // Back to this node or an earlier one, on the same line: a curve underneath, ending at the bottom of the target.
        const depth = 26 + (node.slot - target.slot) * 10
        const endX = valueX(target) + VALUE / 2
        const bottom = y + HEIGHT
        path = `M${startX} ${startY} C${startX} ${bottom + depth} ${endX} ${bottom + depth} ${endX} ${targetY + HEIGHT}`
      }
      made.push({ key: `${node.id}-${side}`, path, rewired: isRewired(node.id, side), startX, startY })
    }
  }
  return made
})

const stateWords = { active: 'being looked at', compared: 'being compared', changed: 'just made or changed', found: 'found', done: 'done', removed: 'taken out' }

const description = computed(() => {
  const { name, doubly } = props.list
  const parts = []
  if (nodes.value.length === 0) parts.push(`${name}: there are no nodes.`)
  else {
    const said = nodes.value.map((node) => {
      const notes = [stateWords[node.state], node.lifted ? 'drawn below the line, not in the list' : ''].filter(Boolean)
      const next = node.next ? `points to ${formatValue(byId.value.get(node.next).value)}` : 'points to null'
      const prev = doubly ? `, and back to ${node.prev ? formatValue(byId.value.get(node.prev).value) : 'null'}` : ''
      return `${formatValue(node.value)}${notes.length ? ` (${notes.join(', ')})` : ''} ${next}${prev}`
    })
    parts.push(`${name}, ${nodes.value.length === 1 ? 'one node' : `${nodes.value.length} nodes`} from left to right: ${said.join('; ')}.`)
  }
  const pointers = props.list.pointers.map((pointer) => `${pointer.name} points ${pointer.node ? `at ${formatValue(byId.value.get(pointer.node).value)}` : 'to null'}`)
  if (pointers.length) parts.push(`${listInWords(pointers)}.`)
  for (const change of props.list.rewired) {
    parts.push(`${formatValue(byId.value.get(change.from).value)}'s ${change.side === 'prev' ? 'previous' : 'next'} pointer has just changed.`)
  }
  // Following the arrows from head: say so if they come back round to a node already passed.
  const head = props.list.pointers.find((pointer) => pointer.name === 'head')
  if (head?.node) {
    const seen = new Set()
    let id = head.node
    while (id && !seen.has(id)) {
      seen.add(id)
      id = byId.value.get(id).next
    }
    if (id) parts.push(`Following the arrows from head comes back round to ${formatValue(byId.value.get(id).value)} and never reaches null.`)
  }
  return parts.join(' ')
})

// Labels slide from where they were; a changed arrow is drawn in.
let before = new Map()
watch(
  () => props.list,
  async () => {
    if (!canAnimate()) return
    const gsap = await loadGsap()
    const was = before
    await nextTick()
    if (!root.value) return
    const now = new Map()
    for (const element of root.value.querySelectorAll('[data-label]')) {
      const x = Number(element.dataset.x)
      now.set(element.dataset.label, x)
      const from = was.get(element.dataset.label)
      if (from !== undefined && from !== x) gsap.fromTo(element, { x: from - x }, { x: 0, duration: 0.35, ease: 'steps(5)', overwrite: true })
    }
    for (const element of root.value.querySelectorAll('.arrow.is-rewired')) {
      const length = element.getTotalLength?.() ?? 0
      if (length > 0) gsap.fromTo(element, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 0.4, ease: 'steps(6)', overwrite: true, clearProps: 'strokeDasharray,strokeDashoffset' })
    }
    before = now
  },
  { flush: 'pre' },
)

// A long list scrolls inside its box; keep the node being looked at in view, without moving the page.
watch(
  () => props.list,
  async () => {
    await nextTick()
    const box = scroller.value
    const focus = box?.querySelector('.node.is-active .node-value, .node.is-changed .node-value, .node.is-found .node-value')
    if (!box || !focus) return
    const area = box.getBoundingClientRect()
    const place = focus.getBoundingClientRect()
    if (place.left < area.left) box.scrollLeft -= area.left - place.left + 24
    else if (place.right > area.right) box.scrollLeft += place.right - area.right + 24
  },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})

const labelX = (key) => (key === 'null' ? nullX.value + NULL_WIDTH / 2 : valueX(byId.value.get(key)) + VALUE / 2)
const labelTop = (key, row) => {
  const node = key === 'null' ? null : byId.value.get(key)
  const base = node?.lifted ? yOf(node) - 4 : top.value - 8
  return base - (row + 1) * LABEL + 4
}
const labelWidth = (name) => Math.max(34, name.length * 8 + 12)
</script>

<template>
  <div ref="root" class="linked">
    <p class="linked-name label">{{ list.name }}</p>

    <div ref="scroller" class="linked-scroll" tabindex="0" role="region" :aria-label="list.name">
      <svg class="linked-picture" role="img" :aria-label="description" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`">
        <defs>
          <marker :id="`${markerId}-head`" class="arrow-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" />
          </marker>
          <marker :id="`${markerId}-changed`" class="arrow-tip is-rewired" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" />
          </marker>
        </defs>

        <text v-if="nodes.length === 0" class="linked-empty" :x="PAD" :y="top + HEIGHT / 2 + 5">no nodes</text>

        <g v-for="node in placed" :key="node.id" class="node" :class="[`is-${node.state}`, { 'is-lifted': node.lifted }]">
          <rect v-if="list.doubly" class="node-pointer" :x="xOf(node.slot)" :y="yOf(node)" :width="POINTER" :height="HEIGHT" />
          <rect class="node-value" :x="valueX(node)" :y="yOf(node)" :width="VALUE" :height="HEIGHT" />
          <rect class="node-pointer" :x="valueX(node) + VALUE" :y="yOf(node)" :width="POINTER" :height="HEIGHT" />
          <text class="node-text" :x="valueX(node) + VALUE / 2" :y="yOf(node) + HEIGHT / 2 + 6" text-anchor="middle">{{ formatValue(node.value) }}</text>
          <text v-if="list.doubly && !node.prev" class="node-null" :x="xOf(node.slot) + POINTER / 2" :y="yOf(node) + lane('prev') + 4" text-anchor="middle">null</text>
          <circle v-else-if="list.doubly" class="node-dot" :cx="xOf(node.slot) + POINTER / 2" :cy="yOf(node) + lane('prev')" r="3.5" />
          <text v-if="!node.next" class="node-null" :x="valueX(node) + VALUE + POINTER / 2" :y="yOf(node) + lane('next') + 4" text-anchor="middle">null</text>
          <circle v-else class="node-dot" :cx="valueX(node) + VALUE + POINTER / 2" :cy="yOf(node) + lane('next')" r="3.5" />
          <line v-if="node.state === 'removed'" class="node-cross" :x1="valueX(node)" :y1="yOf(node) + HEIGHT" :x2="valueX(node) + VALUE" :y2="yOf(node)" />
        </g>

        <path
          v-for="arrow in arrows"
          :key="arrow.key"
          class="arrow"
          :class="{ 'is-rewired': arrow.rewired }"
          :d="arrow.path"
          :marker-end="`url(#${markerId}-${arrow.rewired ? 'changed' : 'head'})`"
        />

        <g v-if="hasNull" class="null-box">
          <rect :x="nullX" :y="top" :width="NULL_WIDTH - 8" :height="HEIGHT" />
          <text :x="nullX + (NULL_WIDTH - 8) / 2" :y="top + HEIGHT / 2 + 5" text-anchor="middle">null</text>
        </g>

        <template v-for="[key, names] in labelsAt" :key="key">
          <g v-for="(name, row) in names" :key="name" class="pointer-label" :data-label="name" :data-x="labelX(key)">
            <rect :x="labelX(key) - labelWidth(name) / 2" :y="labelTop(key, row)" :width="labelWidth(name)" :height="LABEL - 4" />
            <text :x="labelX(key)" :y="labelTop(key, row) + 13" text-anchor="middle">{{ name }}</text>
          </g>
        </template>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.linked {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.linked-name {
  margin: 0;
  color: var(--text-soft);
}

.linked-scroll {
  position: relative;
  overflow-x: auto;
  padding-block-end: var(--space-1);
}

.linked-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

/* Drawn at its real size, never shrunk to fit: a long list scrolls instead. */
.linked-picture {
  display: block;
  max-width: none;
  overflow: visible;
  font-family: var(--font-mono);
}

.linked-empty {
  fill: var(--text-soft);
  font-size: var(--font-size-sm);
}

.node-value,
.node-pointer {
  fill: var(--viz-idle);
  stroke: var(--line);
  stroke-width: var(--border-thin);
}

.node-text {
  fill: var(--viz-on-idle);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
}

.node-null {
  fill: var(--text-soft);
  font-size: var(--font-size-xs);
}

.node-dot {
  fill: var(--line);
}

.node.is-lifted .node-value,
.node.is-lifted .node-pointer {
  stroke-dasharray: 5 3;
}

.node.is-active .node-value,
.node.is-active .node-pointer {
  fill: var(--viz-active);
  stroke-width: var(--border-base);
}

.node.is-active .node-text,
.node.is-active .node-null {
  fill: var(--viz-on-active);
}

.node.is-compared .node-value,
.node.is-compared .node-pointer {
  fill: var(--viz-compare);
}

.node.is-compared .node-text,
.node.is-compared .node-null {
  fill: var(--viz-on-compare);
}

.node.is-changed .node-value,
.node.is-changed .node-pointer,
.node.is-found .node-value,
.node.is-found .node-pointer {
  fill: var(--viz-found);
  stroke-width: var(--border-base);
}

.node.is-changed .node-text,
.node.is-changed .node-null,
.node.is-found .node-text,
.node.is-found .node-null {
  fill: var(--viz-on-found);
}

.node.is-done .node-value,
.node.is-done .node-pointer {
  fill: var(--viz-done);
}

.node.is-done .node-text,
.node.is-done .node-null {
  fill: var(--viz-on-done);
}

.node.is-removed .node-value,
.node.is-removed .node-pointer {
  fill: var(--viz-discarded);
  stroke-dasharray: 5 3;
}

.node.is-removed .node-text,
.node.is-removed .node-null {
  fill: var(--viz-on-discarded);
}

.node-cross {
  stroke: var(--text-danger);
  stroke-width: var(--border-thin);
}

.arrow {
  fill: none;
  stroke: var(--line);
  stroke-width: var(--border-thin);
}

.arrow.is-rewired {
  stroke: var(--text-accent);
  stroke-width: var(--border-base);
}

.arrow-tip path {
  fill: var(--line);
}

.arrow-tip.is-rewired path {
  fill: var(--text-accent);
}

.null-box rect {
  fill: none;
  stroke: var(--text-soft);
  stroke-width: var(--border-thin);
  stroke-dasharray: 4 3;
}

.null-box text {
  fill: var(--text-soft);
  font-size: var(--font-size-sm);
}

.pointer-label rect {
  fill: var(--surface-inverse);
  stroke: var(--line);
  stroke-width: 1;
}

.pointer-label text {
  fill: var(--text-inverse);
  font-size: var(--font-size-xs);
  font-weight: var(--weight-bold);
}
</style>
