<script setup>
// The edge case checklist run on the function that starts best at 0: the
// example and two other checks pass, and the three lists with no number above
// 0 get the starting value back instead of the right answer.
const rows = [
  { check: 'the example', input: '[4, 9, 2]', gives: '9', wanted: '9' },
  { check: 'empty', input: '[ ]', gives: '0', wanted: 'null' },
  { check: 'one item', input: '[-3]', gives: '0', wanted: '-3' },
  { check: 'all negative', input: '[-5, -2, -9]', gives: '0', wanted: '-2' },
  { check: 'mixed', input: '[-4, 6, -1]', gives: '6', wanted: '6' },
  { check: 'all the same', input: '[7, 7, 7]', gives: '7', wanted: '7' },
].map((row) => ({ ...row, pass: row.gives === row.wanted }))

const top = 112
const gap = 34
const height = 28
const rowY = (index) => top + index * gap
const failed = rows.filter((row) => !row.pass).length
const note = `the example passes; ${failed === 3 ? 'three' : failed} checks fail`

const sentence = (row) =>
  `${row.check[0].toUpperCase()}${row.check.slice(1)}, ${row.input}, gives ${row.gives}` +
  (row.pass ? ` and ${row.wanted} is wanted: ticked.` : ` but ${row.wanted} is wanted: crossed.`)

const description =
  'A checklist on a clipboard, headed “largest, best = 0”: the function that starts best at 0. ' +
  'It has four columns: check, input, what the code gives, and the answer wanted. ' +
  `Six rows. ${rows.map(sentence).join(' ')} ` +
  'The ticked rows are shaded as finished, and the crossed rows as needing attention. ' +
  `A handwritten note says: ${note}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 580 364" role="img" :aria-label="description">
    <rect class="fig-sheet" x="20" y="30" width="540" height="320" />
    <rect class="fig-dark" x="210" y="14" width="160" height="34" />
    <text class="fig-on-dark" x="290" y="37" font-size="16" text-anchor="middle">checklist</text>
    <text class="fig-title" x="290" y="78" font-size="17" text-anchor="middle">largest, best = 0</text>

    <text class="fig-soft" x="52" y="102" font-size="13">check</text>
    <text class="fig-soft" x="200" y="102" font-size="13">input</text>
    <text class="fig-soft" x="375" y="102" font-size="13" text-anchor="middle">gives</text>
    <text class="fig-soft" x="455" y="102" font-size="13" text-anchor="middle">wanted</text>

    <g v-for="(row, index) in rows" :key="row.check">
      <rect :class="row.pass ? 'fig-done' : 'fig-active'" x="40" :y="rowY(index)" width="500" :height="height" />
      <text class="fig-body" x="52" :y="rowY(index) + 19" font-size="14">{{ row.check }}</text>
      <text x="200" :y="rowY(index) + 19" font-size="14">{{ row.input }}</text>
      <text x="375" :y="rowY(index) + 19" font-size="14" text-anchor="middle">{{ row.gives }}</text>
      <text x="455" :y="rowY(index) + 19" font-size="14" text-anchor="middle">{{ row.wanted }}</text>
      <path v-if="row.pass" class="fig-line" :d="`M505 ${rowY(index) + 14} l6 7 l12 -14`" />
      <path v-else class="fig-line" :d="`M507 ${rowY(index) + 7} l14 14 M521 ${rowY(index) + 7} l-14 14`" />
    </g>

    <text class="fig-note" x="290" y="336" font-size="16" text-anchor="middle">{{ note }}</text>
  </svg>
</template>
