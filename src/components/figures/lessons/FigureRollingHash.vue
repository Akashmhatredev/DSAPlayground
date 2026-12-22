<script setup>
// Rabin–Karp on its lesson's example: the hash of the window at shift 0,
// abra, rolled to shift 1, brac. The a that leaves is taken out and the c
// that arrives is put in. Both hashes are 53, the pattern's: one real match,
// one spurious hit.
const text = 'abracadabra'
const m = 4
const hash = 53
const x = (position) => 30 + position * 42
const cell = 36
const top = 62

const windows = [
  { shift: 0, y: 40, label: `shift 0: ${text.slice(0, m)}, hash ${hash}`, labelY: 26, tick: 8 },
  { shift: 1, y: top + cell + 34, label: `shift 1: ${text.slice(1, m + 1)}, hash ${hash}`, labelY: top + cell + 62, tick: -8 },
]
const boxClass = (position) => {
  if (position === 0) return 'fig-sunk'
  if (position === m) return 'fig-active'
  return 'fig-sheet'
}
const labels = {
  leaves: `${text[0]} leaves`,
  arrives: `${text[m]} arrives`,
  pattern: `pattern ${text.slice(0, m)}: hash ${hash}`,
  verdict: 'shift 0 is a match, shift 1 a spurious hit',
}

const description =
  `The text ${text} drawn as ${text.length} letter boxes, numbered ${[...text].map((unused, position) => position).join(', ')}. ` +
  `A bracket above boxes 0 to ${m - 1} is labelled “${windows[0].label}”. A bracket below boxes 1 to ${m} is labelled “${windows[1].label}”. ` +
  `Box 0, the letter ${text[0]}, is shaded and marked “${labels.leaves}”; box ${m}, the letter ${text[m]}, is highlighted and marked “${labels.arrives}”. ` +
  `Underneath, two lines read “${labels.pattern}” and “${labels.verdict}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 290" role="img" :aria-label="description">
    <g v-for="(char, position) in [...text]" :key="position">
      <rect :class="boxClass(position)" :x="x(position)" :y="top" :width="cell" :height="cell" />
      <text class="fig-title" :x="x(position) + cell / 2" :y="top + 25" font-size="19" text-anchor="middle">{{ char }}</text>
      <text class="fig-soft" :x="x(position) + cell / 2" :y="top + cell + 16" font-size="11" text-anchor="middle">{{ position }}</text>
    </g>

    <!-- The two windows, one above the boxes and one below -->
    <g v-for="window in windows" :key="window.shift">
      <path class="fig-line" :d="`M${x(window.shift) + 2} ${window.y + window.tick} V${window.y} H${x(window.shift + m) - 8} V${window.y + window.tick}`" />
      <text class="fig-body" :x="x(window.shift)" :y="window.labelY" font-size="15">{{ window.label }}</text>
    </g>

    <!-- What leaves and what arrives -->
    <path class="fig-pen" :d="`M${x(0) + cell / 2} ${top + cell + 22} q -4 48 14 72`" />
    <text class="fig-note" :x="x(0) + 34" :y="top + cell + 102" font-size="15">{{ labels.leaves }}</text>
    <path class="fig-pen" :d="`M${x(m) + cell / 2 + 4} ${top - 6} q 6 -20 34 -24`" />
    <text class="fig-note" :x="x(m) + cell / 2 + 44" :y="top - 26" font-size="15">{{ labels.arrives }}</text>

    <text class="fig-body" x="260" y="238" font-size="15" text-anchor="middle">{{ labels.pattern }}</text>
    <text class="fig-body" x="260" y="266" font-size="15" text-anchor="middle">{{ labels.verdict }}</text>
  </svg>
</template>
