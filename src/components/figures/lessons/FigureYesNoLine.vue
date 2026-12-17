<script setup>
// The possible answers 0 to 9 for the whole-number square root of 40, with
// the test "is x × x at most 40?" under each: yes up to 6, no from 7 on.
const n = 40
const candidates = Array.from({ length: 10 }, (unused, x) => x)
const fits = (x) => x * x <= n
const answer = candidates.filter(fits).at(-1)
const left = 30
const step = 46
const cell = 42
const x = (index) => left + index * step
const centre = (index) => x(index) + cell / 2
const boundary = x(answer + 1) - (step - cell) / 2
const labels = {
  question: `is x × x at most ${n}?`,
  yes: 'yes',
  no: 'no',
  stop: 'the yeses stop here',
  answer: `answer: ${answer}`,
  shape: 'a monotonic test: yes, yes, …, no, no',
}

const description =
  `A row of the possible answers 0 to ${candidates.length - 1}, under the question “${labels.question}”. ` +
  `Under each number is its square: ${candidates.map((value) => value * value).join(', ')}. ` +
  `Under each square is the test’s answer: “${labels.yes}” for ${candidates.filter(fits).join(', ')}, shaded, and “${labels.no}” for ${candidates.filter((value) => !fits(value)).join(', ')}. ` +
  `A thick line between ${answer} and ${answer + 1} is marked “${labels.stop}” and “${labels.answer}”. ` +
  `A note at the bottom reads “${labels.shape}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text class="fig-body" x="260" y="26" font-size="16" text-anchor="middle">{{ labels.question }}</text>

    <g v-for="value in candidates" :key="value">
      <rect class="fig-sheet" :x="x(value)" y="44" :width="cell" height="40" />
      <text class="fig-title" :x="centre(value)" y="71" font-size="18" text-anchor="middle">{{ value }}</text>
      <text class="fig-soft" :x="centre(value)" y="106" font-size="13" text-anchor="middle">{{ value * value }}</text>
      <rect :class="fits(value) ? 'fig-done' : 'fig-sunk'" :x="x(value)" y="118" :width="cell" height="36" />
      <text class="fig-body" :x="centre(value)" y="142" font-size="14" text-anchor="middle">{{ fits(value) ? labels.yes : labels.no }}</text>
    </g>

    <path class="fig-line" :d="`M${boundary} 36 V166`" />
    <path class="fig-pen" :d="`M${boundary} 210 V174 M${boundary - 7} 182 L${boundary} 174 L${boundary + 7} 182`" />
    <text class="fig-note" :x="boundary" y="230" font-size="15" text-anchor="middle">{{ labels.stop }}</text>
    <text class="fig-note" :x="boundary" y="252" font-size="15" text-anchor="middle">{{ labels.answer }}</text>
    <text class="fig-body" x="260" y="288" font-size="14" text-anchor="middle">{{ labels.shape }}</text>
  </svg>
</template>
