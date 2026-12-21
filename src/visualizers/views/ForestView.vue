<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { listInWords } from '@/utils/words'
import { canAnimate, loadGsap, loadedGsap } from '../motion'
import { layoutTree } from '../treeLayout'

// The groups of a union-find, drawn as trees side by side: every item points
// up to its parent, and the item at the top of each tree names its group.
// The trees are laid out again at every step, because joining two groups
// hangs one whole tree under the other.
const props = defineProps({
  /** A step's forest: { name, nodes: [{ id, parent, size, state }], pointers }. See trace.js. */
  forest: { type: Object, required: true },
})

const RADIUS = 17
const COLUMN = 46
const ROW = 66
const LABEL = 18
const PAD = 10

const markerId = useId()
const root = ref(null)

const byId = computed(() => new Map(props.forest.nodes.map((node) => [node.id, node])))
const isTop = (node) => node.parent === node.id

// Parents before children, each tree's top first, in the order of the items.
const ordered = computed(() => {
  const children = new Map(props.forest.nodes.map((node) => [node.id, []]))
  for (const node of props.forest.nodes) if (!isTop(node)) children.get(node.parent).push(node.id)
  const order = []
  const queue = props.forest.nodes.filter(isTop).map((node) => node.id)
  while (queue.length) {
    const id = queue.shift()
    order.push({ id, parent: isTop(byId.value.get(id)) ? null : byId.value.get(id).parent })
    queue.push(...children.get(id))
  }
  return order
})
const layout = computed(() => layoutTree(ordered.value))
const labelsAt = computed(() => {
  const at = new Map()
  for (const pointer of props.forest.pointers) at.set(pointer.node, [...(at.get(pointer.node) ?? []), pointer.name])
  return at
})
const labelRows = computed(() => Math.max(1, ...[...labelsAt.value.values()].map((names) => names.length)))
// The top of a group shows its size just above it, so names given to it sit one line higher.
const lift = (id) => (isTop(byId.value.get(id)) && byId.value.get(id).size !== null ? 14 : 0)
const top = computed(() => PAD + labelRows.value * LABEL + RADIUS + 14)

// A gap of half a column between trees, so that each group stands apart.
const treeOf = (id) => {
  let at = byId.value.get(id)
  while (!isTop(at)) at = byId.value.get(at.parent)
  return at.id
}
const gaps = computed(() => {
  const tops = props.forest.nodes.filter(isTop).map((node) => node.id)
  return new Map(tops.map((id, position) => [id, position * 0.5]))
})
const xOf = (id) => PAD + RADIUS + (layout.value.places.get(id).column + gaps.value.get(treeOf(id))) * COLUMN
const yOf = (id) => top.value + layout.value.places.get(id).row * ROW
const width = computed(() => PAD * 2 + RADIUS * 2 + Math.max(0, layout.value.columns - 1 + (gaps.value.size - 1) * 0.5) * COLUMN)
const height = computed(() => top.value + Math.max(0, layout.value.rows - 1) * ROW + RADIUS + PAD + 16)

const arrows = computed(() =>
  props.forest.nodes
    .filter((node) => !isTop(node))
    .map((node) => {
      const [x1, y1, x2, y2] = [xOf(node.id), yOf(node.id), xOf(node.parent), yOf(node.parent)]
      const length = Math.hypot(x2 - x1, y2 - y1) || 1
      return {
        key: node.id,
        x1: x1 + ((x2 - x1) / length) * RADIUS,
        y1: y1 + ((y2 - y1) / length) * RADIUS,
        x2: x2 - ((x2 - x1) / length) * (RADIUS + 3),
        y2: y2 - ((y2 - y1) / length) * (RADIUS + 3),
        changed: node.state === 'changed',
      }
    }),
)

const words = { active: 'being looked at', found: 'the top of its group', changed: 'just moved', compared: 'being compared', done: 'done' }

const description = computed(() => {
  const groups = props.forest.nodes.filter(isTop).map((topNode) => {
    const members = props.forest.nodes.filter((node) => treeOf(node.id) === topNode.id)
    const links = members.filter((node) => !isTop(node)).map((node) => `${node.id} points to ${node.parent}`)
    return `the group of ${topNode.id}${topNode.size === null ? '' : `, size ${topNode.size}`}: ${listInWords(members.map((node) => String(node.id)))}${links.length ? `, where ${listInWords(links)}` : ''}`
  })
  const states = props.forest.nodes.filter((node) => words[node.state]).map((node) => `${node.id} is ${words[node.state]}`)
  const pointers = props.forest.pointers.map((pointer) => `${pointer.name} is ${pointer.node}`)
  return `${props.forest.name}: ${groups.length === 1 ? 'one group' : `${groups.length} groups`}. ${groups.join('; ')}.${states.length ? ` ${listInWords(states)}.` : ''}${pointers.length ? ` ${listInWords(pointers)}.` : ''}`
})

watch(
  () => props.forest,
  async () => {
    if (!canAnimate()) return
    const gsap = await loadGsap()
    await nextTick()
    for (const element of root.value?.querySelectorAll('.node.is-changed circle, .node.is-found circle') ?? []) {
      gsap.fromTo(element, { attr: { r: RADIUS + 5 } }, { attr: { r: RADIUS }, duration: 0.3, ease: 'steps(4)', overwrite: true })
    }
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})

const labelWidth = (text) => Math.max(26, text.length * 7.4 + 10)
</script>

<template>
  <div ref="root" class="forest">
    <p class="forest-name label">{{ forest.name }}</p>
    <div class="forest-scroll" tabindex="0" role="region" :aria-label="forest.name">
      <svg class="forest-picture" role="img" :aria-label="description" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`">
        <defs>
          <marker :id="`${markerId}-tip`" class="tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" />
          </marker>
          <marker :id="`${markerId}-changed`" class="tip is-changed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" />
          </marker>
        </defs>

        <line
          v-for="arrow in arrows"
          :key="arrow.key"
          class="arrow"
          :class="{ 'is-changed': arrow.changed }"
          :x1="arrow.x1"
          :y1="arrow.y1"
          :x2="arrow.x2"
          :y2="arrow.y2"
          :marker-end="`url(#${markerId}-${arrow.changed ? 'changed' : 'tip'})`"
        />

        <g v-for="node in forest.nodes" :key="node.id" class="node" :class="[`is-${node.state}`, { 'is-top': isTop(node) }]">
          <circle :cx="xOf(node.id)" :cy="yOf(node.id)" :r="RADIUS" />
          <text class="node-name" :x="xOf(node.id)" :y="yOf(node.id) + 5" text-anchor="middle">{{ node.id }}</text>
          <text v-if="isTop(node) && node.size !== null" class="node-note" :x="xOf(node.id)" :y="yOf(node.id) - RADIUS - 5" text-anchor="middle">size {{ node.size }}</text>
        </g>

        <template v-for="[id, names] in labelsAt" :key="id">
          <g v-for="(name, row) in names" :key="name" class="pointer-label">
            <rect :x="xOf(id) - labelWidth(name) / 2" :y="yOf(id) - RADIUS - (row + 1) * LABEL - 1 - lift(id)" :width="labelWidth(name)" :height="LABEL - 3" />
            <text :x="xOf(id)" :y="yOf(id) - RADIUS - (row + 1) * LABEL + 10 - lift(id)" text-anchor="middle">{{ name }}</text>
          </g>
        </template>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.forest {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.forest-name {
  margin: 0;
  color: var(--text-soft);
}

.forest-scroll {
  overflow: auto;
  max-block-size: 26rem;
  padding-block-end: var(--space-1);
}

.forest-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.forest-picture {
  display: block;
  max-width: none;
  overflow: visible;
  font-family: var(--font-mono);
}

.arrow {
  stroke: var(--line);
  stroke-width: 1.5;
}

.arrow.is-changed {
  stroke: var(--text-accent);
  stroke-width: 3;
}

.tip path {
  fill: var(--line);
}

.tip.is-changed path {
  fill: var(--text-accent);
}

.node circle {
  fill: var(--viz-idle);
  stroke: var(--line);
  stroke-width: 1.5;
}

/* The top of a group has a heavier ring. */
.node.is-top circle {
  stroke-width: 3;
}

.node-name {
  fill: var(--viz-on-idle);
  font-size: var(--font-size-sm);
  font-weight: var(--weight-bold);
}

.node-note {
  fill: var(--text-soft);
  font-size: var(--font-size-xs);
}

.node.is-active circle {
  fill: var(--viz-active);
}

.node.is-active .node-name {
  fill: var(--viz-on-active);
}

.node.is-compared circle {
  fill: var(--viz-compare);
}

.node.is-compared .node-name {
  fill: var(--viz-on-compare);
}

.node.is-found circle,
.node.is-changed circle {
  fill: var(--viz-found);
}

.node.is-found .node-name,
.node.is-changed .node-name {
  fill: var(--viz-on-found);
}

.node.is-done circle {
  fill: var(--viz-done);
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
