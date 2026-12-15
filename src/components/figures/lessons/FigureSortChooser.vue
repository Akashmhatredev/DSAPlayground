<script setup>
// Four questions to ask before choosing a sort, each "yes" leading to a sort.
const steps = [
  { question: 'Small whole numbers, many items?', answer: 'counting sort' },
  { question: 'Short, or nearly sorted?', answer: 'insertion sort' },
  { question: 'Equal items must keep order?', answer: 'merge sort or built-in' },
  { question: 'Very little spare memory?', answer: 'quick sort, middle pivot' },
]
const otherwise = 'built-in sort, with a comparator'
const y = (row) => 12 + row * 70
const labels = { yes: 'yes', no: 'no' }

const description =
  'A ladder of four questions, asked from the top. ' +
  steps.map((step, number) => `Question ${number + 1}: “${step.question}” “${labels.yes}” leads to “${step.answer}”; “${labels.no}” leads down`).join('. ') +
  `. After the last “${labels.no}”: “${otherwise}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 346" role="img" :aria-label="description">
    <g v-for="(step, number) in steps" :key="number">
      <rect class="fig-sheet" x="12" :y="y(number)" width="268" height="44" />
      <text class="fig-body" x="146" :y="y(number) + 27" font-size="14" text-anchor="middle">{{ step.question }}</text>
      <path class="fig-line-thin" :d="`M280 ${y(number) + 22} h44`" />
      <path class="fig-line-thin" :d="`M316 ${y(number) + 16} l8 6 l-8 6`" />
      <text class="fig-note" x="302" :y="y(number) + 15" font-size="13" text-anchor="middle">{{ labels.yes }}</text>
      <rect class="fig-found" x="328" :y="y(number)" width="182" height="44" />
      <text class="fig-title" x="419" :y="y(number) + 27" font-size="14" text-anchor="middle">{{ step.answer }}</text>
      <path class="fig-line-thin" :d="`M146 ${y(number) + 44} v26`" />
      <text class="fig-note" x="160" :y="y(number) + 62" font-size="13">{{ labels.no }}</text>
    </g>
    <rect class="fig-done" x="12" :y="y(steps.length)" width="498" height="44" />
    <text class="fig-title" x="261" :y="y(steps.length) + 27" font-size="15" text-anchor="middle">{{ otherwise }}</text>
  </svg>
</template>
