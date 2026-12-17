<script setup>
// A level-order traversal of the example tree, part way through: 8 and 3 have
// been visited, and 10, 1 and 6 wait in the queue, 10 at the front. 14 has
// not joined yet; it joins behind 6 when 10 is visited.
const levelY = [52, 126, 200]
const nodes = [
  { value: 8, x: 270, level: 0, parent: null, state: 'visited' },
  { value: 3, x: 190, level: 1, parent: 8, state: 'visited' },
  { value: 10, x: 350, level: 1, parent: 8, state: 'waiting' },
  { value: 1, x: 145, level: 2, parent: 3, state: 'waiting' },
  { value: 6, x: 235, level: 2, parent: 3, state: 'waiting' },
  { value: 14, x: 395, level: 2, parent: 10, state: 'later' },
]
const byValue = Object.fromEntries(nodes.map((node) => [node.value, node]))
const kind = { visited: 'fig-done', waiting: 'fig-sunk', later: 'fig-sheet' }
const radius = 22
const queue = [10, 1, 6]
const queueLeft = 130
const cell = 44

const description =
  'The example tree drawn in three levels, marked level 0, level 1 and level 2: 8 on level 0; 3 and 10 on level 1; 1, 6 and 14 on level 2. ' +
  'A level-order traversal is part way through. 8 and 3 are shaded as visited, and a note says “visited: 8 3”. ' +
  '10, 1 and 6 are waiting in the queue, drawn under the tree as three boxes in a row: 10 at the front, marked “front”, then 1, then 6. ' +
  '14 has not joined the queue yet: it joins behind 6 when 10 is visited.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 310" role="img" :aria-label="description">
    <g v-for="(y, level) in levelY" :key="`level-${level}`">
      <line class="fig-line-thin" x1="96" :y1="y" x2="110" :y2="y" />
      <text class="fig-soft" x="20" :y="y + 5" font-size="14">level {{ level }}</text>
    </g>

    <line
      v-for="node in nodes.filter((candidate) => candidate.parent !== null)"
      :key="`link-${node.value}`"
      class="fig-line-thin"
      :x1="byValue[node.parent].x"
      :y1="levelY[byValue[node.parent].level] + radius"
      :x2="node.x"
      :y2="levelY[node.level] - radius"
    />
    <g v-for="node in nodes" :key="node.value">
      <circle :class="kind[node.state]" :cx="node.x" :cy="levelY[node.level]" :r="radius" />
      <text class="fig-title" :x="node.x" :y="levelY[node.level] + 6" font-size="17" text-anchor="middle">{{ node.value }}</text>
    </g>

    <text class="fig-title" x="20" y="272" font-size="16">queue</text>
    <g v-for="(value, index) in queue" :key="`queue-${value}`">
      <rect class="fig-sunk" :x="queueLeft + index * cell" y="248" :width="cell" height="36" />
      <text class="fig-title" :x="queueLeft + index * cell + cell / 2" y="272" font-size="16" text-anchor="middle">{{ value }}</text>
    </g>
    <text class="fig-note" :x="queueLeft + cell / 2" y="302" font-size="14" text-anchor="middle">front</text>

    <text class="fig-note" x="330" y="272" font-size="15">visited: 8 3</text>
  </svg>
</template>
