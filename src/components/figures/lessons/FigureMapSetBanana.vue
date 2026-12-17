<script setup>
// The Map and the Set after reading "banana": the Map links each letter to
// its count, the Set holds each letter once, both in the order first seen.
const word = [...'banana']
const counts = [
  { key: 'b', value: 1 },
  { key: 'a', value: 3 },
  { key: 'n', value: 2 },
]
const top = 128
const row = 42

const description =
  'The word banana, drawn as six letters in a row. ' +
  'Below it on the left, the Map called counts, with a column of keys and a column of values: key b with value 1, key a with value 3, and key n with value 2, each key joined to its value by an arrow. ' +
  'On the right, the Set called seen: the keys b, a and n, with no values. ' +
  'A line at the bottom says: both keep their keys in the order they were added.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 300" role="img" :aria-label="description">
    <g v-for="(letter, index) in word" :key="`letter-${index}`">
      <rect class="fig-sheet" :x="160 + index * 40" y="14" width="36" height="36" />
      <text class="fig-title" :x="178 + index * 40" y="38" font-size="17" text-anchor="middle">{{ letter }}</text>
    </g>

    <text class="fig-title" x="160" y="86" font-size="17" text-anchor="middle">Map counts</text>
    <text class="fig-note" x="108" y="114" font-size="14" text-anchor="middle">keys</text>
    <text class="fig-note" x="214" y="114" font-size="14" text-anchor="middle">values</text>
    <g v-for="(entry, index) in counts" :key="`map-${entry.key}`">
      <rect class="fig-sheet" x="84" :y="top + index * row" width="48" height="34" />
      <text class="fig-title" x="108" :y="top + 23 + index * row" font-size="17" text-anchor="middle">{{ entry.key }}</text>
      <path class="fig-line-thin" :d="`M136 ${top + 17 + index * row} h44`" />
      <path class="fig-line-thin" :d="`M173 ${top + 11 + index * row} l7 6 l-7 6`" />
      <rect class="fig-found" x="190" :y="top + index * row" width="48" height="34" />
      <text class="fig-title" x="214" :y="top + 23 + index * row" font-size="17" text-anchor="middle">{{ entry.value }}</text>
    </g>

    <text class="fig-title" x="410" y="86" font-size="17" text-anchor="middle">Set seen</text>
    <text class="fig-note" x="410" y="114" font-size="14" text-anchor="middle">keys</text>
    <g v-for="(entry, index) in counts" :key="`set-${entry.key}`">
      <rect class="fig-sheet" x="386" :y="top + index * row" width="48" height="34" />
      <text class="fig-title" x="410" :y="top + 23 + index * row" font-size="17" text-anchor="middle">{{ entry.key }}</text>
    </g>

    <text class="fig-body" x="280" y="282" font-size="15" text-anchor="middle">both keep their keys in the order they were added</text>
  </svg>
</template>
