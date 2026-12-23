<script setup>
// The seven steps as a pilot's checklist, filled in for two-sum on
// [3, 8, 1, 6, 4] with a target of 10: each step ticked, with a note of what
// it produced.
const steps = [
  { name: 'understand the problem', note: 'positions, smaller first; [ ] if none' },
  { name: 'inputs and outputs', note: 'twoSum(numbers, target) → [i, j]' },
  { name: 'edge cases', note: 'empty, one number, no pair, repeats' },
  { name: 'brute force', note: 'every pair: 10 sums' },
  { name: 'optimise', note: 'a Map of numbers seen: 5 look-ups' },
  { name: 'complexity', note: 'O(n²) time becomes O(n)' },
  { name: 'test', note: 'the example and every edge case pass' },
]
const top = 66
const gap = 54

const description =
  'A checklist card for two-sum on [3, 8, 1, 6, 4] with a target of 10. ' +
  'Seven rows, each with a ticked box holding the step’s number, the name of the step, and under it a handwritten note of what that step produced. ' +
  '1, understand the problem: positions, smaller first; [ ] if none. ' +
  '2, inputs and outputs: twoSum(numbers, target) gives [i, j]. ' +
  '3, edge cases: empty, one number, no pair, repeats. ' +
  '4, brute force: every pair, 10 sums. ' +
  '5, optimise: a Map of numbers seen, 5 look-ups. ' +
  '6, complexity: O(n²) time becomes O(n). ' +
  '7, test: the example and every edge case pass. ' +
  'Under the card: the same steps, whatever the problem.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 486" role="img" :aria-label="description">
    <rect class="fig-sheet" x="12" y="12" width="496" height="434" />
    <rect class="fig-dark" x="12" y="12" width="496" height="40" />
    <text class="fig-on-dark" x="260" y="38" font-size="15" text-anchor="middle">two-sum: [3, 8, 1, 6, 4], target 10</text>

    <g v-for="(step, index) in steps" :key="step.name">
      <rect class="fig-done" x="30" :y="top + index * gap + 6" width="34" height="34" />
      <text class="fig-title" x="47" :y="top + index * gap + 29" font-size="17" text-anchor="middle">{{ index + 1 }}</text>
      <text class="fig-title" x="80" :y="top + index * gap + 20" font-size="17">{{ step.name }}</text>
      <text class="fig-note" x="80" :y="top + index * gap + 43" font-size="15">{{ step.note }}</text>
    </g>

    <text class="fig-body" x="260" y="474" font-size="16" text-anchor="middle">the same steps, whatever the problem</text>
  </svg>
</template>
