<script setup>
// KMP on its lesson's example: ababc in abababcab. At shift 0 four letters
// match and text letter 4 does not; the failure function under pattern letter
// 3 says 2, so the pattern jumps to shift 2 with ab kept, and i stays at 4.
const text = 'abababcab'
const pattern = 'ababc'
const table = [0, 0, 1, 2, 0]
const matched = 4
const kept = table[matched - 1]
const newShift = matched - kept
const i = matched

const x = (position) => 92 + position * 46
const cell = 40
const rows = { text: 34, before: 112, after: 222 }
const tableY = rows.before + cell + 24

const beforeCells = [...pattern].map((char, index) => ({
  char,
  position: index,
  kind: index < matched ? 'fig-done' : 'fig-active',
}))
const afterCells = [...pattern].map((char, index) => ({
  char,
  position: newShift + index,
  kind: index < kept ? 'fig-done' : index === kept ? 'fig-active' : 'fig-sheet',
}))

const labels = {
  text: 'text',
  before: 'shift 0',
  after: `shift ${newShift}`,
  table: 'table',
  mismatch: 'mismatch',
  keep: `keep ${kept} letters`,
  stays: `i stays at ${i}`,
}

const description =
  `The text ${text} drawn as ${text.length} letter boxes, labelled “${labels.text}” and numbered ${[...text].map((unused, position) => position).join(', ')}. ` +
  `Under it, the pattern ${pattern} at “${labels.before}”: its first ${matched} letters, ${pattern.slice(0, matched)}, are shaded as matched, and its letter ${pattern[matched]} under text position ${i}, which holds ${text[i]}, is marked “${labels.mismatch}”. ` +
  `Under that pattern, a row labelled “${labels.table}” gives ${table.join(', ')}, with the ${kept} under pattern letter ${matched - 1} circled. ` +
  `An arrow leads from that ${kept} down to the pattern at “${labels.after}”, marked “${labels.keep}”. There its first ${kept} letters, ${pattern.slice(0, kept)}, sit under text positions ${newShift} and ${newShift + 1} and are shaded as already matched, and its letter ${pattern[kept]} under position ${i} is the next to compare. ` +
  `A dashed line runs down through position ${i} in every row, marked “${labels.stays}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 310" role="img" :aria-label="description">
    <!-- The text, with its positions above -->
    <text class="fig-soft" x="8" :y="rows.text + 26" font-size="14">{{ labels.text }}</text>
    <g v-for="(char, position) in [...text]" :key="`t${position}`">
      <text class="fig-soft" :x="x(position) + cell / 2" :y="rows.text - 8" font-size="12" text-anchor="middle">{{ position }}</text>
      <rect class="fig-sheet" :x="x(position)" :y="rows.text" :width="cell" :height="cell" />
      <text class="fig-title" :x="x(position) + cell / 2" :y="rows.text + 27" font-size="20" text-anchor="middle">{{ char }}</text>
    </g>

    <!-- The line through position i, which never moves back -->
    <line class="fig-line-thin" :x1="x(i) + cell / 2" :y1="rows.text + cell + 6" :x2="x(i) + cell / 2" :y2="rows.before - 6" stroke-dasharray="6 6" />
    <line class="fig-line-thin" :x1="x(i) + cell / 2" :y1="tableY + 10" :x2="x(i) + cell / 2" :y2="rows.after + cell + 14" stroke-dasharray="6 6" />
    <text class="fig-note" :x="x(i) + cell / 2" :y="rows.after + cell + 34" font-size="15" text-anchor="middle">{{ labels.stays }}</text>

    <!-- The pattern at shift 0, and its table -->
    <text class="fig-soft" x="8" :y="rows.before + 26" font-size="14">{{ labels.before }}</text>
    <g v-for="item in beforeCells" :key="`b${item.position}`">
      <rect :class="item.kind" :x="x(item.position)" :y="rows.before" :width="cell" :height="cell" />
      <text class="fig-title" :x="x(item.position) + cell / 2" :y="rows.before + 27" font-size="20" text-anchor="middle">{{ item.char }}</text>
    </g>
    <text class="fig-note" :x="x(matched) + cell + 10" :y="rows.before + 26" font-size="15">{{ labels.mismatch }}</text>

    <text class="fig-soft" x="8" :y="tableY" font-size="14">{{ labels.table }}</text>
    <text v-for="(value, index) in table" :key="`v${index}`" class="fig-body" :x="x(index) + cell / 2" :y="tableY" font-size="16" text-anchor="middle">{{ value }}</text>
    <circle class="fig-pen" :cx="x(matched - 1) + cell / 2" :cy="tableY - 6" r="13" />

    <!-- The jump: keep table[3] letters, the pattern moves to shift 2 -->
    <path class="fig-pen" :d="`M${x(matched - 1) + cell / 2 - 14} ${tableY + 6} Q ${x(newShift) + cell / 2} ${tableY + 14} ${x(newShift) + cell / 2} ${rows.after - 8}`" />
    <path class="fig-pen" :d="`M${x(newShift) + cell / 2 - 7} ${rows.after - 16} l7 9 l7 -9`" />
    <text class="fig-note" :x="x(newShift) - 6" :y="tableY + 30" font-size="15" text-anchor="end">{{ labels.keep }}</text>

    <!-- The pattern at shift 2 -->
    <text class="fig-soft" x="8" :y="rows.after + 26" font-size="14">{{ labels.after }}</text>
    <g v-for="item in afterCells" :key="`a${item.position}`">
      <rect :class="item.kind" :x="x(item.position)" :y="rows.after" :width="cell" :height="cell" />
      <text class="fig-title" :x="x(item.position) + cell / 2" :y="rows.after + 27" font-size="20" text-anchor="middle">{{ item.char }}</text>
    </g>
  </svg>
</template>
