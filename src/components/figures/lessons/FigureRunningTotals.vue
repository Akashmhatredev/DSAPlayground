<script setup>
// Prefix sums of 3, 1, 4, 1, 5, 9 written on the boundaries between the
// numbers, and the total of positions 1 to 3 as one subtraction of two of them.
const numbers = [3, 1, 4, 1, 5, 9]
const from = 1
const to = 3
const prefix = numbers.reduce((totals, number) => [...totals, totals.at(-1) + number], [0])
const left = 100
const step = 62
const cell = 56
const x = (position) => left + position * step
// Boundary i sits in the gap before position i (after the last one for i = n).
const boundary = (index) => left + index * step - (step - cell) / 2
const result = prefix[to + 1] - prefix[from]
const labels = {
  stretch: `positions ${from} to ${to}`,
  numbers: 'numbers',
  prefix: 'prefix',
  sum: `${prefix[to + 1]} − ${prefix[from]} = ${result}`,
  note: 'one subtraction, however long the stretch',
}

const description =
  `The six numbers ${numbers.join(', ')} in a row of cells at positions 0 to ${numbers.length - 1}, labelled “${labels.numbers}”. ` +
  `Positions ${from} to ${to}, holding ${numbers.slice(from, to + 1).join(', ')}, are shaded, under a bracket marked “${labels.stretch}”. ` +
  `Below the row, a second row labelled “${labels.prefix}” holds the running totals ${prefix.join(', ')}, each on a boundary between two cells, starting with 0 before position 0. ` +
  `The total ${prefix[from]}, on the boundary before position ${from}, and the total ${prefix[to + 1]}, on the boundary after position ${to}, are highlighted. ` +
  `At the bottom: ${labels.sum}, and a note: ${labels.note}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text class="fig-note" :x="(x(from) + x(to) + cell) / 2" y="24" font-size="15" text-anchor="middle">{{ labels.stretch }}</text>
    <path class="fig-pen" :d="`M${x(from) + 2} 42 v-8 H${x(to) + cell - 2} v8`" />

    <text class="fig-body" x="12" y="82" font-size="14">{{ labels.numbers }}</text>
    <g v-for="(number, position) in numbers" :key="`n${position}`">
      <rect :class="position >= from && position <= to ? 'fig-found' : 'fig-sheet'" :x="x(position)" y="52" :width="cell" height="48" />
      <text class="fig-title" :x="x(position) + cell / 2" y="83" font-size="20" text-anchor="middle">{{ number }}</text>
      <text class="fig-soft" :x="x(position) + cell / 2" y="118" font-size="12" text-anchor="middle">{{ position }}</text>
    </g>

    <text class="fig-body" x="12" y="171" font-size="14">{{ labels.prefix }}</text>
    <g v-for="(total, index) in prefix" :key="`p${index}`">
      <path class="fig-line-thin" :d="`M${boundary(index)} 126 V146`" />
      <rect :class="index === from || index === to + 1 ? 'fig-active' : 'fig-sunk'" :x="boundary(index) - 22" y="148" width="44" height="36" />
      <text class="fig-title" :x="boundary(index)" y="172" font-size="16" text-anchor="middle">{{ total }}</text>
    </g>

    <text class="fig-title" x="260" y="236" font-size="24" text-anchor="middle">{{ labels.sum }}</text>
    <text class="fig-note" x="260" y="270" font-size="15" text-anchor="middle">{{ labels.note }}</text>
  </svg>
</template>
