<script setup>
// The window over 'abcabcbb' at four moments, worked out by running the real
// method: it grows to abc, shrinks by one for the second a, by two for the next b.
const text = 'abcabcbb'
const moments = [2, 3, 6, 7]

const snapshots = []
const inWindow = new Set()
let start = 0
let startMoves = 0
for (let end = 0; end < text.length; end++) {
  const before = start
  while (inWindow.has(text[end])) {
    inWindow.delete(text[start])
    start++
    startMoves++
  }
  inWindow.add(text[end])
  if (moments.includes(end)) snapshots.push({ start, end, shrunk: start - before })
}

const x = (position) => 20 + position * 42
const y = (row) => 34 + row * 58
const boxClass = (snapshot, position) => {
  if (position < snapshot.start) return 'fig-sunk'
  if (position <= snapshot.end) return 'fig-active'
  return 'fig-sheet'
}
const note = (snapshot) => `start ${snapshot.start}, end ${snapshot.end}`
const labels = { moves: `end moves ${text.length} times, start ${startMoves} times` }
const shrinkWords = (count) => (count === 0 ? 'the window only grew' : `start moved ${count === 1 ? 'once' : 'twice'} to shrink it`)

const description =
  `The text ${text} drawn ${snapshots.length} times, one row for each moment, with the window's characters shaded and the characters it has left behind greyed out. ` +
  snapshots
    .map((snapshot, index) => `Row ${index + 1}: “${note(snapshot)}”, the window holds ${text.slice(snapshot.start, snapshot.end + 1)}, and ${shrinkWords(snapshot.shrunk)}`)
    .join('. ') +
  `. A note at the bottom reads “${labels.moves}”: both ends only move to the right.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 290" role="img" :aria-label="description">
    <g v-for="(snapshot, row) in snapshots" :key="row">
      <g v-for="(char, position) in [...text]" :key="position">
        <rect :class="boxClass(snapshot, position)" :x="x(position)" :y="y(row)" width="36" height="38" />
        <text class="fig-title" :x="x(position) + 18" :y="y(row) + 26" font-size="18" text-anchor="middle">{{ char }}</text>
      </g>
      <rect class="fig-line" :x="x(snapshot.start) - 4" :y="y(row) - 4" :width="(snapshot.end - snapshot.start) * 42 + 44" height="46" />
      <text class="fig-body" x="372" :y="y(row) + 25" font-size="15">{{ note(snapshot) }}</text>
    </g>
    <text class="fig-note" x="260" y="274" font-size="15" text-anchor="middle">{{ labels.moves }}</text>
  </svg>
</template>
