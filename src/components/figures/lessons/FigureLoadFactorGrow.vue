<script setup>
// A hash table growing from 2 buckets to 4: cat and dog collide in bucket 0
// at a load factor of 1; after rehashing, dog moves to bucket 2 and the load
// factor is 0.5.
const before = [['cat', 'dog'], []]
const after = [['cat'], [], ['dog'], []]
const moved = 'dog'
const row = 46

const description =
  'A hash table growing from 2 buckets to 4. On the left, 2 buckets: bucket 0 holds cat and dog, a collision, and bucket 1 is empty. ' +
  'Under them: load factor 2 ÷ 2 = 1. ' +
  'An arrow marked “grow and rehash” leads to the right, where there are 4 buckets, numbered 0 to 3. ' +
  'Bucket 0 holds cat, bucket 2 holds dog, shaded because it moved, and buckets 1 and 3 are empty. ' +
  'A note beside dog says 314 % 4 = 2. Under them: load factor 2 ÷ 4 = 0.5.'
</script>

<template>
  <svg class="figure" viewBox="0 0 560 300" role="img" :aria-label="description">
    <text class="fig-title" x="125" y="34" font-size="18" text-anchor="middle">2 buckets</text>
    <g v-for="(bucket, index) in before" :key="`before-${index}`">
      <rect class="fig-sunk" x="30" :y="54 + index * row" width="36" height="36" />
      <text class="fig-soft" x="48" :y="78 + index * row" font-size="15" text-anchor="middle">{{ index }}</text>
      <g v-for="(key, position) in bucket" :key="key">
        <rect :class="index === 0 ? 'fig-active' : 'fig-sheet'" :x="76 + position * 72" :y="54 + index * row" width="64" height="36" />
        <text class="fig-title" :x="108 + position * 72" :y="78 + index * row" font-size="16" text-anchor="middle">{{ key }}</text>
      </g>
    </g>
    <text class="fig-body" x="125" y="262" font-size="15" text-anchor="middle">load factor 2 ÷ 2 = 1</text>

    <text class="fig-note" x="278" y="104" font-size="15" text-anchor="middle">grow and</text>
    <text class="fig-note" x="278" y="122" font-size="15" text-anchor="middle">rehash</text>
    <path class="fig-pen" d="M226 140 h100" />
    <path class="fig-pen" d="M317 132 l9 8 l-9 8" />

    <text class="fig-title" x="435" y="34" font-size="18" text-anchor="middle">4 buckets</text>
    <g v-for="(bucket, index) in after" :key="`after-${index}`">
      <rect class="fig-sunk" x="340" :y="54 + index * row" width="36" height="36" />
      <text class="fig-soft" x="358" :y="78 + index * row" font-size="15" text-anchor="middle">{{ index }}</text>
      <g v-for="key in bucket" :key="key">
        <rect :class="key === moved ? 'fig-found' : 'fig-sheet'" x="386" :y="54 + index * row" width="64" height="36" />
        <text class="fig-title" x="418" :y="78 + index * row" font-size="16" text-anchor="middle">{{ key }}</text>
      </g>
    </g>
    <text class="fig-note" x="460" y="170" font-size="14">314 % 4 = 2</text>
    <text class="fig-body" x="435" y="262" font-size="15" text-anchor="middle">load factor 2 ÷ 4 = 0.5</text>
  </svg>
</template>
