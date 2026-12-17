<script setup>
// The two repairs of a min-heap. Left: 2 added at the end of [3, 5, 8, 7, 9]
// sifts up past 8 and 3. Right: 9 moved to the top of [9, 3, 8, 7, 5] sifts
// down past its smaller child each time, 3 and then 5.
const panels = [
  {
    title: 'sift up',
    words: ['swap with the parent', 'while smaller'],
    centre: 140,
    nodes: [
      { value: 3, x: 140, y: 74, kind: 'fig-found' },
      { value: 5, x: 80, y: 144, kind: 'fig-sheet' },
      { value: 8, x: 200, y: 144, kind: 'fig-found' },
      { value: 7, x: 45, y: 214, kind: 'fig-sheet' },
      { value: 9, x: 115, y: 214, kind: 'fig-sheet' },
      { value: 2, x: 175, y: 214, kind: 'fig-active' },
    ],
    arrows: ['M197 205 q22 -24 12 -42', 'M203 166 l6 -3 l3 7', 'M214 124 q2 -40 -50 -52', 'M171 64 l-7 8 l9 3'],
  },
  {
    title: 'sift down',
    words: ['swap with the smaller child', 'while bigger'],
    centre: 420,
    nodes: [
      { value: 9, x: 420, y: 74, kind: 'fig-active' },
      { value: 3, x: 360, y: 144, kind: 'fig-found' },
      { value: 8, x: 480, y: 144, kind: 'fig-sheet' },
      { value: 7, x: 325, y: 214, kind: 'fig-sheet' },
      { value: 5, x: 395, y: 214, kind: 'fig-found' },
    ],
    arrows: ['M398 66 q-40 2 -50 52', 'M343 111 l5 8 l7 -6', 'M380 160 q30 8 26 30', 'M399 183 l7 8 l5 -9'],
  },
]
const parentOf = (index) => Math.floor((index - 1) / 2)

const description =
  'Two small min-heaps side by side. On the left, titled “sift up”: 3 on top, 5 and 8 under it, 7 and 9 under 5, and the new value 2, shaded, at the end, under 8. ' +
  'Arrows show 2 climbing past 8 and then past 3 to the top. The words under it read: swap with the parent while smaller. ' +
  'On the right, titled “sift down”: 9, shaded, has just been moved to the top, with 3 and 8 under it, and 7 and 5 under 3. ' +
  'Arrows show 9 sinking past 3, its smaller child, and then past 5. The words under it read: swap with the smaller child while bigger.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 310" role="img" :aria-label="description">
    <g v-for="panel in panels" :key="panel.title">
      <text class="fig-title" :x="panel.centre" y="28" font-size="18" text-anchor="middle">{{ panel.title }}</text>
      <line
        v-for="(node, index) in panel.nodes.slice(1)"
        :key="`link-${node.value}`"
        class="fig-line-thin"
        :x1="panel.nodes[parentOf(index + 1)].x"
        :y1="panel.nodes[parentOf(index + 1)].y"
        :x2="node.x"
        :y2="node.y"
      />
      <g v-for="node in panel.nodes" :key="node.value">
        <circle :class="node.kind" :cx="node.x" :cy="node.y" r="21" />
        <text class="fig-title" :x="node.x" :y="node.y + 7" font-size="18" text-anchor="middle">{{ node.value }}</text>
      </g>
      <path v-for="(arrow, index) in panel.arrows" :key="index" class="fig-pen" :d="arrow" />
      <text v-for="(line, index) in panel.words" :key="line" class="fig-body" :x="panel.centre" :y="270 + index * 22" font-size="15" text-anchor="middle">{{ line }}</text>
    </g>
    <line class="fig-line-thin" x1="280" y1="40" x2="280" y2="290" />
  </svg>
</template>
