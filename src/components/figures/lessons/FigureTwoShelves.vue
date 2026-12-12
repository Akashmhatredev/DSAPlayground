<script setup>
// Turning a row round: swapping in the row itself, or copying to a second row.
const size = 6
const ways = [
  { title: 'swap where they are', extra: 1, x: 14, spare: 'spare' },
  { title: 'copy to a second row', extra: size, x: 276, spare: 'second row' },
]
const roomLabel = (way) => `extra room: ${way.extra}`
const cell = { size: 30, gap: 5 }
const rowWidth = size * (cell.size + cell.gap) - cell.gap

const description =
  `Two ways of turning a row of ${size} boxes round. ` +
  `On the left, “${ways[0].title}”: the first and last boxes change places, using one box marked “${ways[0].spare}” to hold a value for a moment. Its label reads “${roomLabel(ways[0])}”. ` +
  `On the right, “${ways[1].title}”: a whole ${ways[1].spare} of ${size} boxes is filled from the first row. Its label reads “${roomLabel(ways[1])}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 190" role="img" :aria-label="description">
    <g v-for="way in ways" :key="way.title">
      <text class="fig-title" :x="way.x" y="18" font-size="15">{{ way.title }}</text>

      <!-- The row that was given -->
      <rect
        v-for="position in size"
        :key="position"
        :class="way.extra === 1 && (position === 1 || position === size) ? 'fig-active' : 'fig-sheet'"
        :x="way.x + (position - 1) * (cell.size + cell.gap)"
        y="34"
        :width="cell.size"
        :height="cell.size"
      />

      <!-- The extra room -->
      <template v-if="way.extra === 1">
        <path class="fig-pen" :d="`M${way.x + 15} 70 q${rowWidth / 2 - 15} 44 ${rowWidth - 30} 0`" />
        <path class="fig-pen" :d="`M${way.x + rowWidth - 15} 70 l-11 2 m11 -2 l-4 11`" />
        <rect class="fig-found" :x="way.x + rowWidth / 2 - cell.size / 2" y="112" :width="cell.size" :height="cell.size" />
        <text :x="way.x + rowWidth / 2 + cell.size / 2 + 8" y="132" font-size="12">{{ way.spare }}</text>
      </template>
      <template v-else>
        <path class="fig-pen" :d="`M${way.x + rowWidth / 2} 70 v32 m0 0 l-7 -9 m7 9 l7 -9`" />
        <rect
          v-for="position in size"
          :key="`copy-${position}`"
          class="fig-found"
          :x="way.x + (position - 1) * (cell.size + cell.gap)"
          y="112"
          :width="cell.size"
          :height="cell.size"
        />
      </template>

      <text class="fig-body" :x="way.x" y="170" font-size="14">{{ roomLabel(way) }}</text>
    </g>
  </svg>
</template>
