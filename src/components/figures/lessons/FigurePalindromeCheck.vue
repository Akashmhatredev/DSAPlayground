<script setup>
// Checking 'level' from both ends: each pair matches, moving inwards.
const text = 'level'
const pairs = []
for (let left = 0, right = text.length - 1; left < right; left++, right--) pairs.push({ left, right })
const middle = Math.floor(text.length / 2)
const x = (position) => 90 + position * 72
const labels = { left: 'left', right: 'right', match: 'match', meet: 'the marks meet: true' }

const description =
  `The string ${text} drawn as ${text.length} character boxes with indexes 0 to ${text.length - 1}. ` +
  pairs.map(({ left, right }, number) => `Pair ${number + 1}: the “${labels.left}” mark at index ${left} and the “${labels.right}” mark at index ${right} both hold ${text[left]}, a ${labels.match}`).join('. ') +
  `. The character in the middle, ${text[middle]}, is not compared with anything. A note reads “${labels.meet}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 230" role="img" :aria-label="description">
    <g v-for="(char, position) in [...text]" :key="position">
      <rect :class="position === middle ? 'fig-found' : 'fig-done'" :x="x(position)" y="70" width="56" height="60" />
      <text class="fig-title" :x="x(position) + 28" y="108" font-size="26" text-anchor="middle">{{ char }}</text>
      <text class="fig-soft" :x="x(position) + 28" y="148" font-size="12" text-anchor="middle">{{ position }}</text>
    </g>

    <!-- One arch per pair compared, innermost last -->
    <g v-for="(pair, number) in pairs" :key="number">
      <path class="fig-pen" :d="`M${x(pair.left) + 28} 64 C ${x(pair.left) + 28} ${20 + number * 22}, ${x(pair.right) + 28} ${20 + number * 22}, ${x(pair.right) + 28} 64`" />
      <text class="fig-note" :x="(x(pair.left) + x(pair.right)) / 2 + 28" :y="number === 0 ? 22 : 46" font-size="14" text-anchor="middle">{{ labels.match }} {{ number + 1 }}</text>
    </g>

    <rect class="fig-dark" :x="x(0) + 4" y="160" width="48" height="22" />
    <text class="fig-on-dark" :x="x(0) + 28" y="176" font-size="12" text-anchor="middle">{{ labels.left }}</text>
    <rect class="fig-dark" :x="x(text.length - 1) + 2" y="160" width="52" height="22" />
    <text class="fig-on-dark" :x="x(text.length - 1) + 28" y="176" font-size="12" text-anchor="middle">{{ labels.right }}</text>

    <text class="fig-body" x="260" y="214" font-size="14" text-anchor="middle">{{ labels.meet }}</text>
  </svg>
</template>
