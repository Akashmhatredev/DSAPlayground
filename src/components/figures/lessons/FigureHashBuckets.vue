<script setup>
// A hash table with 7 buckets after cat, dog and ant are set. On the left the
// key cat goes through the hash function: its letter codes add up to 312, and
// 312 % 7 = 4, so an arrow leads to bucket 4, the only bucket looked at.
const buckets = [
  { index: 0, text: 'empty' },
  { index: 1, text: 'ant: 1' },
  { index: 2, text: 'empty' },
  { index: 3, text: 'empty' },
  { index: 4, text: 'cat: 3', found: true },
  { index: 5, text: 'empty' },
  { index: 6, text: 'dog: 5' },
]
const top = 16
const row = 39
const rowMiddle = (index) => top + index * row + 17

const description =
  'A hash table with 7 buckets, numbered 0 to 6, drawn as a column of rows on the right. ' +
  'Bucket 1 holds ant: 1, bucket 4 holds cat: 3 and is shaded, and bucket 6 holds dog: 5. Buckets 0, 2, 3 and 5 are empty. ' +
  'On the left, the key cat goes into a box labelled hash function, which works out 99 + 97 + 116 = 312, then 312 % 7 = 4. ' +
  'An arrow leads from the box to bucket 4. A note under it says: only bucket 4 is looked at.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <!-- The key, and the hash function working it out -->
    <rect class="fig-active" x="80" y="24" width="90" height="40" />
    <text class="fig-title" x="125" y="50" font-size="18" text-anchor="middle">cat</text>
    <path class="fig-pen" d="M125 70 v34 m0 0 l-7 -9 m7 9 l7 -9" />

    <rect class="fig-sheet" x="14" y="110" width="236" height="96" />
    <text class="fig-title" x="132" y="136" font-size="16" text-anchor="middle">hash function</text>
    <text class="fig-body" x="132" y="164" font-size="15" text-anchor="middle">99 + 97 + 116 = 312</text>
    <text class="fig-body" x="132" y="190" font-size="15" text-anchor="middle">312 % 7 = 4</text>

    <path class="fig-pen" :d="`M256 158 C 278 158, 276 ${rowMiddle(4)}, 296 ${rowMiddle(4)}`" />
    <path class="fig-pen" :d="`M287 ${rowMiddle(4) - 7} l9 7 l-9 7`" />
    <text class="fig-note" x="30" y="246" font-size="15">only bucket 4</text>
    <text class="fig-note" x="30" y="268" font-size="15">is looked at</text>

    <!-- The buckets -->
    <g v-for="bucket in buckets" :key="bucket.index">
      <rect class="fig-dark" x="304" :y="top + bucket.index * row" width="40" height="34" />
      <text class="fig-on-dark" x="324" :y="top + bucket.index * row + 23" font-size="16" text-anchor="middle">{{ bucket.index }}</text>
      <rect :class="bucket.found ? 'fig-found' : bucket.text === 'empty' ? 'fig-sunk' : 'fig-sheet'" x="350" :y="top + bucket.index * row" width="150" height="34" />
      <text :class="bucket.text === 'empty' ? 'fig-soft' : ''" x="364" :y="top + bucket.index * row + 23" font-size="15">{{ bucket.text }}</text>
    </g>
  </svg>
</template>
