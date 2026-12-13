<script setup>
// An array as a row of lockers, with the index on each door counting the
// distance from the start of the row.
const values = [4, 9, 2, 7]
const lockers = values.map((value, index) => ({ value, index, x: 40 + index * 104 }))
const notes = { start: 'start of the array', distance: 'index = how far from the start', length: `length ${values.length}` }
const last = values.length - 1

const description =
  `An array drawn as a row of ${values.length} lockers holding ${values.slice(0, -1).join(', ')} and ${values.at(-1)}. ` +
  `The index on each door counts how far that locker is from the ${notes.start}: 0, 1, 2 and 3. ` +
  `A bracket under the row reads “${notes.length}”, and the last index is ${last}, one less. ` +
  `A note says “${notes.distance}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 230" role="img" :aria-label="description">
    <!-- Where the array starts -->
    <path class="fig-pen" d="M30 34 v26 m0 0 l-6 -9 m6 9 l6 -9" />
    <text class="fig-note" x="30" y="24" font-size="15">{{ notes.start }}</text>

    <g v-for="locker in lockers" :key="locker.index">
      <rect class="fig-ink" :x="locker.x + 6" y="70" width="88" height="96" />
      <rect :class="locker.index === 0 ? 'fig-found' : 'fig-sheet'" :x="locker.x" y="64" width="88" height="96" />
      <!-- The number on the door -->
      <rect class="fig-dark" :x="locker.x + 28" y="72" width="32" height="24" />
      <text class="fig-on-dark" :x="locker.x + 44" y="89" font-size="14" text-anchor="middle">{{ locker.index }}</text>
      <text class="fig-title" :x="locker.x + 44" y="136" font-size="26" text-anchor="middle">{{ locker.value }}</text>
    </g>

    <!-- The length, under the row -->
    <path class="fig-line-thin" :d="`M40 182 v8 h${values.length * 104 - 16} v-8`" />
    <text :x="40 + (values.length * 104 - 16) / 2" y="210" font-size="13" text-anchor="middle">{{ notes.length }}</text>

    <text class="fig-note" x="470" y="40" font-size="15" text-anchor="end">{{ notes.distance }}</text>
  </svg>
</template>
