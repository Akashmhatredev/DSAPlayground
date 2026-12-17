<script setup>
// The keys cat, cow and cod in a table of 5 buckets, under three hash
// functions. Only the first letter, or only the length, puts all three in one
// bucket; adding up every letter code gives each key a bucket of its own.
const rows = [
  { title: 'only the first letter', buckets: [[], [], [], [], ['cat', 'cow', 'cod']] },
  { title: 'only the length', buckets: [[], [], [], ['cat', 'cow', 'cod'], []] },
  { title: 'add up the letter codes', buckets: [['cod'], [], ['cat'], [], ['cow']] },
]
const cell = { width: 96, gap: 5, height: 40 }
const left = 8
const rowTop = (index) => 44 + index * 86
const kind = (keys) => (keys.length > 1 ? 'fig-active' : keys.length === 1 ? 'fig-sheet' : 'fig-sunk')

const description =
  'Three ways of choosing a bucket for the keys cat, cow and cod, each drawn as a row of 5 buckets numbered 0 to 4. ' +
  'First row, only the first letter: all three keys are in bucket 4, which is shaded, and buckets 0 to 3 are empty. ' +
  'Second row, only the length: all three keys are in bucket 3, shaded, and the others are empty. ' +
  'Third row, add up the letter codes: cod is in bucket 0, cat in bucket 2 and cow in bucket 4, one key each, and buckets 1 and 3 are empty.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 268" role="img" :aria-label="description">
    <g v-for="(row, index) in rows" :key="row.title">
      <text class="fig-title" :x="left" :y="rowTop(index) - 22" font-size="15">{{ row.title }}</text>
      <g v-for="(keys, bucket) in row.buckets" :key="bucket">
        <rect :class="kind(keys)" :x="left + bucket * (cell.width + cell.gap)" :y="rowTop(index)" :width="cell.width" :height="cell.height" />
        <text class="fig-soft" :x="left + bucket * (cell.width + cell.gap) + cell.width / 2" :y="rowTop(index) - 5" font-size="12" text-anchor="middle">{{ bucket }}</text>
        <text :x="left + bucket * (cell.width + cell.gap) + cell.width / 2" :y="rowTop(index) + 25" font-size="12" text-anchor="middle">{{ keys.join(' ') }}</text>
      </g>
    </g>
  </svg>
</template>
