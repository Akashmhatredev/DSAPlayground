<script setup>
// Finding your row in a dark cinema by asking the row in front: the question
// goes forward to row 1, which knows its answer, and the answers come back,
// each one bigger by one.
const rows = [1, 2, 3, 4]
const y = (row) => 34 + (row - 1) * 62
const seatX = 70

const description =
  'Four rows of a cinema, row 1 at the top nearest the screen and row 4 at the bottom. One person sits in each row, one behind the other. ' +
  'Arrows on the left go up, from row 4 to row 1, each marked “ask”. Row 1 is shaded and marked “base case: I know, row 1”. ' +
  'Arrows on the right come back down with the answers 1, 2, 3, each row adding one, marked “recursive case: the answer in front, plus 1”. Row 4 ends up with 4.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <rect class="fig-dark" x="20" y="4" width="160" height="12" />
    <g v-for="row in rows" :key="row">
      <rect :class="row === 1 ? 'fig-done' : 'fig-sheet'" x="20" :y="y(row)" width="160" height="40" />
      <circle class="fig-ink" :cx="seatX" :cy="y(row) + 20" r="11" />
      <text class="fig-title" x="120" :y="y(row) + 27" font-size="17" text-anchor="middle">row {{ row }}</text>
    </g>

    <!-- The questions go forward. -->
    <g v-for="row in [2, 3, 4]" :key="`ask-${row}`">
      <path class="fig-pen" :d="`M8 ${y(row) + 14} V ${y(row - 1) + 30}`" />
      <path class="fig-pen" :d="`M2 ${y(row - 1) + 38} l6 -8 l6 8`" />
    </g>
    <text class="fig-note" x="6" y="290" font-size="14">ask</text>

    <!-- The answers come back. -->
    <g v-for="row in [1, 2, 3]" :key="`answer-${row}`">
      <path class="fig-pen" :d="`M196 ${y(row) + 26} V ${y(row + 1) + 12}`" />
      <path class="fig-pen" :d="`M190 ${y(row + 1) + 4} l6 8 l6 -8`" />
      <text class="fig-note" x="208" :y="y(row) + 56" font-size="15">{{ row }}</text>
    </g>

    <text class="fig-body" x="250" y="50" font-size="15">base case: I know,</text>
    <text class="fig-body" x="250" y="70" font-size="15">row 1</text>
    <text class="fig-body" x="250" y="170" font-size="15">recursive case:</text>
    <text class="fig-body" x="250" y="190" font-size="15">the answer in front, plus 1</text>
    <text class="fig-note" x="250" y="250" font-size="15">row 4 ends up with 4</text>
  </svg>
</template>
