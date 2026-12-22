<script setup>
// Naive pattern matching for 'abra' in 'abracadabra', caught at shift 3: the
// first pair matches, the second differs, so the pattern slides on. The
// places found over the whole search are bracketed above the text.
const text = 'abracadabra'
const pattern = 'abra'
const shift = 3
// Run the whole search, so the picture always agrees with the code.
const found = []
let comparisons = 0
for (let s = 0; s + pattern.length <= text.length; s++) {
  let j = 0
  while (j < pattern.length) {
    comparisons += 1
    if (text[s + j] !== pattern[j]) break
    j += 1
  }
  if (j === pattern.length) found.push(s)
}
const shifts = text.length - pattern.length + 1
// Where the comparing stops at the shift shown.
let stop = 0
while (stop < pattern.length && text[shift + stop] === pattern[stop]) stop += 1

const size = 40
const x = (position) => 28 + position * 42
const letters = [...text]
const patternLetters = [...pattern]
const patternClass = (j) => {
  if (j < stop) return 'fig-done'
  if (j === stop) return 'fig-active'
  return 'fig-sheet'
}
const labels = {
  shift: `shift ${shift}`,
  match: 'match',
  differ: 'differ',
  next: `next: shift ${shift + 1}`,
  found: found.map((place) => `found at ${place}`),
  count: `${comparisons} comparisons over ${shifts} shifts`,
}

const description =
  `The text ${text} drawn as a row of letter boxes over positions ${letters.map((unused, position) => position).join(', ')}. ` +
  `Brackets above positions ${found.map((place) => `${place} to ${place + pattern.length - 1}`).join(' and ')} are labelled “${labels.found.join('” and “')}”. ` +
  `Below, the pattern ${pattern} is drawn at ${labels.shift}, labelled “${labels.shift}”: its first letter ${pattern[0]} sits under the ${text[shift]} at position ${shift} and is marked “${labels.match}”; ` +
  `its second letter ${pattern[stop]} sits under the ${text[shift + stop]} at position ${shift + stop} and is marked “${labels.differ}”. The last two letters are not compared. ` +
  `An arrow to the right says “${labels.next}”. A line at the bottom reads “${labels.count}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 270" role="img" :aria-label="description">
    <g v-for="(place, index) in found" :key="`found-${place}`">
      <path class="fig-line-thin" :d="`M${x(place)} 56 v-10 h${(pattern.length - 1) * 42 + size} v10`" />
      <text class="fig-note" :x="x(place) + ((pattern.length - 1) * 42 + size) / 2" y="36" font-size="14" text-anchor="middle">{{ labels.found[index] }}</text>
    </g>
    <g v-for="(letter, position) in letters" :key="position">
      <rect class="fig-sheet" :x="x(position)" y="62" :width="size" :height="size" />
      <text class="fig-title" :x="x(position) + size / 2" y="90" font-size="20" text-anchor="middle">{{ letter }}</text>
      <text class="fig-soft" :x="x(position) + size / 2" y="120" font-size="12" text-anchor="middle">{{ position }}</text>
    </g>

    <text class="fig-soft" :x="x(shift) - 10" y="160" font-size="14" text-anchor="end">{{ labels.shift }}</text>
    <g v-for="(letter, j) in patternLetters" :key="`pattern-${j}`">
      <rect :class="patternClass(j)" :x="x(shift + j)" y="134" :width="size" :height="size" />
      <text class="fig-title" :x="x(shift + j) + size / 2" y="162" font-size="20" text-anchor="middle">{{ letter }}</text>
    </g>
    <text class="fig-note" :x="x(shift) + size / 2" y="196" font-size="14" text-anchor="middle">{{ labels.match }}</text>
    <text class="fig-note" :x="x(shift + stop) + size / 2" y="216" font-size="14" text-anchor="middle">{{ labels.differ }}</text>
    <path class="fig-pen" :d="`M${x(shift + pattern.length) + 4} 154 h38`" />
    <path class="fig-pen" :d="`M${x(shift + pattern.length) + 42} 154 l-8 -6 m8 6 l-8 6`" />
    <text class="fig-note" :x="x(shift + pattern.length) + 52" y="159" font-size="14">{{ labels.next }}</text>

    <text class="fig-body" x="260" y="248" font-size="15" text-anchor="middle">{{ labels.count }}</text>
  </svg>
</template>
