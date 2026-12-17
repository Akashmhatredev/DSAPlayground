<script setup>
// The recursion tree of fib(4): nine calls, each drawn under the call that
// made it, with the calls that repeat an earlier one shaded.
const nodes = [
  { id: 'a', label: 'fib(4)', x: 250, y: 30, parent: null },
  { id: 'b', label: 'fib(3)', x: 140, y: 100, parent: 'a' },
  { id: 'c', label: 'fib(2)', x: 380, y: 100, parent: 'a', again: true },
  { id: 'd', label: 'fib(2)', x: 80, y: 170, parent: 'b' },
  { id: 'e', label: 'fib(1)', x: 210, y: 170, parent: 'b', again: true },
  { id: 'f', label: 'fib(1)', x: 330, y: 170, parent: 'c', again: true },
  { id: 'g', label: 'fib(0)', x: 440, y: 170, parent: 'c', again: true },
  { id: 'h', label: 'fib(1)', x: 30, y: 240, parent: 'd' },
  { id: 'i', label: 'fib(0)', x: 140, y: 240, parent: 'd' },
]
const byId = Object.fromEntries(nodes.map((node) => [node.id, node]))
const edges = nodes.filter((node) => node.parent).map((node) => ({ from: byId[node.parent], to: node }))
const width = 74

const description =
  'The recursion tree of fib(4): nine boxes. At the top, fib(4). It calls fib(3) and fib(2). fib(3) calls fib(2) and fib(1). ' +
  'The fib(2) on the left calls fib(1) and fib(0); the fib(2) on the right calls fib(1) and fib(0) too. ' +
  'Four boxes are shaded and marked “again”: the second fib(2), and the fib(1) and fib(0) calls that repeat work already done on the left. ' +
  'A note says: only 5 different calls, but 9 calls made.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 320" role="img" :aria-label="description">
    <line v-for="edge in edges" :key="edge.to.id" class="fig-line-thin" :x1="edge.from.x + width / 2" :y1="edge.from.y + 34" :x2="edge.to.x + width / 2" :y2="edge.to.y" />
    <g v-for="node in nodes" :key="node.id">
      <rect :class="node.again ? 'fig-sunk' : 'fig-sheet'" :x="node.x" :y="node.y" :width="width" height="34" />
      <text class="fig-title" :x="node.x + width / 2" :y="node.y + 23" font-size="15" text-anchor="middle">{{ node.label }}</text>
      <text v-if="node.again" class="fig-note" :x="node.x + width / 2" :y="node.y - 5" font-size="12" text-anchor="middle">again</text>
    </g>
    <text class="fig-body" x="250" y="300" font-size="15">only 5 different calls, but 9 calls made</text>
  </svg>
</template>
