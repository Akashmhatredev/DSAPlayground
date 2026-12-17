<script setup>
// The stack of the lesson's worked example, after pushing 4, 7 and 2: drawn
// as a pile of plates, and as the array that holds it, whose end is the top.
const plates = [
  { value: 2, y: 136, kind: 'fig-active' },
  { value: 7, y: 178, kind: 'fig-sheet' },
  { value: 4, y: 220, kind: 'fig-sheet' },
]
const cells = [
  { value: 4, index: 0, kind: 'fig-sheet' },
  { value: 7, index: 1, kind: 'fig-sheet' },
  { value: 2, index: 2, kind: 'fig-active' },
]
const cellWidth = 56

const description =
  'A stack holding 4, 7 and 2, drawn two ways. ' +
  'On the left, as a pile of three plates on a shelf: 4 at the bottom, 7 above it, and 2 on top, shaded because it is the top. ' +
  'An arrow marked push comes down onto the top of the pile, and an arrow marked pop goes up from it. ' +
  'A note beside the pile says: peek, look, leave it. ' +
  'On the right, under the heading “the same stack as an array”, the boxes 4, 7 and 2 in a row, with positions 0, 1 and 2 under them; the box holding 2 is shaded. ' +
  'An arrow points up at position 2 and says: the end is the top.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <g v-for="plate in plates" :key="plate.value">
      <rect :class="plate.kind" x="60" :y="plate.y" width="140" height="36" rx="16" />
      <text class="fig-title" x="130" :y="plate.y + 24" font-size="18" text-anchor="middle">{{ plate.value }}</text>
    </g>
    <path class="fig-line" d="M36 262 h188" />
    <text class="fig-note" x="52" y="159" font-size="15" text-anchor="end">top</text>

    <path class="fig-pen" d="M100 58 v66" />
    <path class="fig-pen" d="M93 115 l7 9 l7 -9" />
    <text class="fig-note" x="100" y="46" font-size="15" text-anchor="middle">push</text>
    <path class="fig-pen" d="M160 124 v-66" />
    <path class="fig-pen" d="M153 67 l7 -9 l7 9" />
    <text class="fig-note" x="160" y="46" font-size="15" text-anchor="middle">pop</text>

    <text class="fig-note" x="214" y="98" font-size="14">peek: look, leave it</text>
    <path class="fig-pen" d="M226 106 q-4 24 -22 40" />
    <path class="fig-pen" d="M204 136 l0 10 l10 -3" />

    <text class="fig-body" x="400" y="132" font-size="14" text-anchor="middle">the same stack as an array</text>
    <g v-for="cell in cells" :key="cell.index">
      <rect :class="cell.kind" :x="316 + cell.index * cellWidth" y="150" :width="cellWidth" height="50" />
      <text class="fig-title" :x="316 + cell.index * cellWidth + cellWidth / 2" y="182" font-size="18" text-anchor="middle">{{ cell.value }}</text>
      <text class="fig-soft" :x="316 + cell.index * cellWidth + cellWidth / 2" y="222" font-size="14" text-anchor="middle">{{ cell.index }}</text>
    </g>
    <path class="fig-pen" d="M456 270 v-38" />
    <path class="fig-pen" d="M449 241 l7 -9 l7 9" />
    <text class="fig-note" x="440" y="292" font-size="15" text-anchor="middle">the end is the top</text>
  </svg>
</template>
