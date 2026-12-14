<script setup>
// Binary search for 33 in eight sorted values: two looks, the first ruling out the left half.
const values = [3, 8, 12, 19, 27, 33, 41, 56]
const target = 33
const first = 3
const second = 5
const x = (position) => 24 + position * 60
const labels = {
  target: `target: ${target}`,
  look1: `look 1: ${values[first]} is too small`,
  look2: `look 2: ${values[second]}, found`,
  ruled: 'ruled out',
  low: 'low',
  middle: 'middle',
  high: 'high',
}

const description =
  `Binary search for ${target} in eight sorted values, ${values.join(', ')}, at indexes 0 to 7. A tag reads “${labels.target}”. ` +
  `Top row, “${labels.look1}”: ${labels.low} marks index 0, ${labels.middle} marks index ${first}, holding ${values[first]}, and ${labels.high} marks index 7. ` +
  `Bottom row, “${labels.look2}”: indexes 0 to ${first} are crossed out and marked “${labels.ruled}”; ${labels.low} marks index ${first + 1}, ${labels.middle} marks index ${second}, holding ${values[second]}, and ${labels.high} marks index 7.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <rect class="fig-dark" x="24" y="6" width="110" height="24" />
    <text class="fig-on-dark" x="79" y="23" font-size="13" text-anchor="middle">{{ labels.target }}</text>

    <!-- Look 1: the whole array -->
    <text class="fig-body" x="24" y="54" font-size="14">{{ labels.look1 }}</text>
    <g v-for="(value, position) in values" :key="`a${position}`">
      <rect :class="position === first ? 'fig-active' : 'fig-sheet'" :x="x(position)" y="64" width="52" height="46" />
      <text class="fig-title" :x="x(position) + 26" y="94" font-size="18" text-anchor="middle">{{ value }}</text>
      <text class="fig-soft" :x="x(position) + 26" y="124" font-size="11" text-anchor="middle">{{ position }}</text>
    </g>
    <text class="fig-note" :x="x(0) + 26" y="142" font-size="14" text-anchor="middle">{{ labels.low }}</text>
    <text class="fig-note" :x="x(first) + 26" y="142" font-size="14" text-anchor="middle">{{ labels.middle }}</text>
    <text class="fig-note" :x="x(7) + 26" y="142" font-size="14" text-anchor="middle">{{ labels.high }}</text>

    <!-- Look 2: the right half -->
    <text class="fig-body" x="24" y="186" font-size="14">{{ labels.look2 }}</text>
    <g v-for="(value, position) in values" :key="`b${position}`">
      <rect :class="position <= first ? 'fig-sunk' : position === second ? 'fig-found' : 'fig-sheet'" :x="x(position)" y="196" width="52" height="46" />
      <text :class="position <= first ? 'fig-soft fig-title' : 'fig-title'" :x="x(position) + 26" y="226" font-size="18" text-anchor="middle">{{ value }}</text>
      <path v-if="position <= first" class="fig-line-thin" :d="`M${x(position) + 6} 236 L${x(position) + 46} 202`" />
      <text class="fig-soft" :x="x(position) + 26" y="256" font-size="11" text-anchor="middle">{{ position }}</text>
    </g>
    <text class="fig-soft" :x="x(0) + 116" y="282" font-size="13" text-anchor="middle">{{ labels.ruled }}</text>
    <text class="fig-note" :x="x(first + 1) + 26" y="276" font-size="14" text-anchor="middle">{{ labels.low }}</text>
    <text class="fig-note" :x="x(second) + 26" y="292" font-size="14" text-anchor="middle">{{ labels.middle }}</text>
    <text class="fig-note" :x="x(7) + 26" y="276" font-size="14" text-anchor="middle">{{ labels.high }}</text>
  </svg>
</template>
