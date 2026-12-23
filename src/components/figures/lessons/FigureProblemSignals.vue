<script setup>
// Reading the signals in two problems: "sorted" and "a pair" point to two
// pointers, "3 in a row" points to a sliding window. Under each, the technique
// on the lesson's own numbers.
const cell = 34
const pairNumbers = [1, 3, 4, 6, 8, 11]
const windowNumbers = [4, 2, 7, 1, 8, 3, 5]
const k = 3

const problems = [
  {
    top: 16,
    height: 180,
    lines: ['Find two numbers in a sorted list', 'that add up to 10.'],
    tags: [
      { text: 'sorted', x: 32, width: 86 },
      { text: 'a pair', x: 128, width: 86 },
    ],
    technique: 'two pointers',
  },
  {
    top: 208,
    height: 152,
    lines: [`The best total of ${k} numbers in a row.`],
    tags: [{ text: `${k} in a row`, x: 32, width: 118 }],
    technique: 'sliding window',
  },
]
// Where the tags of each problem sit, under its wording.
const tagY = (problem) => problem.top + 22 * problem.lines.length + 24
const arrowStart = (problem) => problem.tags.at(-1).x + problem.tags.at(-1).width + 8

const pairY = 136
const windowY = 296

const description =
  'Two problems, each with its signals picked out in shaded tags and an arrow to the technique they point to. ' +
  `The first problem reads: ${problems[0].lines.join(' ').toLowerCase()} ` +
  `Its tags say “${problems[0].tags[0].text}” and “${problems[0].tags[1].text}”, and the arrow leads to a box saying “${problems[0].technique}”. ` +
  `Under it, the list ${pairNumbers.join(', ')}, with “left” under the ${pairNumbers[0]} and “right” under the ${pairNumbers.at(-1)}. ` +
  `The second problem reads: ${problems[1].lines[0].toLowerCase()} ` +
  `Its tag says “${problems[1].tags[0].text}”, and the arrow leads to a box saying “${problems[1].technique}”. ` +
  `Under it, the list ${windowNumbers.join(', ')}, with a bracket under the first three numbers marked “window”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 560 372" role="img" :aria-label="description">
    <g v-for="problem in problems" :key="problem.technique">
      <rect class="fig-sheet" x="16" :y="problem.top" width="528" :height="problem.height" />
      <text v-for="(line, index) in problem.lines" :key="line" class="fig-body" x="32" :y="problem.top + 30 + index * 22" font-size="15">{{ line }}</text>
      <g v-for="tag in problem.tags" :key="tag.text">
        <rect class="fig-active" :x="tag.x" :y="tagY(problem)" :width="tag.width" height="28" />
        <text :x="tag.x + tag.width / 2" :y="tagY(problem) + 19" font-size="14" text-anchor="middle">{{ tag.text }}</text>
      </g>
      <path class="fig-pen" :d="`M${arrowStart(problem)} ${tagY(problem) + 14} H326`" />
      <path class="fig-pen" :d="`M317 ${tagY(problem) + 7} l9 7 l-9 7`" />
      <rect class="fig-done" x="336" :y="tagY(problem) - 6" width="192" height="40" />
      <text class="fig-title" x="432" :y="tagY(problem) + 20" font-size="17" text-anchor="middle">{{ problem.technique }}</text>
    </g>

    <g v-for="(value, index) in pairNumbers" :key="`p${index}`">
      <rect class="fig-sheet" :x="32 + index * cell" :y="pairY" :width="cell" height="28" />
      <text :x="32 + index * cell + cell / 2" :y="pairY + 19" font-size="14" text-anchor="middle">{{ value }}</text>
    </g>
    <text class="fig-note" :x="32 + cell / 2" :y="pairY + 48" font-size="14" text-anchor="middle">left</text>
    <text class="fig-note" :x="32 + (pairNumbers.length - 1) * cell + cell / 2" :y="pairY + 48" font-size="14" text-anchor="middle">right</text>

    <g v-for="(value, index) in windowNumbers" :key="`w${index}`">
      <rect :class="index < k ? 'fig-done' : 'fig-sheet'" :x="32 + index * cell" :y="windowY" :width="cell" height="28" />
      <text :x="32 + index * cell + cell / 2" :y="windowY + 19" font-size="14" text-anchor="middle">{{ value }}</text>
    </g>
    <path class="fig-line-thin" :d="`M34 ${windowY + 34} v6 H${30 + k * cell} v-6`" />
    <text class="fig-note" :x="32 + (k * cell) / 2" :y="windowY + 56" font-size="14" text-anchor="middle">window</text>
  </svg>
</template>
