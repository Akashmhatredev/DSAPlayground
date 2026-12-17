<script setup>
// Chaining with 7 buckets. tea, eat and ate all add up to 314, so they collide
// in bucket 6 and form a chain of three entries; cat sits alone in bucket 4.
const buckets = [
  { index: 0, chain: [] },
  { index: 1, chain: [] },
  { index: 2, chain: [] },
  { index: 3, chain: [] },
  { index: 4, chain: ['cat: 4'] },
  { index: 5, chain: [] },
  { index: 6, chain: ['tea: 1', 'eat: 2', 'ate: 3'], crowded: true },
]
const top = 14
const row = 36
const entry = { width: 92, gap: 30 }
const entryX = (place) => 64 + place * (entry.width + entry.gap)

const description =
  'A hash table with 7 buckets, numbered 0 to 6, drawn as a column of rows, each bucket followed by its chain. ' +
  'Bucket 4 holds one entry, cat: 4. Bucket 6 holds a chain of three entries joined by arrows: tea: 1, then eat: 2, then ate: 3. ' +
  'Buckets 0, 1, 2, 3 and 5 are empty. ' +
  'A note under bucket 6 says: all three add up to 314, a collision. Another says: get ate compares 3 entries.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 330" role="img" :aria-label="description">
    <g v-for="bucket in buckets" :key="bucket.index">
      <rect class="fig-dark" x="14" :y="top + bucket.index * row" width="36" height="30" />
      <text class="fig-on-dark" x="32" :y="top + bucket.index * row + 21" font-size="15" text-anchor="middle">{{ bucket.index }}</text>
      <text v-if="bucket.chain.length === 0" class="fig-soft" x="64" :y="top + bucket.index * row + 21" font-size="13">empty</text>
      <g v-for="(text, place) in bucket.chain" :key="text">
        <path v-if="place > 0" class="fig-line-thin" :d="`M${entryX(place) - entry.gap + 4} ${top + bucket.index * row + 15} h${entry.gap - 10} m0 0 l-6 -5 m6 5 l-6 5`" />
        <rect :class="bucket.crowded ? 'fig-active' : 'fig-sheet'" :x="entryX(place)" :y="top + bucket.index * row" :width="entry.width" height="30" />
        <text :x="entryX(place) + entry.width / 2" :y="top + bucket.index * row + 20" font-size="14" text-anchor="middle">{{ text }}</text>
      </g>
    </g>

    <path class="fig-pen" d="M110 279 v-12" />
    <path class="fig-pen" d="M104 273 l6 -6 l6 6" />
    <text class="fig-note" x="64" y="292" font-size="15">all three add up to 314, a collision</text>
    <text class="fig-note" x="64" y="316" font-size="15">get ate compares 3 entries</text>
  </svg>
</template>
