<script setup>
// A function as a machine: arguments in at the top, a return value out at the bottom.
const name = 'add'
const inputs = [
  { argument: 3, parameter: 'a', x: 196 },
  { argument: 4, parameter: 'b', x: 286 },
]
const body = 'return a + b'
const result = 7

const description =
  `A machine with the name “${name}” on its front. ` +
  `Two arguments drop in at the top: ${inputs.map((input) => `${input.argument} lands in the parameter ${input.parameter}`).join(', and ')}. ` +
  `Inside the machine is the step “${body}”. ` +
  `A single value comes out at the bottom: the return value, ${result}. ` +
  'Notes beside the machine point at the arguments going in and at the return value coming out.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 200" role="img" :aria-label="description">
    <!-- Arguments dropping in -->
    <g v-for="input in inputs" :key="input.parameter">
      <rect class="fig-active" :x="input.x" y="6" width="38" height="34" />
      <text :x="input.x + 19" y="29" font-size="17" text-anchor="middle">{{ input.argument }}</text>
      <path class="fig-line" :d="`M${input.x + 19} 42v18M${input.x + 11} 52l8 9 8-9`" />
    </g>
    <text class="fig-note" x="24" y="30" font-size="15">arguments go in</text>
    <path class="fig-pen" d="M158 26c10 0 18 2 30 0M180 20l9 6-9 7" />

    <!-- The machine -->
    <rect class="fig-ink" x="148" y="72" width="240" height="84" />
    <rect class="fig-sheet" x="140" y="64" width="240" height="84" />
    <rect class="fig-dark" x="140" y="64" width="64" height="26" />
    <text class="fig-on-dark" x="172" y="82" font-size="14" text-anchor="middle">{{ name }}</text>

    <!-- The parameters the arguments land in -->
    <g v-for="input in inputs" :key="`${input.parameter}-slot`">
      <rect class="fig-sunk" :x="input.x + 22" y="70" width="34" height="24" />
      <text :x="input.x + 39" y="87" font-size="14" text-anchor="middle">{{ input.parameter }}</text>
    </g>

    <text class="fig-body" x="260" y="128" font-size="17" text-anchor="middle">{{ body }}</text>

    <!-- The return value coming out -->
    <path class="fig-line" d="M260 150v16M252 158l8 9 8-9" />
    <rect class="fig-done" x="240" y="168" width="40" height="28" />
    <text x="260" y="188" font-size="17" text-anchor="middle">{{ result }}</text>
    <text class="fig-note" x="330" y="188" font-size="15">the return value</text>
    <path class="fig-pen" d="M324 183c-12 2-22 1-34-1M298 176l-9 6 9 7" />
  </svg>
</template>
