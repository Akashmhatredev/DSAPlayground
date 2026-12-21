<script setup>
// Dijkstra's algorithm from A on the lesson's example, after A and C have been
// settled: B has been lowered from 4 to 3 through C, and the heap's top entry,
// [3, B], is the one taken next.
const nodes = [
  { id: 'A', x: 45, y: 150, state: 'fig-done', dist: '0', tagY: 108 },
  { id: 'B', x: 150, y: 60, state: 'fig-active', dist: '4 → 3', tagY: 24 },
  { id: 'C', x: 150, y: 240, state: 'fig-done', dist: '1', tagY: 290 },
  { id: 'D', x: 265, y: 150, state: 'fig-sheet', dist: '9', tagY: 108 },
  { id: 'E', x: 360, y: 150, state: 'fig-sheet', dist: '∞', tagY: 108 },
]
const at = Object.fromEntries(nodes.map((node) => [node.id, node]))
const links = [
  ['A', 'B', 4],
  ['A', 'C', 1],
  ['C', 'B', 2],
  ['B', 'D', 5],
  ['C', 'D', 8],
  ['D', 'E', 3],
]
const middle = ([a, b]) => ({ x: (at[a].x + at[b].x) / 2, y: (at[a].y + at[b].y) / 2 })
const heap = [
  { text: '[3, B]', state: 'fig-active' },
  { text: '[4, B]', state: 'fig-sunk' },
  { text: '[9, D]', state: 'fig-sunk' },
]

const description =
  'The example graph during Dijkstra’s algorithm from A, after A and C have been settled. ' +
  'Five nodes and six links: A to B weight 4, A to C weight 1, C to B weight 2, B to D weight 5, C to D weight 8, and D to E weight 3. ' +
  'A and C are shaded as settled, with distances 0 and 1; a note says “settled: A, C”. ' +
  'B is shaded as the next to settle. Its distance is written “4 → 3”: it was lowered from 4 to 3 by the way through C. ' +
  'D’s distance so far is 9, and E has none yet, written ∞. ' +
  'On the right, the heap holds three entries, smallest on top: [3, B], then [4, B], then [9, D]. A note under it says “top: taken next”.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 300" role="img" :aria-label="description">
    <line v-for="link in links" :key="`${link[0]}${link[1]}`" class="fig-line-thin" :x1="at[link[0]].x" :y1="at[link[0]].y" :x2="at[link[1]].x" :y2="at[link[1]].y" />
    <g v-for="link in links" :key="`weight-${link[0]}${link[1]}`">
      <rect class="fig-sheet" :x="middle(link).x - 14" :y="middle(link).y - 13" width="28" height="26" />
      <text :x="middle(link).x" :y="middle(link).y + 5" font-size="14" text-anchor="middle">{{ link[2] }}</text>
    </g>
    <g v-for="node in nodes" :key="node.id">
      <circle :class="node.state" :cx="node.x" :cy="node.y" r="22" />
      <text class="fig-title" :x="node.x" :y="node.y + 6" font-size="17" text-anchor="middle">{{ node.id }}</text>
      <text class="fig-note" :x="node.x" :y="node.tagY" font-size="16" text-anchor="middle">{{ node.dist }}</text>
    </g>

    <text class="fig-title" x="482" y="40" font-size="16" text-anchor="middle">heap</text>
    <g v-for="(entry, index) in heap" :key="entry.text">
      <rect :class="entry.state" x="427" :y="56 + index * 42" width="110" height="34" />
      <text :x="482" :y="79 + index * 42" font-size="15" text-anchor="middle">{{ entry.text }}</text>
    </g>
    <text class="fig-note" x="482" y="208" font-size="15" text-anchor="middle">top: taken next</text>
    <text class="fig-note" x="482" y="262" font-size="15" text-anchor="middle">settled: A, C</text>
  </svg>
</template>
