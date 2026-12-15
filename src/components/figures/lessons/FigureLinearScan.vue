<script setup>
// Linear search for 2: two positions looked at and crossed out, a match, and one never looked at.
const values = [4, 9, 2, 7]
const target = 2
const found = values.indexOf(target)
const x = (position) => 60 + position * 104
const labels = { target: `target: ${target}`, looked: 'looked at, not it', match: 'match: stop', never: 'never looked at', counter: 'i' }

const description =
  `Linear search for ${target} in an array holding ${values.join(', ')}, at indexes 0 to ${values.length - 1}. A tag reads “${labels.target}”. ` +
  `The elements at indexes 0 and 1, holding ${values[0]} and ${values[1]}, are crossed out and marked “${labels.looked}”. ` +
  `The counter ${labels.counter} points at index ${found}, holding ${values[found]}, marked “${labels.match}”. ` +
  `Index ${values.length - 1}, holding ${values.at(-1)}, is marked “${labels.never}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 230" role="img" :aria-label="description">
    <rect class="fig-dark" x="60" y="10" width="110" height="26" />
    <text class="fig-on-dark" x="115" y="28" font-size="14" text-anchor="middle">{{ labels.target }}</text>

    <g v-for="(value, position) in values" :key="position">
      <rect :class="position < found ? 'fig-sunk' : position === found ? 'fig-found' : 'fig-sheet'" :x="x(position)" y="64" width="84" height="64" />
      <text :class="position < found ? 'fig-soft fig-title' : 'fig-title'" :x="x(position) + 42" y="106" font-size="24" text-anchor="middle">{{ value }}</text>
      <path v-if="position < found" class="fig-line" :d="`M${x(position) + 8} 120 L${x(position) + 76} 72`" />
      <text class="fig-soft" :x="x(position) + 42" y="146" font-size="12" text-anchor="middle">{{ position }}</text>
    </g>

    <text class="fig-soft" :x="x(0) + 94" y="56" font-size="13" text-anchor="middle">{{ labels.looked }}</text>
    <text class="fig-note" :x="x(found) + 42" y="56" font-size="15" text-anchor="middle">{{ labels.match }}</text>

    <!-- The counter, under the match -->
    <rect class="fig-dark" :x="x(found) + 28" y="156" width="28" height="22" />
    <text class="fig-on-dark" :x="x(found) + 42" y="172" font-size="13" text-anchor="middle">{{ labels.counter }}</text>

    <text class="fig-soft" :x="x(values.length - 1) + 42" y="200" font-size="13" text-anchor="middle">{{ labels.never }}</text>
    <path class="fig-pen" :d="`M${x(values.length - 1) + 42} 186 v-30`" />
  </svg>
</template>
