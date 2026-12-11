<script setup>
// "Experiment": a list being checked one item at a time, with the controls
// that will drive every animation: step back, play, step forward.
const values = [7, 3, 9, 4, 1]
const step = 3
const steps = 7

// Items before the current one are finished; the current one is being looked at.
const cells = values.map((value, index) => ({
  value,
  x: 22 + index * 56,
  state: index < step - 1 ? 'fig-done' : index === step - 1 ? 'fig-active' : 'fig-sheet',
}))

const description =
  `A list of five numbers, ${values.slice(0, -1).join(', ')} and ${values.at(-1)}, being checked one at a time. ` +
  `The first ${step - 1} are finished and number ${step}, ` +
  `the ${values[step - 1]}, is being looked at now. Below are buttons to step back, play and step forward, ` +
  `and a bar showing step ${step} of ${steps}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 320 190" role="img" :aria-label="description">
    <polygon class="fig-ink" points="150,16 170,16 160,32" />

    <g v-for="cell in cells" :key="cell.x">
      <rect :class="cell.state" :x="cell.x" y="40" width="52" height="52" />
      <text :x="cell.x + 26" y="75" font-size="24" text-anchor="middle">{{ cell.value }}</text>
    </g>

    <!-- Step back, play, step forward. -->
    <rect class="fig-sheet" x="78" y="110" width="52" height="40" />
    <path class="fig-ink" d="M113 120 101 130 113 140ZM95 120h4v20h-4z" />
    <rect class="fig-found" x="134" y="110" width="52" height="40" />
    <path class="fig-ink" d="M153 119 170 130 153 141Z" />
    <rect class="fig-sheet" x="190" y="110" width="52" height="40" />
    <path class="fig-ink" d="M207 120 219 130 207 140ZM221 120h4v20h-4z" />

    <!-- The progress bar, filled up to the current step. -->
    <path class="fig-line-thin" d="M22 174H298" />
    <path class="fig-line" d="M22 174H140" />
    <rect class="fig-active" x="134" y="165" width="12" height="18" />
    <text class="fig-soft" x="298" y="164" font-size="13" text-anchor="end">step {{ step }} of {{ steps }}</text>
  </svg>
</template>
