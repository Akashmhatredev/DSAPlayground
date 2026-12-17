<script setup>
// The prefix tree for car, cat and card. One node per letter; the three words
// share c and a. Nodes where a word ends are shaded: r (car), t (cat), d (card).
const nodes = [
  { id: 'root', letter: '', x: 150, y: 36, parent: null, end: false },
  { id: 'c', letter: 'c', x: 150, y: 96, parent: 'root', end: false },
  { id: 'a', letter: 'a', x: 150, y: 156, parent: 'c', end: false },
  { id: 'r', letter: 'r', x: 100, y: 216, parent: 'a', end: true },
  { id: 't', letter: 't', x: 200, y: 216, parent: 'a', end: true },
  { id: 'd', letter: 'd', x: 100, y: 276, parent: 'r', end: true },
]
const byId = Object.fromEntries(nodes.map((node) => [node.id, node]))
const radius = 20
const words = ['car', 'cat', 'card']

const description =
  'A prefix tree holding the words car, cat and card. At the top is the root node, an empty circle with no letter. ' +
  'Below it is one node for c, and below that one node for a; a bracket beside these two says they are shared by all three words. ' +
  'Under a the tree splits: r on the left and t on the right. Under r is d. ' +
  'The nodes r, t and d are shaded, and a key says that a shaded node is the end of a word: car ends at r, cat at t and card at d. ' +
  'On the right, the stored words are listed, car, cat and card, with a note: 5 letter nodes.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <line
      v-for="node in nodes.filter((candidate) => candidate.parent)"
      :key="`link-${node.id}`"
      class="fig-line-thin"
      :x1="byId[node.parent].x"
      :y1="byId[node.parent].y + radius"
      :x2="node.x"
      :y2="node.y - radius"
    />
    <g v-for="node in nodes" :key="node.id">
      <circle :class="node.end ? 'fig-found' : 'fig-sheet'" :cx="node.x" :cy="node.y" :r="radius" />
      <text class="fig-title" :x="node.x" :y="node.y + 6" font-size="18" text-anchor="middle">{{ node.letter }}</text>
    </g>

    <text class="fig-note" x="118" y="41" font-size="14" text-anchor="end">root node</text>
    <path class="fig-pen" d="M124 80 Q116 80 116 92 L116 160 Q116 172 124 172" />
    <text class="fig-note" x="108" y="122" font-size="14" text-anchor="end">shared by</text>
    <text class="fig-note" x="108" y="140" font-size="14" text-anchor="end">all three</text>

    <text class="fig-title" x="330" y="62" font-size="17">stored words</text>
    <text v-for="(word, index) in words" :key="word" class="fig-body" x="330" :y="94 + index * 28" font-size="16">{{ word }}</text>
    <circle class="fig-found" cx="342" cy="196" r="12" />
    <text class="fig-body" x="364" y="201" font-size="14">end of a word</text>
    <text class="fig-note" x="330" y="250" font-size="15">5 letter nodes</text>
  </svg>
</template>
