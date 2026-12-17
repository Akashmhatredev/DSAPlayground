<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { listInWords } from '@/utils/words'
import { layoutTree } from '../treeLayout'

// A prefix tree (a trie): an empty node at the top, and under it one node for
// each letter, so that words starting with the same letters share the same
// path. A node where a stored word ends has a second ring. Every node keeps
// its place for the whole run (the layout comes from every node the run ever
// had), so the tree grows and shrinks without anything sliding about.
const props = defineProps({
  /** A step's prefix tree: { name, nodes: [{ id, parent, char, end, state }], pointers, word }. See trace.js. */
  trie: { type: Object, required: true },
  /** Every node of the whole run, [{ id, parent }], which decides where each one is drawn. */
  whole: { type: Array, required: true },
})

const RADIUS = 16
const COLUMN = 44
const ROW = 60
const PAD = 14
const LABEL = 20

const scroller = ref(null)
const layout = computed(() => layoutTree(props.whole))
const width = computed(() => PAD * 2 + RADIUS * 2 + Math.max(0, layout.value.columns - 1) * COLUMN)
const height = computed(() => PAD + LABEL + Math.max(1, layout.value.rows) * ROW - (ROW - RADIUS * 2) + PAD + 6)
const place = (id) => layout.value.places.get(id) ?? { column: 0, row: 0 }
const xOf = (id) => PAD + RADIUS + place(id).column * COLUMN
const yOf = (id) => PAD + LABEL + RADIUS + place(id).row * ROW

const byId = computed(() => new Map(props.trie.nodes.map((node) => [node.id, node])))
const labels = computed(() => {
  const at = new Map()
  for (const pointer of props.trie.pointers) at.set(pointer.node, [...(at.get(pointer.node) ?? []), pointer.name])
  return at
})

/** The letters on the path from the top down to a node. */
function spelled(id) {
  let text = ''
  for (let at = byId.value.get(id); at && at.parent !== null; at = byId.value.get(at.parent)) text = at.char + text
  return text
}

const stateWords = { active: 'being looked at', compared: 'being compared', changed: 'just added', found: 'found', done: 'done', removed: 'just taken away' }

const description = computed(() => {
  const nodes = props.trie.nodes
  const words = nodes.filter((node) => node.end).map((node) => spelled(node.id)).sort()
  const parts = [`${props.trie.name}: ${nodes.length - 1 < 1 ? 'no letters yet' : `${nodes.length - 1} letter ${nodes.length - 1 === 1 ? 'node' : 'nodes'} under the empty top node`}.`]
  parts.push(words.length ? `Words stored: ${listInWords(words)}.` : 'No words are stored.')
  const marked = nodes.filter((node) => stateWords[node.state]).map((node) => `the path ${spelled(node.id) || '(the top)'} is ${stateWords[node.state]}`)
  if (marked.length) parts.push(`${marked.join('; ')}.`)
  if (props.trie.word) parts.push(`The word in hand is ${props.trie.word}.`)
  return parts.join(' ')
})

// Keep the node being looked at in view, without moving the page.
watch(
  () => props.trie,
  async () => {
    await nextTick()
    const box = scroller.value
    const focus = box?.querySelector('.node.is-active circle, .node.is-changed circle, .node.is-found circle')
    if (!box || !focus) return
    const area = box.getBoundingClientRect()
    const spot = focus.getBoundingClientRect()
    if (spot.left < area.left) box.scrollLeft -= area.left - spot.left + 24
    else if (spot.right > area.right) box.scrollLeft += spot.right - area.right + 24
  },
)
</script>

<template>
  <div class="trie">
    <p class="trie-name label">
      {{ trie.name }}
      <span v-if="trie.word" class="trie-word mono">word: {{ trie.word }}</span>
    </p>
    <div ref="scroller" class="trie-scroll" tabindex="0" role="region" :aria-label="trie.name">
      <svg class="trie-picture" role="img" :aria-label="description" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`">
        <line
          v-for="node in trie.nodes.filter((candidate) => candidate.parent !== null && byId.has(candidate.parent))"
          :key="`edge-${node.id}`"
          class="edge"
          :class="`to-${node.state}`"
          :x1="xOf(node.parent)"
          :y1="yOf(node.parent) + RADIUS"
          :x2="xOf(node.id)"
          :y2="yOf(node.id) - RADIUS"
        />
        <g v-for="node in trie.nodes" :key="node.id" class="node" :class="[`is-${node.state}`, { 'is-end': node.end, 'is-top': node.parent === null }]">
          <circle v-if="node.end" class="node-ring" :cx="xOf(node.id)" :cy="yOf(node.id)" :r="RADIUS + 4" />
          <circle :cx="xOf(node.id)" :cy="yOf(node.id)" :r="node.parent === null ? RADIUS / 2 : RADIUS" />
          <text v-if="node.parent !== null" class="node-char" :x="xOf(node.id)" :y="yOf(node.id) + 5" text-anchor="middle">{{ node.char }}</text>
          <text
            v-for="(name, row) in labels.get(node.id) ?? []"
            :key="name"
            class="node-label"
            :x="xOf(node.id) + RADIUS + 6"
            :y="yOf(node.id) - RADIUS + 4 + row * 13"
          >
            {{ name }}
          </text>
        </g>
      </svg>
    </div>
    <p class="trie-key mono" aria-hidden="true">two rings: a word ends here</p>
  </div>
</template>

<style scoped>
.trie {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.trie-name {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-3);
  margin: 0;
  color: var(--text-soft);
}

.trie-word {
  color: var(--text);
  text-transform: none;
}

.trie-scroll {
  position: relative;
  max-block-size: 30rem;
  overflow: auto;
}

.trie-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.trie-picture {
  display: block;
  max-width: none;
  overflow: visible;
  font-family: var(--font-mono);
}

.edge {
  stroke: var(--line);
  stroke-width: var(--border-thin);
}

.edge.to-active,
.edge.to-found,
.edge.to-changed {
  stroke-width: var(--border-base);
}

.edge.to-removed {
  stroke-dasharray: 4 4;
}

.node circle {
  fill: var(--viz-idle);
  stroke: var(--line);
  stroke-width: var(--border-thin);
}

.node .node-ring {
  fill: none;
}

.node.is-top circle {
  fill: var(--surface-inverse);
}

.node-char {
  fill: var(--viz-on-idle);
  font-size: var(--font-size-sm);
  font-weight: var(--weight-bold);
}

.node-label {
  fill: var(--text-accent);
  font-size: var(--font-size-xs);
  font-weight: var(--weight-bold);
  paint-order: stroke;
  stroke: var(--surface-page);
  stroke-width: var(--border-base);
  stroke-linejoin: round;
}

.node.is-active circle:not(.node-ring) {
  fill: var(--viz-active);
}

.node.is-active .node-char {
  fill: var(--viz-on-active);
}

.node.is-changed circle:not(.node-ring),
.node.is-found circle:not(.node-ring) {
  fill: var(--viz-found);
}

.node.is-changed .node-char,
.node.is-found .node-char {
  fill: var(--viz-on-found);
}

.node.is-done circle:not(.node-ring) {
  fill: var(--viz-done);
}

.node.is-done .node-char {
  fill: var(--viz-on-done);
}

.node.is-removed circle:not(.node-ring) {
  fill: var(--viz-discarded);
  stroke-dasharray: 4 3;
}

.node.is-removed .node-char {
  fill: var(--viz-on-discarded);
}

.trie-key {
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-xs);
}
</style>
