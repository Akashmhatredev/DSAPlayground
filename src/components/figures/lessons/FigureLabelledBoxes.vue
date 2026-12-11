<script setup>
// Three variables as labelled boxes. One of them is sealed.
const boxes = [
  { name: 'score', value: '10', keyword: 'let', sealed: false },
  { name: 'name', value: "'Asha'", keyword: 'let', sealed: false },
  { name: 'daysInWeek', value: '7', keyword: 'const', sealed: true },
].map((box, index) => ({ ...box, x: 12 + index * 168 }))

const note = 'sealed: cannot be replaced'

const description =
  'Three cardboard boxes in a row, each with a label on the front and one card inside. ' +
  boxes
    .map((box) => `The box labelled ${box.name} was made with ${box.keyword} and holds the card ${box.value}.`)
    .join(' ') +
  ` The last box has a strip of tape over its lid, with a note: ${note}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 190" role="img" :aria-label="description">
    <g v-for="box in boxes" :key="box.name">
      <rect class="fig-ink" :x="box.x + 8" y="50" width="148" height="110" />
      <rect class="fig-sunk" :x="box.x" y="42" width="148" height="110" />

      <!-- The card inside the box -->
      <rect class="fig-sheet" :x="box.x + 30" y="58" width="88" height="46" />
      <text :x="box.x + 74" y="88" font-size="19" text-anchor="middle">{{ box.value }}</text>

      <!-- The label on the front -->
      <rect :class="box.sealed ? 'fig-dark' : 'fig-active'" :x="box.x + 14" y="116" width="120" height="26" />
      <text :class="{ 'fig-on-dark': box.sealed }" :x="box.x + 74" y="134" font-size="14" text-anchor="middle">
        {{ box.name }}
      </text>

      <text class="fig-soft" :x="box.x + 4" y="30" font-size="13">{{ box.keyword }}</text>

      <!-- A strip of tape over the lid of a sealed box -->
      <rect v-if="box.sealed" class="fig-found" :x="box.x + 50" y="32" width="48" height="20" />
    </g>

    <text class="fig-note" x="508" y="182" font-size="15" text-anchor="end">{{ note }}</text>
  </svg>
</template>
