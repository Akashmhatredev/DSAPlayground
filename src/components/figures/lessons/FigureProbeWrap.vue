<script setup>
// Linear probing with 7 places. Top: tea, eat and ate all have home place 6;
// ate is placed after 3 probes, wrapping around from place 6 to place 0, then
// on to 1. Bottom: tea has been removed and left a tombstone, which a search
// for eat passes on its way round to place 0.
const rows = [
  {
    title: 'set ate, home place 6',
    places: ['eat', 'ate', '', '', '', '', 'tea'],
    found: 1,
    probes: [
      { place: 6, label: '1' },
      { place: 0, label: '2' },
      { place: 1, label: '3' },
    ],
  },
  {
    title: 'remove tea, then get eat',
    places: ['eat', 'ate', '', '', '', '', 'tombstone'],
    found: 0,
    tombstone: 6,
    probes: [
      { place: 6, label: '1' },
      { place: 0, label: '2' },
    ],
    note: 'keep going past it',
  },
]
const cell = { width: 66, gap: 6, height: 38 }
const left = 12
const cellX = (place) => left + place * (cell.width + cell.gap)
const rowTop = (index) => 50 + index * 150
const kind = (row, place, text) => (place === row.found ? 'fig-found' : place === row.tombstone ? 'fig-dark' : text ? 'fig-sheet' : 'fig-sunk')

const description =
  'Two rows of 7 places, numbered 0 to 6, in a table that uses linear probing. ' +
  'Top row, titled set ate, home place 6: place 6 holds tea, place 0 holds eat, and place 1 holds ate, which is shaded. Places 2, 3, 4 and 5 are empty. ' +
  'Numbered probes are marked above the places: 1 at place 6, 2 at place 0 and 3 at place 1. A long arrow under the row, labelled wrap around, leads from place 6 back to place 0. ' +
  'Bottom row, titled remove tea, then get eat: place 6 now holds a dark tombstone, place 0 holds eat, shaded, and place 1 holds ate. ' +
  'Probe 1 is at the tombstone and probe 2 at place 0, and the arrow wraps around again, with the note: keep going past it.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 340" role="img" :aria-label="description">
    <g v-for="(row, index) in rows" :key="row.title">
      <text class="fig-title" :x="left" :y="rowTop(index) - 30" font-size="15">{{ row.title }}</text>

      <g v-for="(text, place) in row.places" :key="place">
        <rect :class="kind(row, place, text)" :x="cellX(place)" :y="rowTop(index)" :width="cell.width" :height="cell.height" />
        <text
          :class="place === row.tombstone ? 'fig-on-dark' : ''"
          :x="cellX(place) + cell.width / 2"
          :y="rowTop(index) + 24"
          :font-size="text.length > 4 ? 11 : 14"
          text-anchor="middle"
        >{{ text }}</text>
        <text class="fig-soft" :x="cellX(place) + cell.width / 2" :y="rowTop(index) + cell.height + 17" font-size="13" text-anchor="middle">{{ place }}</text>
      </g>

      <!-- The probes, numbered in the order they happen -->
      <g v-for="probe in row.probes" :key="probe.place">
        <circle class="fig-active" :cx="cellX(probe.place) + cell.width / 2" :cy="rowTop(index) - 13" r="10" />
        <text :x="cellX(probe.place) + cell.width / 2" :y="rowTop(index) - 8" font-size="13" text-anchor="middle">{{ probe.label }}</text>
      </g>

      <!-- Wrapping around: from place 6 under the row back to place 0 -->
      <path class="fig-pen" :d="`M${cellX(6) + cell.width / 2} ${rowTop(index) + cell.height + 24} q0 22 -30 22 H${cellX(0) + cell.width / 2 + 30} q-30 0 -30 -22`" />
      <path class="fig-pen" :d="`M${cellX(0) + cell.width / 2 - 7} ${rowTop(index) + cell.height + 32} l7 -9 l7 9`" />
      <text class="fig-note" :x="260" :y="rowTop(index) + cell.height + 64" font-size="14" text-anchor="middle">{{ row.note ?? 'wrap around' }}</text>
    </g>
  </svg>
</template>
