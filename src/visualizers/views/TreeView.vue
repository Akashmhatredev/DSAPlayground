<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { listInWords } from '@/utils/words'
import { canAnimate, loadGsap, loadedGsap } from '../motion'
import { formatValue } from '../trace'

// A binary tree, drawn as circles joined by lines: each node above its two
// children, the left child to the left and the right child to the right.
// Every node keeps one column for the whole run (its place in in-order), so
// a node never slides sideways; only its row changes when the tree is
// rearranged. Named variables holding a node (current, parent…) are labels
// above it, a node the root cannot reach is drawn below the tree, links
// changed by this step are thick, and the order nodes have been visited in
// is written along the bottom.
const props = defineProps({
  /** A step's binary tree: { name, root, nodes, pointers, visit, rewired }. See trace.js. */
  tree: { type: Object, required: true },
  /** Whether the links are drawn as arrows, as pointers are. A heap's links are positions in an array, so it draws plain lines. */
  arrows: { type: Boolean, default: true },
})

const RADIUS = 19
const COLUMN = 48
const ROW = 72
const LABEL = 20
const PAD = 12

const markerId = useId()
const root = ref(null)
const scroller = ref(null)

const nodes = computed(() => props.tree.nodes)
const byId = computed(() => new Map(nodes.value.map((node) => [node.id, node])))
const labelsAt = computed(() => {
  const at = new Map()
  for (const pointer of props.tree.pointers) {
    if (pointer.node === null) continue
    at.set(pointer.node, [...(at.get(pointer.node) ?? []), pointer.name])
  }
  return at
})
const labelRows = computed(() => Math.max(1, ...[...labelsAt.value.values()].map((names) => names.length)))
const deepest = computed(() => Math.max(0, ...nodes.value.map((node) => node.depth ?? 0)))
const loose = computed(() => nodes.value.some((node) => node.depth === null))
const top = computed(() => PAD + labelRows.value * LABEL + RADIUS)
const columns = computed(() => Math.max(1, ...nodes.value.map((node) => node.slot + 1)))

const xOf = (node) => PAD + RADIUS + node.slot * COLUMN
const yOf = (node) => top.value + (node.depth === null ? deepest.value + 1.4 : node.depth) * ROW
const width = computed(() => PAD * 2 + RADIUS * 2 + (columns.value - 1) * COLUMN)
const height = computed(() => top.value + (deepest.value + (loose.value ? 1.4 : 0)) * ROW + RADIUS + PAD + 14)

const isRewired = (id, side) => props.tree.rewired.some((change) => change.from === id && change.side === side)

const edges = computed(() =>
  nodes.value.flatMap((node) =>
    ['left', 'right']
      .map((side) => ({ side, child: node[side] === null ? null : byId.value.get(node[side]) }))
      .filter(({ child }) => child)
      .map(({ side, child }) => {
        const x1 = xOf(node)
        const y1 = yOf(node)
        const x2 = xOf(child)
        const y2 = yOf(child)
        const length = Math.hypot(x2 - x1, y2 - y1) || 1
        // From the edge of one circle to the edge of the other.
        return {
          key: `${node.id}-${side}`,
          x1: x1 + ((x2 - x1) / length) * RADIUS,
          y1: y1 + ((y2 - y1) / length) * RADIUS,
          x2: x2 - ((x2 - x1) / length) * (RADIUS + 3),
          y2: y2 - ((y2 - y1) / length) * (RADIUS + 3),
          rewired: isRewired(node.id, side),
        }
      }),
  ),
)

const stateWords = { active: 'being looked at', compared: 'being compared', changed: 'just changed', found: 'found', done: 'done', removed: 'taken out' }

const description = computed(() => {
  const { name } = props.tree
  if (nodes.value.length === 0) return `${name}: an empty tree, with no nodes.`
  const parts = []
  const rootNode = props.tree.root === null ? null : byId.value.get(props.tree.root)
  parts.push(rootNode ? `${name}: ${nodes.value.length === 1 ? 'one node' : `${nodes.value.length} nodes`}, with ${formatValue(rootNode.value)} at the top.` : `${name}: the tree is empty.`)
  const said = nodes.value
    .filter((node) => node.depth !== null)
    .map((node) => {
      const kids = [node.left !== null ? `left ${formatValue(byId.value.get(node.left).value)}` : '', node.right !== null ? `right ${formatValue(byId.value.get(node.right).value)}` : ''].filter(Boolean)
      const notes = [stateWords[node.state], node.note].filter(Boolean)
      return `${formatValue(node.value)}${notes.length ? ` (${notes.join(', ')})` : ''}: ${kids.length ? kids.join(' and ') : 'no children'}`
    })
  parts.push(`${said.join('; ')}.`)
  const loose_ = nodes.value.filter((node) => node.depth === null)
  if (loose_.length) parts.push(`Not reachable from the top, drawn below: ${listInWords(loose_.map((node) => formatValue(node.value)))}.`)
  const pointers = props.tree.pointers.map((pointer) => `${pointer.name} points ${pointer.node === null ? 'to null' : `at ${formatValue(byId.value.get(pointer.node).value)}`}`)
  if (pointers.length) parts.push(`${listInWords(pointers)}.`)
  for (const change of props.tree.rewired) parts.push(`${formatValue(byId.value.get(change.from).value)}'s ${change.side} link has just changed.`)
  if (props.tree.visit.length) parts.push(`Visited so far, in order: ${props.tree.visit.map(formatValue).join(', ')}.`)
  return parts.join(' ')
})

// A node that has just changed pops; labels slide from where they were.
let before = new Map()
watch(
  () => props.tree,
  async () => {
    if (!canAnimate()) return
    const gsap = await loadGsap()
    const was = before
    await nextTick()
    if (!root.value) return
    for (const element of root.value.querySelectorAll('.node.is-changed circle, .node.is-found circle')) {
      gsap.fromTo(element, { attr: { r: RADIUS + 6 } }, { attr: { r: RADIUS }, duration: 0.3, ease: 'steps(4)', overwrite: true })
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

// A wide tree scrolls; keep the node being looked at in view, without moving the page.
watch(
  () => props.tree,
  async () => {
    await nextTick()
    const box = scroller.value
    const focus = box?.querySelector('.node.is-active circle, .node.is-changed circle, .node.is-found circle')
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

const labelWidth = (text) => Math.max(30, text.length * 7.6 + 10)
</script>

<template>
  <div ref="root" class="bintree">
    <p class="bintree-name label">{{ tree.name }}</p>

    <div ref="scroller" class="bintree-scroll" tabindex="0" role="region" :aria-label="tree.name">
      <p v-if="nodes.length === 0" class="bintree-empty mono">empty: no nodes</p>
      <svg v-else class="bintree-picture" role="img" :aria-label="description" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`">
        <defs>
          <marker :id="`${markerId}-tip`" class="edge-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" />
          </marker>
          <marker :id="`${markerId}-changed`" class="edge-tip is-rewired" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" />
          </marker>
        </defs>

        <line
          v-for="edge in edges"
          :key="edge.key"
          class="edge"
          :class="{ 'is-rewired': edge.rewired }"
          :x1="edge.x1"
          :y1="edge.y1"
          :x2="edge.x2"
          :y2="edge.y2"
          :marker-end="arrows ? `url(#${markerId}-${edge.rewired ? 'changed' : 'tip'})` : undefined"
        />

        <g v-for="node in nodes" :key="node.id" class="node" :class="[`is-${node.state}`, { 'is-loose': node.depth === null }]">
          <circle :cx="xOf(node)" :cy="yOf(node)" :r="RADIUS" />
          <text class="node-value" :x="xOf(node)" :y="yOf(node) + 6" text-anchor="middle">{{ formatValue(node.value) }}</text>
          <text v-if="node.note" class="node-note" :x="xOf(node)" :y="yOf(node) + RADIUS + 14" text-anchor="middle">{{ node.note }}</text>
        </g>

        <template v-for="[id, names] in labelsAt" :key="id">
          <g v-for="(name, row) in names" :key="name" class="pointer-label" :data-label="name" :data-x="xOf(byId.get(id))" :data-y="yOf(byId.get(id))">
            <rect :x="xOf(byId.get(id)) - labelWidth(name) / 2" :y="yOf(byId.get(id)) - RADIUS - (row + 1) * LABEL" :width="labelWidth(name)" :height="LABEL - 4" />
            <text :x="xOf(byId.get(id))" :y="yOf(byId.get(id)) - RADIUS - (row + 1) * LABEL + 12" text-anchor="middle">{{ name }}</text>
          </g>
        </template>
      </svg>
    </div>

    <p v-if="tree.visit.length > 0" class="visit mono" aria-hidden="true">
      <span class="visit-label label">visited</span>
      <span v-for="(value, index) in tree.visit" :key="index" class="visit-item" :class="{ 'is-last': index === tree.visit.length - 1 }">{{ formatValue(value) }}</span>
    </p>
  </div>
</template>

<style scoped>
.bintree {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.bintree-name {
  margin: 0;
  color: var(--text-soft);
}

.bintree-scroll {
  position: relative;
  max-block-size: 30rem;
  overflow: auto;
  padding-block-end: var(--space-1);
}

.bintree-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.bintree-empty {
  margin: 0;
  padding: var(--space-3);
  border: var(--border-dashed);
  color: var(--text-soft);
}

/* Drawn at its real size, never shrunk to fit: a wide tree scrolls instead. */
.bintree-picture {
  display: block;
  max-width: none;
  overflow: visible;
  font-family: var(--font-mono);
}

.edge {
  stroke: var(--line);
  stroke-width: var(--border-thin);
}

.edge.is-rewired {
  stroke: var(--text-accent);
  stroke-width: var(--border-base);
}

.edge-tip path {
  fill: var(--line);
}

.edge-tip.is-rewired path {
  fill: var(--text-accent);
}

.node circle {
  fill: var(--viz-idle);
  stroke: var(--line);
  stroke-width: var(--border-thin);
}

.node-value {
  fill: var(--viz-on-idle);
  font-size: var(--font-size-sm);
  font-weight: var(--weight-bold);
}

/* A halo in the colour of the stage, so a line passing behind a note does not cross its letters. */
.node-note {
  fill: var(--text-soft);
  font-size: var(--font-size-xs);
  paint-order: stroke;
  stroke: var(--surface-page);
  stroke-width: var(--border-base);
  stroke-linejoin: round;
}

.node.is-active circle {
  fill: var(--viz-active);
  stroke-width: var(--border-base);
}

.node.is-active .node-value {
  fill: var(--viz-on-active);
}

.node.is-compared circle {
  fill: var(--viz-compare);
}

.node.is-compared .node-value {
  fill: var(--viz-on-compare);
}

.node.is-changed circle,
.node.is-found circle {
  fill: var(--viz-found);
  stroke-width: var(--border-base);
}

.node.is-changed .node-value,
.node.is-found .node-value {
  fill: var(--viz-on-found);
}

.node.is-done circle {
  fill: var(--viz-done);
}

.node.is-done .node-value {
  fill: var(--viz-on-done);
}

.node.is-removed circle,
.node.is-loose circle {
  fill: var(--viz-discarded);
  stroke-dasharray: 5 3;
}

.node.is-removed .node-value,
.node.is-loose .node-value {
  fill: var(--viz-on-discarded);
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

/* The order nodes were visited in, one box each, the newest marked. */
.visit {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1);
  margin: 0;
}

.visit-label {
  margin-inline-end: var(--space-2);
  color: var(--text-soft);
}

.visit-item {
  min-inline-size: 2rem;
  padding: 0 var(--space-1);
  border: var(--border-light);
  background: var(--viz-done);
  color: var(--viz-on-done);
  text-align: center;
  font-weight: var(--weight-bold);
}

.visit-item.is-last {
  background: var(--viz-found);
  color: var(--viz-on-found);
}
</style>
