<script setup>
// One sorted array with repeats and the three answers of this lesson: the
// first and last position of 3, and the insertion point of 4.
const numbers = [1, 3, 3, 3, 5, 8, 9]
const target = 3
const newcomer = 4
const first = numbers.indexOf(target)
const last = numbers.lastIndexOf(target)
const insertAt = numbers.findIndex((number) => number >= newcomer)
const left = 44
const step = 62
const cell = 56
const x = (position) => left + position * step
const centre = (position) => x(position) + cell / 2
// The boundary just before a position, in the gap between two cells.
const boundary = (position) => x(position) - (step - cell) / 2
const labels = {
  first: `first ${target}`,
  last: `last ${target}`,
  firstAt: `position ${first}`,
  lastAt: `position ${last}`,
  insert: `${newcomer} goes here`,
  insertAt: `insertion point ${insertAt}`,
}

const description =
  `A sorted array of seven numbers, ${numbers.join(', ')}, at positions ${numbers.map((unused, position) => position).join(', ')}. The three copies of ${target}, at positions ${first} to ${last}, are shaded. ` +
  `Above position ${first}, a note reads “${labels.first}, ${labels.firstAt}” with an arrow down to it: the first occurrence. ` +
  `Above position ${last}, a note reads “${labels.last}, ${labels.lastAt}” with an arrow down to it: the last occurrence. ` +
  `Below the array, a thick line marks the boundary just before position ${insertAt}, between the ${numbers[insertAt - 1]} and the ${numbers[insertAt]}, and an arrow points up to it from a note reading “${labels.insert}, ${labels.insertAt}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text class="fig-note" :x="centre(first)" y="28" font-size="15" text-anchor="middle">{{ labels.first }}</text>
    <text class="fig-note" :x="centre(first)" y="48" font-size="15" text-anchor="middle">{{ labels.firstAt }}</text>
    <path class="fig-pen" :d="`M${centre(first)} 56 V92 M${centre(first) - 7} 84 L${centre(first)} 92 L${centre(first) + 7} 84`" />
    <text class="fig-note" :x="centre(last) + 40" y="28" font-size="15" text-anchor="middle">{{ labels.last }}</text>
    <text class="fig-note" :x="centre(last) + 40" y="48" font-size="15" text-anchor="middle">{{ labels.lastAt }}</text>
    <path class="fig-pen" :d="`M${centre(last) + 20} 56 L${centre(last)} 92 M${centre(last) - 2} 82 L${centre(last)} 92 L${centre(last) + 8} 86`" />

    <g v-for="(number, position) in numbers" :key="position">
      <rect :class="number === target ? 'fig-found' : 'fig-sheet'" :x="x(position)" y="100" :width="cell" height="50" />
      <text class="fig-title" :x="centre(position)" y="133" font-size="20" text-anchor="middle">{{ number }}</text>
      <text class="fig-soft" :x="centre(position)" y="168" font-size="12" text-anchor="middle">{{ position }}</text>
    </g>

    <path class="fig-line" :d="`M${boundary(insertAt)} 94 V176`" />
    <path class="fig-pen" :d="`M${boundary(insertAt)} 230 V186 M${boundary(insertAt) - 7} 194 L${boundary(insertAt)} 186 L${boundary(insertAt) + 7} 194`" />
    <text class="fig-note" :x="boundary(insertAt)" y="254" font-size="15" text-anchor="middle">{{ labels.insert }}</text>
    <text class="fig-note" :x="boundary(insertAt)" y="276" font-size="15" text-anchor="middle">{{ labels.insertAt }}</text>
  </svg>
</template>
