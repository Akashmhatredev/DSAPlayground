<script setup>
// The calls of fib(5) with a memo: nine calls, the two answered from the memo
// drawn dashed and marked "remembered", and the memo beside the tree.
const width = 70
const nodes = [
  { id: 'a', label: 'fib(5)', x: 310, level: 0, parent: null },
  { id: 'b', label: 'fib(4)', x: 200, level: 1, parent: 'a' },
  { id: 'c', label: 'fib(3)', x: 420, level: 1, parent: 'a', remembered: true },
  { id: 'd', label: 'fib(3)', x: 130, level: 2, parent: 'b' },
  { id: 'e', label: 'fib(2)', x: 270, level: 2, parent: 'b', remembered: true },
  { id: 'f', label: 'fib(2)', x: 80, level: 3, parent: 'd' },
  { id: 'g', label: 'fib(1)', x: 180, level: 3, parent: 'd' },
  { id: 'h', label: 'fib(1)', x: 40, level: 4, parent: 'f' },
  { id: 'i', label: 'fib(0)', x: 120, level: 4, parent: 'f' },
]
const top = (node) => 34 + node.level * 62
const byId = Object.fromEntries(nodes.map((node) => [node.id, node]))
const edges = nodes.filter((node) => node.parent).map((node) => ({ from: byId[node.parent], to: node }))
const memo = ['2 → 1', '3 → 2', '4 → 3', '5 → 5']

const description =
  'The calls of fib(5) with a memo, drawn as a tree. At the top, fib(5) calls fib(4) and fib(3). fib(4) calls fib(3) and fib(2). ' +
  'The fib(3) under fib(4) calls fib(2) and fib(1), and that fib(2) calls fib(1) and fib(0). ' +
  'Two boxes are dashed and shaded and marked “remembered”: the fib(3) called by fib(5) and the fib(2) called by fib(4). They were answered from the memo, so nothing hangs under them. ' +
  'Beside the tree, the memo holds four answers, each written once: 2 → 1, 3 → 2, 4 → 3 and 5 → 5. An arrow runs from the remembered fib(3) to the line 3 → 2 it was read from. ' +
  'A note says: 9 calls, not 15.'
</script>

<template>
  <svg class="figure" viewBox="0 0 640 350" role="img" :aria-label="description">
    <line v-for="edge in edges" :key="edge.to.id" class="fig-line-thin" :x1="edge.from.x" :y1="top(edge.from) + 34" :x2="edge.to.x" :y2="top(edge.to)" />
    <g v-for="node in nodes" :key="node.id">
      <rect :class="node.remembered ? 'fig-sunk' : 'fig-sheet'" :x="node.x - width / 2" :y="top(node)" :width="width" height="34" :stroke-dasharray="node.remembered ? '7 5' : null" />
      <text class="fig-title" :x="node.x" :y="top(node) + 23" font-size="15" text-anchor="middle">{{ node.label }}</text>
      <text v-if="node.remembered" class="fig-note" :x="node.x" :y="top(node) + 54" font-size="15" text-anchor="middle">remembered</text>
    </g>

    <text class="fig-title" x="560" y="28" font-size="17" text-anchor="middle">memo</text>
    <g v-for="(entry, index) in memo" :key="entry">
      <rect class="fig-sheet" x="505" :y="40 + index * 44" width="110" height="34" />
      <text :x="560" :y="63 + index * 44" font-size="16" text-anchor="middle">{{ entry }}</text>
    </g>
    <path class="fig-pen" d="M459 113 C 478 113, 484 101, 499 101" />
    <path class="fig-pen" d="M499 101 l-9 -6 m9 6 l-9 5" />

    <text class="fig-body" x="420" y="330" font-size="17" text-anchor="middle">9 calls, not 15</text>
  </svg>
</template>
