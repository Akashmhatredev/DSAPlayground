<script setup>
// The Z-algorithm on its lesson's example, s = aba|abababa, at the moment it
// works out z[6]. Positions 4 to 6 are the box: they match the start, 0 to 2.
// So s from 6 starts like s from 2, and length begins at z[2], capped at the
// box's end, before comparing on past it.
const s = 'aba|abababa'
const z = [0, 0, 1, 0, 3, 0]
const left = 4
const right = 7
const i = 6
const copied = Math.min(right - i, z[i - left])

const x = (position) => 26 + position * 44
const cell = 38
const top = 58
const zY = top + cell + 38

const boxClass = (position) => {
  if (position === i) return 'fig-active'
  if (position === i - left) return 'fig-found'
  if (position >= left && position < right) return 'fig-done'
  if (position < right - left) return 'fig-done'
  return 'fig-sheet'
}
const brackets = [
  { from: 0, to: right - left - 1, label: 'the start' },
  { from: left, to: right - 1, label: `the box: ${left} to ${right - 1}` },
]
const labels = {
  z: 'z',
  unknown: '?',
  copy: `i = ${i} copies z[${i - left}] = ${copied}`,
  then: 'then compare on past the box',
}

const description =
  `The string ${s} drawn as ${s.length} letter boxes, numbered ${[...s].map((unused, position) => position).join(', ')}. ` +
  `A bracket over boxes 0 to ${right - left - 1} is labelled “${brackets[0].label}”, and a bracket over boxes ${left} to ${right - 1} is labelled “${brackets[1].label}”; both hold the same letters, ${s.slice(0, right - left)}. ` +
  `Under the boxes, a row labelled “${labels.z}” gives the values worked out so far, ${z.join(', ')}, and a question mark under box ${i}, which is highlighted as the place being worked out. ` +
  `An arrow runs from box ${i} back to box ${i - left}, marked “${labels.copy}”, and a note says “${labels.then}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 250" role="img" :aria-label="description">
    <g v-for="bracket in brackets" :key="bracket.label">
      <path class="fig-line" :d="`M${x(bracket.from) + 2} 46 V36 H${x(bracket.to) + cell - 2} V46`" />
      <text class="fig-body" :x="x(bracket.from)" y="24" font-size="15">{{ bracket.label }}</text>
    </g>

    <g v-for="(char, position) in [...s]" :key="position">
      <rect :class="boxClass(position)" :x="x(position)" :y="top" :width="cell" :height="cell" />
      <text class="fig-title" :x="x(position) + cell / 2" :y="top + 26" font-size="19" text-anchor="middle">{{ char }}</text>
      <text class="fig-soft" :x="x(position) + cell / 2" :y="top + cell + 14" font-size="11" text-anchor="middle">{{ position }}</text>
    </g>

    <text class="fig-soft" x="8" :y="zY" font-size="14">{{ labels.z }}</text>
    <text v-for="(value, position) in z" :key="`z${position}`" class="fig-body" :x="x(position) + cell / 2" :y="zY" font-size="16" text-anchor="middle">{{ value }}</text>
    <text class="fig-title" :x="x(i) + cell / 2" :y="zY" font-size="16" text-anchor="middle">{{ labels.unknown }}</text>

    <!-- The copy: from i back to i − left -->
    <path class="fig-pen" :d="`M${x(i) + cell / 2} ${zY + 10} C ${x(i) + cell / 2} ${zY + 56}, ${x(i - left) + cell / 2} ${zY + 56}, ${x(i - left) + cell / 2} ${zY + 12}`" />
    <path class="fig-pen" :d="`M${x(i - left) + cell / 2 - 7} ${zY + 21} l7 -9 l7 9`" />
    <text class="fig-note" x="260" :y="zY + 72" font-size="15" text-anchor="middle">{{ labels.copy }}</text>
    <text class="fig-note" x="260" :y="zY + 96" font-size="15" text-anchor="middle">{{ labels.then }}</text>
  </svg>
</template>
