<script setup>
// The exchange argument for interval scheduling: a best answer's first meeting
// is swapped for the meeting that ends first of all. It ends no later, so the
// rest still fits, and the answer keeps its size.
const x = (time) => 120 + time * 40
const rows = [
  {
    label: 'a best answer',
    y: 46,
    meetings: [
      { start: 2, end: 5, kind: 'fig-sunk' },
      { start: 6, end: 8, kind: 'fig-sheet' },
      { start: 9, end: 10, kind: 'fig-sheet' },
    ],
  },
  {
    label: 'after the swap',
    y: 156,
    meetings: [
      { start: 1, end: 4, kind: 'fig-active' },
      { start: 6, end: 8, kind: 'fig-done' },
      { start: 9, end: 10, kind: 'fig-done' },
    ],
  },
]
const ticks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

const description =
  'Two rows of meetings on a time line marked 0, 2, 4, 6, 8 and 10. ' +
  'The top row, a best answer, holds three meetings: 2-5, shaded, then 6-8 and 9-10. ' +
  'The bottom row, after the swap, holds 1-4, the meeting that ends first of all, in place of 2-5, then the same 6-8 and 9-10, shaded as kept. ' +
  'A curved arrow from 2-5 down to 1-4 says: swap in the meeting that ends first. ' +
  'A note under the bottom row says: 1-4 ends at 4, no later than 5, so 6-8 still fits. Still 3 meetings, and no overlap.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 300" role="img" :aria-label="description">
    <g v-for="row in rows" :key="row.label">
      <text class="fig-body" x="10" :y="row.y + 22" font-size="15">{{ row.label }}</text>
      <g v-for="meeting in row.meetings" :key="`${row.label}-${meeting.start}`">
        <rect :class="meeting.kind" :x="x(meeting.start)" :y="row.y" :width="(meeting.end - meeting.start) * 40" height="32" />
        <text :x="(x(meeting.start) + x(meeting.end)) / 2" :y="row.y + 21" font-size="13" text-anchor="middle">{{ meeting.start }}-{{ meeting.end }}</text>
      </g>
    </g>

    <path class="fig-pen" d="M260 82 q-6 36 -38 70" />
    <path class="fig-pen" d="M217 141 l5 11 l8 -9" />
    <text class="fig-note" x="290" y="126" font-size="15">swap in the meeting that ends first</text>

    <text class="fig-note" x="120" y="218" font-size="15">1-4 ends at 4, no later than 5, so 6-8 still fits</text>
    <text class="fig-note" x="120" y="242" font-size="15">still 3 meetings, no overlap</text>

    <path class="fig-line-thin" :d="`M${x(0)} 262 H${x(10)}`" />
    <g v-for="tick in ticks" :key="`tick-${tick}`">
      <path class="fig-line-thin" :d="`M${x(tick)} 257 v10`" />
      <text v-if="tick % 2 === 0" :x="x(tick)" y="286" font-size="13" text-anchor="middle">{{ tick }}</text>
    </g>
  </svg>
</template>
