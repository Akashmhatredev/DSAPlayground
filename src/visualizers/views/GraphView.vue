<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { listInWords } from '@/utils/words'
import { layoutGraph } from '../graphLayout'
import { canAnimate, loadGsap, loadedGsap } from '../motion'

// A graph, drawn as lettered circles joined by lines: arrows for links that
// go one way, a number on each link that has a weight. Where each node sits
// is worked out once from the whole graph (see graphLayout.js), so nothing
// moves from one step to the next; the learner may drag a node to untangle
// the drawing, and put the nodes back with a button. Named variables holding
// a node are labels above it, a short note sits under it, and the order the
// nodes were visited in, or the order of the links, runs along the bottom.
// The drawing is laid out for the width there is, between 190 and 400
// pixels, and never scaled: on a phone it is taller and narrower, with
// letters as big as anywhere else.
const props = defineProps({
  /** A step's graph: { name, directed, weighted, nodes, links, pointers, visit, order }. See trace.js. */
  graph: { type: Object, required: true },
})

const NARROWEST = 190
const WIDEST = 400
const HEIGHT = 240
const RADIUS = 17
const TOP = 40
const BOTTOM = 22
const LABEL = 18

const markerId = useId()
const root = ref(null)
const scroller = ref(null)
// The width to lay the graph out in: the room the stage gives it.
const WIDTH = ref(340)
let watcher = null
onMounted(() => {
  if (typeof ResizeObserver === 'undefined' || !scroller.value) return
  watcher = new ResizeObserver(([entry]) => {
    const room = Math.floor(entry.contentRect.width)
    if (room > 0) WIDTH.value = Math.min(WIDEST, Math.max(NARROWEST, room))
  })
  watcher.observe(scroller.value)
})
const svg = ref(null)

const shape = computed(() => JSON.stringify([props.graph.nodes.map((node) => node.id), props.graph.links.map((link) => [link.from, link.to])]))
const layout = computed(() =>
  layoutGraph(
    props.graph.nodes.map((node) => node.id),
    props.graph.links.map((link) => [link.from, link.to]),
    { width: WIDTH.value, height: HEIGHT },
  ),
)

// Nodes the learner has dragged, kept while the graph stays the same.
const moved = ref(new Map())
watch([shape, WIDTH], () => {
  moved.value = new Map()
})
const placeOf = (id) => moved.value.get(id) ?? layout.value.get(id) ?? { x: WIDTH.value / 2, y: HEIGHT / 2 }
const xOf = (id) => placeOf(id).x
const yOf = (id) => TOP + placeOf(id).y

const byId = computed(() => new Map(props.graph.nodes.map((node) => [node.id, node])))
const twoWay = computed(() => new Set(props.graph.directed ? props.graph.links.map((link) => `${link.from}>${link.to}`) : []))

const lines = computed(() =>
  props.graph.links.map((link) => {
    const x1 = xOf(link.from)
    const y1 = yOf(link.from)
    const x2 = xOf(link.to)
    const y2 = yOf(link.to)
    const length = Math.hypot(x2 - x1, y2 - y1) || 1
    const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length]
    // A pair of one-way links between the same two nodes bend apart, so both can be seen.
    const bend = props.graph.directed && twoWay.value.has(`${link.to}>${link.from}`) ? 16 : 0
    const [nx, ny] = [-uy, ux]
    const cx = (x1 + x2) / 2 + nx * bend
    const cy = (y1 + y2) / 2 + ny * bend
    const start = bend ? towards(x1, y1, cx, cy, RADIUS) : [x1 + ux * RADIUS, y1 + uy * RADIUS]
    const end = bend ? towards(x2, y2, cx, cy, RADIUS + (props.graph.directed ? 3 : 0)) : [x2 - ux * (RADIUS + (props.graph.directed ? 3 : 0)), y2 - uy * (RADIUS + (props.graph.directed ? 3 : 0))]
    const path = bend ? `M${start[0]} ${start[1]} Q${cx} ${cy} ${end[0]} ${end[1]}` : `M${start[0]} ${start[1]} L${end[0]} ${end[1]}`
    // The weight sits on the middle of the link: for a bent one, the middle of the curve.
    const lx = bend ? 0.25 * start[0] + 0.5 * cx + 0.25 * end[0] : (x1 + x2) / 2
    const ly = bend ? 0.25 * start[1] + 0.5 * cy + 0.25 * end[1] : (y1 + y2) / 2
    return { ...link, key: `${link.index}`, path, lx, ly }
  }),
)

function towards(x, y, tx, ty, distance) {
  const length = Math.hypot(tx - x, ty - y) || 1
  return [x + ((tx - x) / length) * distance, y + ((ty - y) / length) * distance]
}

const labelsAt = computed(() => {
  const at = new Map()
  for (const pointer of props.graph.pointers) {
    if (pointer.node === null) continue
    at.set(pointer.node, [...(at.get(pointer.node) ?? []), pointer.name])
  }
  return at
})
const labelWidth = (text) => Math.max(26, text.length * 7.4 + 10)
const weightWidth = (weight) => Math.max(18, String(weight).length * 8 + 8)

const nodeWords = { active: 'being looked at', found: 'found', path: 'on the path', waiting: 'waiting', done: 'visited' }
const linkWords = { active: 'being looked at', chosen: 'chosen', rejected: 'rejected', done: 'already used' }
const linkName = (link) => `${link.from}${props.graph.directed ? ' to ' : '–'}${link.to}${link.weight === null ? '' : ` (${link.weight})`}`

const description = computed(() => {
  const { name, nodes, links, directed } = props.graph
  if (nodes.length === 0) return `${name}: no nodes.`
  const parts = [`${name}: ${nodes.length === 1 ? 'one node' : `${nodes.length} nodes`} and ${links.length === 1 ? 'one link' : `${links.length} links`}${links.length ? (directed ? ', each going one way' : ', each going both ways') : ''}.`]
  parts.push(
    `${nodes
      .map((node) => {
        const notes = [nodeWords[node.state], node.note].filter(Boolean)
        return `${node.id}${notes.length ? ` (${notes.join(', ')})` : ''}`
      })
      .join('; ')}.`,
  )
  if (links.length) parts.push(`Links: ${links.map((link) => `${linkName(link)}${linkWords[link.state] ? `, ${linkWords[link.state]}` : ''}`).join('; ')}.`)
  const pointers = props.graph.pointers.map((pointer) => `${pointer.name} is ${pointer.node === null ? 'empty' : pointer.node}`)
  if (pointers.length) parts.push(`${listInWords(pointers)}.`)
  if (props.graph.visit.length) parts.push(`Visited so far, in order: ${props.graph.visit.join(', ')}.`)
  if (props.graph.order) parts.push(`${props.graph.order.label}: ${props.graph.order.links.map((index) => linkName(links[index])).join(', ')}.`)
  return parts.join(' ')
})

// Dragging a node with a mouse, a pen or a finger. The picture means the same
// wherever the nodes are, so this only helps the eye; the description above
// says everything without it.
let dragging = null
function toPicture(event) {
  const element = svg.value
  const matrix = element?.getScreenCTM?.()
  if (!matrix) return null
  const point = element.createSVGPoint()
  point.x = event.clientX
  point.y = event.clientY
  const at = point.matrixTransform(matrix.inverse())
  return { x: Math.min(WIDTH.value - RADIUS, Math.max(RADIUS, at.x)), y: Math.min(HEIGHT + BOTTOM - RADIUS, Math.max(RADIUS - TOP + 8, at.y - TOP)) }
}
function grab(event, id) {
  dragging = id
  event.currentTarget.setPointerCapture?.(event.pointerId)
}
function drag(event) {
  if (dragging === null) return
  const at = toPicture(event)
  if (at) moved.value = new Map(moved.value).set(dragging, at)
}
function drop() {
  dragging = null
}
function putBack() {
  moved.value = new Map()
}

// A node that has just been reached pops; names slide from node to node.
let before = new Map()
watch(
  () => props.graph,
  async () => {
    if (!canAnimate()) return
    const gsap = await loadGsap()
    const was = before
    await nextTick()
    if (!root.value) return
    for (const element of root.value.querySelectorAll('.node.is-active circle.node-body, .node.is-found circle.node-body')) {
      gsap.fromTo(element, { attr: { r: RADIUS + 5 } }, { attr: { r: RADIUS }, duration: 0.3, ease: 'steps(4)', overwrite: true })
    }
    const now = new Map()
    for (const element of root.value.querySelectorAll('[data-label]')) {
      const position = [Number(element.dataset.x), Number(element.dataset.y)]
      now.set(element.dataset.label, position)
      const from = was.get(element.dataset.label)
      if (from && (from[0] !== position[0] || from[1] !== position[1])) {
        gsap.fromTo(element, { x: from[0] - position[0], y: from[1] - position[1] }, { x: 0, y: 0, duration: 0.35, ease: 'steps(5)', overwrite: true })
      }
    }
    before = now
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  watcher?.disconnect()
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})
</script>

<template>
  <div ref="root" class="graph">
    <p class="graph-name label">{{ graph.name }}</p>

    <div ref="scroller" class="graph-scroll" tabindex="0" role="region" :aria-label="graph.name">
      <p v-if="graph.nodes.length === 0" class="graph-empty mono">empty: no nodes</p>
      <svg
        v-else
        ref="svg"
        class="graph-picture"
        role="img"
        :aria-label="description"
        :width="WIDTH"
        :height="TOP + HEIGHT + BOTTOM"
        :viewBox="`0 0 ${WIDTH} ${TOP + HEIGHT + BOTTOM}`"
        @pointermove="drag"
        @pointerup="drop"
        @pointercancel="drop"
      >
        <defs>
          <marker v-for="kind in ['idle', 'active', 'chosen', 'rejected', 'done']" :id="`${markerId}-${kind}`" :key="kind" :class="`tip is-${kind}`" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" />
          </marker>
        </defs>

        <path
          v-for="line in lines"
          :key="line.key"
          class="link"
          :class="`is-${line.state}`"
          :d="line.path"
          fill="none"
          :marker-end="graph.directed ? `url(#${markerId}-${line.state})` : undefined"
        />

        <g v-for="line in lines.filter((one) => one.weight !== null)" :key="`w${line.key}`" class="weight" :class="`is-${line.state}`">
          <rect :x="line.lx - weightWidth(line.weight) / 2" :y="line.ly - 9" :width="weightWidth(line.weight)" height="18" rx="2" />
          <text :x="line.lx" :y="line.ly + 4" text-anchor="middle">{{ line.weight }}</text>
        </g>

        <g v-for="node in graph.nodes" :key="node.id" class="node" :class="`is-${node.state}`" @pointerdown="grab($event, node.id)">
          <circle v-if="node.state === 'path'" class="node-ring" :cx="xOf(node.id)" :cy="yOf(node.id)" :r="RADIUS + 4" />
          <circle class="node-body" :cx="xOf(node.id)" :cy="yOf(node.id)" :r="RADIUS" />
          <text class="node-name" :x="xOf(node.id)" :y="yOf(node.id) + 5" text-anchor="middle">{{ node.id }}</text>
          <text v-if="node.note" class="node-note" :x="xOf(node.id)" :y="yOf(node.id) + RADIUS + 14" text-anchor="middle">{{ node.note }}</text>
        </g>

        <template v-for="[id, names] in labelsAt" :key="id">
          <g v-for="(name, row) in names" :key="name" class="pointer-label" :data-label="name" :data-x="xOf(id)" :data-y="yOf(id)">
            <rect :x="xOf(id) - labelWidth(name) / 2" :y="yOf(id) - RADIUS - (row + 1) * LABEL - 1" :width="labelWidth(name)" :height="LABEL - 3" />
            <text :x="xOf(id)" :y="yOf(id) - RADIUS - (row + 1) * LABEL + 10" text-anchor="middle">{{ name }}</text>
          </g>
        </template>
      </svg>
    </div>

    <p v-if="graph.nodes.length > 1" class="graph-drag mono">
      <span aria-hidden="true">Drag a node to move it.</span>
      <button v-if="moved.size > 0" type="button" class="graph-reset" @click="putBack">Put the nodes back</button>
    </p>

    <p v-if="graph.visit.length > 0" class="ribbon mono" aria-hidden="true">
      <span class="ribbon-label label">visited</span>
      <span v-for="(id, index) in graph.visit" :key="index" class="ribbon-item" :class="{ 'is-last': index === graph.visit.length - 1 }">{{ id }}</span>
    </p>

    <p v-if="graph.order" class="ribbon mono" aria-hidden="true">
      <span class="ribbon-label label">{{ graph.order.label }}</span>
      <span v-for="index in graph.order.links" :key="index" class="ribbon-link" :class="`is-${graph.links[index].state}`">{{ linkName(graph.links[index]) }}</span>
    </p>
  </div>
</template>

<style scoped>
.graph {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.graph-name {
  margin: 0;
  color: var(--text-soft);
}

.graph-scroll {
  overflow-x: auto;
  padding-block-end: var(--space-1);
}

.graph-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.graph-empty {
  margin: 0;
  padding: var(--space-3);
  border: var(--border-dashed);
  color: var(--text-soft);
}

/* Drawn at its real size, laid out for the room there is; below the narrowest layout it scrolls. */
.graph-picture {
  display: block;
  max-width: none;
  overflow: visible;
  font-family: var(--font-mono);
  touch-action: none;
}

.link {
  stroke: var(--line);
  stroke-width: 1.5;
}

.link.is-done {
  stroke: var(--viz-on-discarded);
  stroke-width: 2.5;
}

.link.is-active {
  stroke: var(--text-accent);
  stroke-width: 3.5;
}

.link.is-chosen {
  stroke: var(--line);
  stroke-width: 5;
}

.link.is-rejected {
  stroke: var(--viz-on-discarded);
  stroke-width: 1.5;
  stroke-dasharray: 5 4;
}

.tip path {
  fill: var(--line);
}

.tip.is-active path {
  fill: var(--text-accent);
}

.tip.is-rejected path,
.tip.is-done path {
  fill: var(--viz-on-discarded);
}

.weight rect {
  fill: var(--surface-page);
  stroke: var(--line);
  stroke-width: 1;
}

.weight text {
  fill: var(--text);
  font-size: var(--font-size-xs);
  font-weight: var(--weight-bold);
}

.weight.is-active rect {
  fill: var(--viz-active);
}

.weight.is-chosen rect {
  fill: var(--surface-inverse);
}

.weight.is-chosen text {
  fill: var(--text-inverse);
}

.weight.is-rejected text {
  fill: var(--viz-on-discarded);
  text-decoration: line-through;
}

.node {
  cursor: grab;
}

.node-body {
  fill: var(--viz-idle);
  stroke: var(--line);
  stroke-width: 1.5;
}

.node-ring {
  fill: none;
  stroke: var(--line);
  stroke-width: 2;
}

.node-name {
  fill: var(--viz-on-idle);
  font-size: var(--font-size-sm);
  font-weight: var(--weight-bold);
  pointer-events: none;
}

/* A halo in the colour of the stage, so a link passing behind a note does not cross its letters. */
.node-note {
  fill: var(--text-soft);
  font-size: var(--font-size-xs);
  paint-order: stroke;
  stroke: var(--surface-page);
  stroke-width: 4;
  stroke-linejoin: round;
  pointer-events: none;
}

.node.is-active .node-body {
  fill: var(--viz-active);
  stroke-width: 3;
}

.node.is-active .node-name {
  fill: var(--viz-on-active);
}

.node.is-waiting .node-body {
  fill: var(--viz-compare);
}

.node.is-waiting .node-name {
  fill: var(--viz-on-compare);
}

.node.is-found .node-body,
.node.is-path .node-body {
  fill: var(--viz-found);
  stroke-width: 3;
}

.node.is-found .node-name,
.node.is-path .node-name {
  fill: var(--viz-on-found);
}

.node.is-done .node-body {
  fill: var(--viz-done);
}

.node.is-done .node-name {
  fill: var(--viz-on-done);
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

.graph-drag {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-xs);
}

.graph-reset {
  padding: var(--space-1) var(--space-2);
  border: var(--border-light);
  background: var(--surface-raised);
  color: var(--text);
  font: inherit;
  cursor: pointer;
}

.graph-reset:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: 2px;
}

/* The order nodes were visited in, or the order of the links, one box each. */
.ribbon {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1);
  margin: 0;
}

.ribbon-label {
  margin-inline-end: var(--space-2);
  color: var(--text-soft);
}

.ribbon-item {
  min-inline-size: 2rem;
  padding: 0 var(--space-1);
  border: var(--border-light);
  background: var(--viz-done);
  color: var(--viz-on-done);
  text-align: center;
  font-weight: var(--weight-bold);
}

.ribbon-item.is-last {
  background: var(--viz-found);
  color: var(--viz-on-found);
}

.ribbon-link {
  padding: 0 var(--space-1);
  border: var(--border-light);
  background: var(--surface-raised);
  white-space: nowrap;
}

.ribbon-link.is-active {
  background: var(--viz-active);
  color: var(--viz-on-active);
  font-weight: var(--weight-bold);
}

.ribbon-link.is-chosen {
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.ribbon-link.is-rejected {
  color: var(--viz-on-discarded);
  text-decoration: line-through;
}
</style>
