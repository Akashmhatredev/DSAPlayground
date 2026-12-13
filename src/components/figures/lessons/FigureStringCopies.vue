<script setup>
// Building abababab: joining each time writes out 2, 4, 6 and 8 characters;
// collecting the pieces and joining once writes 8.
const piece = 'ab'
const count = 4
const steps = Array.from({ length: count }, (unused, index) => piece.repeat(index + 1))
const copiedEach = steps.reduce((total, text) => total + text.length, 0)
const copiedOnce = piece.length * count
const unit = 13
const labels = { each: 'joining each time', once: 'collecting, then joining once', copiedEach: `${copiedEach} characters copied`, copiedOnce: `${copiedOnce} characters copied` }

const description =
  `Building ${steps.at(-1)} two ways. On the left, “${labels.each}”: four new strings are written out, of ${steps.map((text) => text.length).join(', ')} characters, a bar for each, totalling “${labels.copiedEach}”. ` +
  `On the right, “${labels.once}”: four pieces of ${piece} are kept separately, then one string of ${copiedOnce} characters is written, “${labels.copiedOnce}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 230" role="img" :aria-label="description">
    <text class="fig-title" x="16" y="26" font-size="15">{{ labels.each }}</text>
    <g v-for="(text, index) in steps" :key="index">
      <rect class="fig-active" x="16" :y="44 + index * 36" :width="text.length * unit + 8" height="26" />
      <text x="22" :y="62 + index * 36" font-size="13">{{ text }}</text>
    </g>
    <text class="fig-note" x="16" y="210" font-size="15">{{ labels.copiedEach }}</text>

    <text class="fig-title" x="272" y="26" font-size="15">{{ labels.once }}</text>
    <g v-for="index in count" :key="`p${index}`">
      <rect class="fig-sheet" :x="272 + (index - 1) * 52" y="44" width="44" height="26" />
      <text :x="294 + (index - 1) * 52" y="62" font-size="13" text-anchor="middle">{{ piece }}</text>
    </g>
    <path class="fig-pen" d="M370 82 v30 m0 0 l-6 -9 m6 9 l6 -9" />
    <rect class="fig-done" x="272" y="122" :width="copiedOnce * unit + 8" height="26" />
    <text x="278" y="140" font-size="13">{{ steps.at(-1) }}</text>
    <text class="fig-note" x="272" y="210" font-size="15">{{ labels.copiedOnce }}</text>
  </svg>
</template>
