<script setup>
// A traversal half done: two elements visited, one being visited, one to come.
const values = [4, 9, 2, 7]
const current = 2
const total = values.slice(0, current + 1).reduce((sum, value) => sum + value, 0)
const x = (position) => 60 + position * 104
const labels = { counter: 'i', accumulator: `total = ${total}`, done: 'visited', next: 'still to come' }

const description =
  `A traversal of an array holding ${values.join(', ')}. The elements at indexes 0 and 1 are marked “${labels.done}”. ` +
  `The counter ${labels.counter} points at index ${current}, holding ${values[current]}, which is being visited now. ` +
  `Index ${values.length - 1} is “${labels.next}”. Under the row, the accumulator reads “${labels.accumulator}”: ${values.slice(0, current + 1).join(' + ')}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 220" role="img" :aria-label="description">
    <g v-for="(value, position) in values" :key="position">
      <rect :class="position < current ? 'fig-done' : position === current ? 'fig-active' : 'fig-sheet'" :x="x(position)" y="40" width="84" height="64" />
      <text class="fig-title" :x="x(position) + 42" y="82" font-size="24" text-anchor="middle">{{ value }}</text>
      <text class="fig-soft" :x="x(position) + 42" y="122" font-size="12" text-anchor="middle">{{ position }}</text>
    </g>
    <text class="fig-soft" :x="x(0) + 94" y="28" font-size="13" text-anchor="middle">{{ labels.done }}</text>
    <text class="fig-soft" :x="x(values.length - 1) + 42" y="28" font-size="13" text-anchor="middle">{{ labels.next }}</text>

    <!-- The counter, under the element being visited -->
    <rect class="fig-dark" :x="x(current) + 28" y="132" width="28" height="22" />
    <text class="fig-on-dark" :x="x(current) + 42" y="148" font-size="13" text-anchor="middle">{{ labels.counter }}</text>

    <!-- The accumulator -->
    <rect class="fig-found" x="60" y="172" width="196" height="36" />
    <text x="158" y="196" font-size="15" text-anchor="middle">{{ labels.accumulator }}</text>
    <path class="fig-pen" d="M270 190 h40" />
    <text class="fig-note" x="318" y="196" font-size="15">{{ values.slice(0, current + 1).join(' + ') }}</text>
  </svg>
</template>
