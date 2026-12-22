<script setup>
// Left: the three neighbours an edit distance place reads, one for each kind
// of last edit. Right: the edits the walk back finds, turning HORSE into ROS.
const cells = [
  { label: 'i − 1, j − 1', x: 30, y: 40, kind: 'fig-sheet' },
  { label: 'i − 1, j', x: 196, y: 40, kind: 'fig-sheet' },
  { label: 'i, j − 1', x: 30, y: 176, kind: 'fig-sheet' },
  { label: 'i, j', x: 196, y: 176, kind: 'fig-active' },
]
const words = ['HORSE', 'RORSE', 'ROSE', 'ROS']
const edits = ['change H to R', 'delete R', 'delete E']
const wordTop = (index) => 20 + index * 72

const description =
  'On the left, four places of an edit distance table in a square. The place being filled, i, j, is shaded. ' +
  'Above it is the place i − 1, j, with an arrow down marked “delete”. To its left is the place i, j − 1, with an arrow across marked “insert”. ' +
  'Up and to the left is the place i − 1, j − 1, with a slanting arrow marked “change”. ' +
  'On the right, four words one under the other, joined by arrows: HORSE, then “change H to R” gives RORSE, then “delete R” gives ROSE, then “delete E” gives ROS.'
</script>

<template>
  <svg class="figure" viewBox="0 0 620 300" role="img" :aria-label="description">
    <g v-for="cell in cells" :key="cell.label">
      <rect :class="cell.kind" :x="cell.x" :y="cell.y" width="96" height="52" />
      <text class="fig-title" :x="cell.x + 48" :y="cell.y + 32" font-size="16" text-anchor="middle">{{ cell.label }}</text>
    </g>

    <path class="fig-pen" d="M244 96 V168" />
    <path class="fig-pen" d="M237 160 l7 8 l7 -8" />
    <text class="fig-note" x="256" y="138" font-size="16">delete</text>

    <path class="fig-pen" d="M130 202 H188" />
    <path class="fig-pen" d="M180 195 l8 7 l-8 7" />
    <text class="fig-note" x="160" y="248" font-size="16" text-anchor="middle">insert</text>

    <path class="fig-pen" d="M130 96 L190 168" />
    <path class="fig-pen" d="M178 165 L190 168 L189 156" />
    <text class="fig-note" x="140" y="140" font-size="16" text-anchor="end">change</text>

    <g v-for="(word, index) in words" :key="word">
      <rect :class="index === words.length - 1 ? 'fig-done' : 'fig-sheet'" x="380" :y="wordTop(index)" width="120" height="40" />
      <text class="fig-title" x="440" :y="wordTop(index) + 27" font-size="18" text-anchor="middle">{{ word }}</text>
    </g>
    <g v-for="(edit, index) in edits" :key="edit">
      <path class="fig-pen" :d="`M440 ${wordTop(index) + 44} V${wordTop(index + 1) - 4}`" />
      <path class="fig-pen" :d="`M434 ${wordTop(index + 1) - 10} l6 6 l6 -6`" />
      <text class="fig-note" x="452" :y="wordTop(index) + 62" font-size="15">{{ edit }}</text>
    </g>
  </svg>
</template>
