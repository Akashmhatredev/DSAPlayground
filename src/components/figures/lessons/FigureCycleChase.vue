<script setup>
// The list 4, 9, 2, 7, 5 whose last node points back at 9, and where slow and
// fast stand after each round of Floyd's method. They meet in round 4.
const values = [4, 9, 2, 7, 5]
const loopTo = 1
const left = 20
const gap = 100
const top = 52
const valueWidth = 46
const pointerWidth = 30
const height = 46
const x = (index) => left + index * gap
const middle = top + height / 2
const dot = (index) => x(index) + valueWidth + pointerWidth / 2

// Run the method itself, so the table always matches the drawing.
const rounds = []
{
  let slow = 0
  let fast = 0
  const next = (index) => (index + 1 < values.length ? index + 1 : loopTo)
  do {
    slow = next(slow)
    fast = next(next(fast))
    rounds.push({ slow: values[slow], fast: values[fast], met: slow === fast })
  } while (slow !== fast)
}
const column = (index) => 170 + index * 80
const met = rounds.at(-1)

const description =
  `The list ${values.join(', ')}, drawn as five nodes in a row, each pointing at the next, except the last: an arrow from the node holding 5 curves back under the row to the node holding 9. So the list has a cycle and never reaches null. ` +
  `A table below follows slow and fast round by round. ` +
  rounds.map((round, index) => `In round ${index + 1}, slow is on ${round.slow} and fast is on ${round.fast}`).join('. ') +
  `. The last column is shaded: in round ${rounds.length} both are on ${met.slow}. ` +
  `Labels “slow” and “fast” stand above the node holding 5. A note says: both on ${met.slow}, so the list has a cycle.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text class="fig-note" :x="x(4) + valueWidth / 2" y="20" font-size="14" text-anchor="middle">slow</text>
    <text class="fig-note" :x="x(4) + valueWidth / 2" y="36" font-size="14" text-anchor="middle">fast</text>
    <path class="fig-pen" :d="`M${x(4) + valueWidth / 2} 40 v8`" />

    <g v-for="(value, index) in values" :key="index">
      <rect :class="index === values.length - 1 ? 'fig-found' : 'fig-sheet'" :x="x(index)" :y="top" :width="valueWidth" :height="height" />
      <rect class="fig-sunk" :x="x(index) + valueWidth" :y="top" :width="pointerWidth" :height="height" />
      <text class="fig-title" :x="x(index) + valueWidth / 2" :y="top + 31" font-size="20" text-anchor="middle">{{ value }}</text>
      <circle class="fig-ink" :cx="dot(index)" :cy="middle" r="5" />
      <template v-if="index + 1 < values.length">
        <line class="fig-line-thin" :x1="dot(index)" :y1="middle" :x2="x(index + 1) - 4" :y2="middle" />
        <path class="fig-line-thin" :d="`M${x(index + 1) - 12} ${middle - 6} l8 6 l-8 6`" />
      </template>
    </g>

    <!-- The last node points back at position loopTo. -->
    <path class="fig-line-thin" :d="`M${dot(4)} ${middle} C ${dot(4)} 150, ${x(loopTo) + valueWidth / 2} 150, ${x(loopTo) + valueWidth / 2} ${top + height + 4}`" />
    <path class="fig-line-thin" :d="`M${x(loopTo) + valueWidth / 2 - 7} ${top + height + 13} l7 -9 l7 9`" />

    <rect class="fig-found" :x="column(rounds.length - 1) - 26" y="160" width="52" height="96" />
    <text class="fig-body" x="40" y="184" font-size="15">round</text>
    <text class="fig-body" x="40" y="214" font-size="15">slow</text>
    <text class="fig-body" x="40" y="244" font-size="15">fast</text>
    <g v-for="(round, index) in rounds" :key="index">
      <text class="fig-soft" :x="column(index)" y="184" font-size="15" text-anchor="middle">{{ index + 1 }}</text>
      <text class="fig-title" :x="column(index)" y="214" font-size="17" text-anchor="middle">{{ round.slow }}</text>
      <text class="fig-title" :x="column(index)" y="244" font-size="17" text-anchor="middle">{{ round.fast }}</text>
    </g>
    <text class="fig-note" x="260" y="286" font-size="15" text-anchor="middle">both on {{ met.slow }}, so the list has a cycle</text>
  </svg>
</template>
