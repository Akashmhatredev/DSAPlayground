<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { canAnimate, loadGsap, loadedGsap } from '../motion'
import { layoutTree } from '../treeLayout'

// A tree of calls, drawn as boxes joined by lines: each call under the call
// that made it. Used by RecursionTreeView (calls, with repeated calls marked)
// and BacktrackingTreeView (choices, with dead ends and answers marked).
//
// The places come from the whole run's tree, so nothing moves as the tree
// grows: a step draws only the calls made by then. The SVG is drawn at its
// real size, so the lettering stays readable, and a wide tree scrolls.
const props = defineProps({
  /** This step's tree: { nodes: [{ id, parent, label, choice, state, result, repeated }] }. */
  tree: { type: Object, required: true },
  /** The tree at the end of the run, which decides where every node goes. */
  whole: { type: Object, required: true },
  /** 'calls' or 'choices': what the tree is of, which changes the words. */
  kind: { type: String, default: 'calls' },
  /** The heading above the picture. */
  name: { type: String, required: true },
})

const ROW = 86
const BOX = 44
const GAP = 14
const PAD = 8

const root = ref(null)

const layout = computed(() => layoutTree(props.whole.nodes))
const longest = computed(() => Math.max(4, ...props.whole.nodes.map((node) => Math.max(node.label.length, node.choice.length))))
const boxWidth = computed(() => Math.round(longest.value * 8.6 + 18))
const column = computed(() => boxWidth.value + GAP)
const width = computed(() => Math.max(1, layout.value.columns) * column.value + PAD * 2)
const height = computed(() => Math.max(1, layout.value.rows) * ROW - (ROW - BOX) + PAD * 2)

// Only a tree of calls marks repeats: in a tree of choices, two different
// paths can reach the same partial answer, and that is not repeated work.
const marksRepeats = computed(() => props.kind === 'calls')

const shown = computed(() =>
  props.tree.nodes.map((node) => {
    const place = layout.value.places.get(node.id) ?? { column: 0, row: 0 }
    // A call answered from a memo repeats no work, so it is marked as remembered rather than "again".
    const remembered = Boolean(node.remembered) && marksRepeats.value
    return { ...node, remembered, repeated: node.repeated && marksRepeats.value && !remembered, x: PAD + place.column * column.value, y: PAD + place.row * ROW }
  }),
)
const byId = computed(() => new Map(shown.value.map((node) => [node.id, node])))
const edges = computed(() =>
  shown.value
    .filter((node) => node.parent !== null && byId.value.has(node.parent))
    .map((node) => ({ node, parent: byId.value.get(node.parent) })),
)

const stateWords = computed(() =>
  props.kind === 'choices'
    ? { active: 'trying now', waiting: 'waiting', done: 'undone', dead: 'dead end', solution: 'answer' }
    : { active: 'running', waiting: 'waiting', done: 'returned', dead: 'dead end', solution: 'answer' },
)

/** The second line of a box: what the call gave back, or where it is. */
function second(node) {
  if (node.state === 'done' && node.result !== null) return `→ ${node.result}`
  return stateWords.value[node.state]
}

const description = computed(() => {
  const nodes = shown.value
  if (nodes.length === 0) return `${props.name}: nothing yet.`
  const children = (id) => nodes.filter((node) => node.parent === id)
  const describe = (node) => {
    const extra = [node.choice ? `chosen by ${node.choice}` : '', node.repeated ? 'made before' : '', node.remembered ? 'answered from memory' : '', node.state === 'done' && node.result !== null ? `returned ${node.result}` : stateWords.value[node.state]]
      .filter(Boolean)
      .join(', ')
    const kids = children(node.id)
    return `${node.label} (${extra})${kids.length ? ` made ${kids.map((kid) => kid.label).join(' and ')}` : ''}`
  }
  const repeats = nodes.filter((node) => node.repeated).length
  const remembered = nodes.filter((node) => node.remembered).length
  const active = nodes.find((node) => node.state === 'active')
  const what = props.kind === 'choices' ? 'choices' : 'calls'
  return [
    `${props.name}: ${nodes.length} ${what} so far.`,
    active ? `Now: ${active.label}.` : '',
    repeats ? `${repeats} of them repeat a call made before.` : '',
    remembered ? `${remembered} of them ${remembered === 1 ? 'was' : 'were'} answered from memory.` : '',
    `${nodes.map(describe).join('. ')}.`,
  ]
    .filter(Boolean)
    .join(' ')
})

// A new node grows into place; nothing else moves.
watch(
  () => props.tree.nodes.length,
  async (count, before) => {
    if (!canAnimate() || count <= (before ?? count)) return
    const gsap = await loadGsap()
    await nextTick()
    const last = root.value?.querySelector('.node.is-new')
    if (last) gsap.fromTo(last, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'steps(3)', overwrite: true })
  },
  { flush: 'pre' },
)

onBeforeUnmount(() => {
  if (root.value) loadedGsap()?.killTweensOf(root.value.querySelectorAll('*'))
})

const newest = computed(() => props.tree.nodes.at(-1)?.id ?? null)

// A wide tree scrolls inside its box. Keep the call running now in view, by
// scrolling the box only: the page itself never moves.
const scroller = ref(null)
watch(
  () => props.tree,
  async () => {
    await nextTick()
    const box = scroller.value
    const active = box?.querySelector('.node.is-active .node-box')
    if (!box || !active) return
    const area = box.getBoundingClientRect()
    const node = active.getBoundingClientRect()
    if (node.left < area.left) box.scrollLeft -= area.left - node.left + 16
    else if (node.right > area.right) box.scrollLeft += node.right - area.right + 16
    if (node.top < area.top) box.scrollTop -= area.top - node.top + 16
    else if (node.bottom > area.bottom) box.scrollTop += node.bottom - area.bottom + 16
  },
)
</script>

<template>
  <div ref="root" class="tree">
    <p class="tree-name label">{{ name }}</p>

    <div ref="scroller" class="tree-scroll" tabindex="0" role="region" :aria-label="name">
      <p v-if="tree.nodes.length === 0" class="tree-empty mono">nothing yet</p>
      <svg v-else class="tree-picture" role="img" :aria-label="description" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`">
        <g class="edges">
          <line
            v-for="{ node, parent } in edges"
            :key="`edge-${node.id}`"
            class="edge"
            :class="`to-${node.state}`"
            :x1="parent.x + boxWidth / 2"
            :y1="parent.y + BOX"
            :x2="node.x + boxWidth / 2"
            :y2="node.y"
          />
        </g>

        <g v-for="node in shown" :key="node.id" class="node" :class="[`is-${node.state}`, { 'is-repeated': node.repeated, 'is-remembered': node.remembered, 'is-new': node.id === newest }]">
          <text v-if="node.choice" class="node-choice" :x="node.x + boxWidth / 2" :y="node.y - 6" text-anchor="middle">{{ node.choice }}</text>
          <rect v-if="node.repeated" class="node-echo" :x="node.x + 4" :y="node.y + 4" :width="boxWidth" :height="BOX" />
          <rect class="node-box" :x="node.x" :y="node.y" :width="boxWidth" :height="BOX" />
          <line v-if="node.state === 'dead'" class="node-cross" :x1="node.x" :y1="node.y + BOX" :x2="node.x + boxWidth" :y2="node.y" />
          <text class="node-label" :x="node.x + boxWidth / 2" :y="node.y + 18" text-anchor="middle">{{ node.label }}</text>
          <text class="node-second" :x="node.x + boxWidth / 2" :y="node.y + 35" text-anchor="middle">{{ second(node) }}</text>
          <text v-if="node.repeated" class="node-again" :x="node.x + boxWidth" :y="node.y - 6" text-anchor="end">again</text>
          <text v-if="node.remembered" class="node-remembered" :x="node.x + boxWidth" :y="node.y - 6" text-anchor="end">remembered</text>
        </g>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.tree {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.tree-name {
  margin: 0;
  color: var(--text-soft);
}

.tree-scroll {
  position: relative;
  max-block-size: 32rem;
  overflow: auto;
}

.tree-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.tree-empty {
  margin: 0;
  padding: var(--space-3);
  border: var(--border-dashed);
  color: var(--text-soft);
}

/* Drawn at its real size, not shrunk to fit (the site shrinks pictures by default): a wide tree scrolls instead. */
.tree-picture {
  display: block;
  max-width: none;
  overflow: visible;
  font-family: var(--font-mono);
}

.edge {
  stroke: var(--line);
  stroke-width: var(--border-thin);
}

.edge.to-dead {
  stroke-dasharray: 4 4;
}

.node-box {
  fill: var(--viz-idle);
  stroke: var(--line);
  stroke-width: var(--border-thin);
}

.node-echo {
  fill: var(--viz-discarded);
  stroke: var(--line);
  stroke-width: var(--border-thin);
}

.node-label {
  fill: var(--viz-on-idle);
  font-size: var(--font-size-sm);
  font-weight: var(--weight-bold);
}

.node-second {
  fill: var(--viz-on-idle);
  font-size: var(--font-size-xs);
}

/* A halo in the colour of the stage, so that a line passing behind a label does not cross its letters. */
.node-choice,
.node-again,
.node-remembered {
  fill: var(--text-soft);
  font-size: var(--font-size-xs);
  paint-order: stroke;
  stroke: var(--surface-page);
  stroke-width: var(--border-base);
  stroke-linejoin: round;
}

.node-again {
  fill: var(--text-accent);
  font-weight: var(--weight-bold);
}

.node-remembered {
  font-weight: var(--weight-bold);
}

/* Looked up, not worked out: a dashed box. */
.node.is-remembered .node-box {
  stroke-dasharray: 5 3;
}

.node.is-active .node-box {
  fill: var(--viz-active);
  stroke-width: var(--border-base);
}

.node.is-active .node-label,
.node.is-active .node-second {
  fill: var(--viz-on-active);
}

.node.is-waiting .node-box {
  stroke-dasharray: 5 3;
}

.node.is-done .node-box {
  fill: var(--viz-done);
}

.node.is-done .node-label,
.node.is-done .node-second {
  fill: var(--viz-on-done);
}

.node.is-solution .node-box {
  fill: var(--viz-found);
  stroke-width: var(--border-base);
}

.node.is-solution .node-label,
.node.is-solution .node-second {
  fill: var(--viz-on-found);
}

.node.is-dead .node-box {
  fill: var(--viz-discarded);
}

.node.is-dead .node-label,
.node.is-dead .node-second {
  fill: var(--viz-on-discarded);
}

.node-cross {
  stroke: var(--text-danger);
  stroke-width: var(--border-thin);
}
</style>
