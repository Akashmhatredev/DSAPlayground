<script setup>
// An algorithm as three boxes: what goes in, the steps, what comes out.
const input = [4, 9, 2, 7]
const steps = ['remember the first', 'look at each one', 'keep the bigger'].map((text, index) => ({
  number: index + 1,
  text,
  y: 74 + index * 30,
}))
const output = 9

const cards = input.map((number, index) => ({ number, x: 22 + (index % 2) * 44, y: 70 + Math.floor(index / 2) * 46 }))

const description =
  'An algorithm drawn as three boxes joined by arrows, read from left to right. ' +
  `The first box is labelled input and holds the list ${input.join(', ')}. ` +
  `The second box is labelled steps and lists them: ${steps.map((step) => `${step.number}, ${step.text}`).join('; ')}. ` +
  `The third box is labelled output and holds the answer, ${output}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 190" role="img" :aria-label="description">
    <!-- Input -->
    <rect class="fig-ink" x="16" y="34" width="104" height="144" />
    <rect class="fig-sheet" x="8" y="26" width="104" height="144" />
    <text x="20" y="50" font-size="13">INPUT</text>
    <g v-for="card in cards" :key="card.number">
      <rect class="fig-sunk" :x="card.x" :y="card.y" width="36" height="38" />
      <text :x="card.x + 18" :y="card.y + 26" font-size="18" text-anchor="middle">{{ card.number }}</text>
    </g>

    <path class="fig-line" d="M124 98h34M148 88l10 10-10 10" />

    <!-- Steps -->
    <rect class="fig-ink" x="178" y="34" width="214" height="144" />
    <rect class="fig-found" x="170" y="26" width="214" height="144" />
    <text x="182" y="50" font-size="13">STEPS</text>
    <g v-for="step in steps" :key="step.number">
      <text :x="184" :y="step.y + 16" font-size="15">{{ step.number }}</text>
      <text class="fig-body" :x="204" :y="step.y + 16" font-size="15">{{ step.text }}</text>
    </g>

    <path class="fig-line" d="M396 98h34M420 88l10 10-10 10" />

    <!-- Output -->
    <rect class="fig-ink" x="450" y="34" width="62" height="144" />
    <rect class="fig-sheet" x="442" y="26" width="62" height="144" />
    <text x="448" y="50" font-size="11">OUTPUT</text>
    <rect class="fig-done" x="454" y="86" width="38" height="42" />
    <text x="473" y="114" font-size="20" text-anchor="middle">{{ output }}</text>
  </svg>
</template>
