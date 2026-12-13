<script setup>
// Inserting 5 at index 1: the elements from index 1 shift right, from the end.
const before = [4, 9, 2, 7]
const index = 1
const value = 5
const after = [...before.slice(0, index), value, ...before.slice(index)]
const moves = before.slice(index).map((item, offset) => ({ item, from: index + offset, to: index + offset + 1, order: before.length - index - offset })).reverse()
const x = (position) => 30 + position * 96
const labels = { before: 'before', after: 'after', shifts: `${moves.length} shifts, starting from the end` }

const description =
  `Inserting ${value} at index ${index}. The top row holds ${before.join(', ')}, at indexes 0 to ${before.length - 1}. ` +
  moves
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((move) => `Shift ${move.order} moves ${move.item} from index ${move.from} to index ${move.to}`)
    .join('. ') +
  `. The bottom row holds ${after.join(', ')}, with the new ${value} at index ${index}. A note reads “${labels.shifts}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 252" role="img" :aria-label="description">
    <g v-for="(item, position) in before" :key="`b${position}`">
      <rect :class="position >= index ? 'fig-active' : 'fig-sheet'" :x="x(position)" y="28" width="72" height="54" />
      <text class="fig-title" :x="x(position) + 36" y="63" font-size="22" text-anchor="middle">{{ item }}</text>
      <text class="fig-soft" :x="x(position) + 36" y="20" font-size="12" text-anchor="middle">{{ position }}</text>
    </g>

    <!-- One arrow for each shift, numbered in the order they happen. -->
    <g v-for="move in moves" :key="`m${move.from}`">
      <path class="fig-pen" :d="`M${x(move.from) + 40} 88 C ${x(move.from) + 60} 118, ${x(move.to) + 20} 118, ${x(move.to) + 34} 146`" />
      <path class="fig-pen" :d="`M${x(move.to) + 34} 146 l-9 -5 m9 5 l1 -10`" />
      <circle class="fig-sheet" :cx="x(move.from) + 82" cy="112" r="11" />
      <text :x="x(move.from) + 82" y="117" font-size="12" text-anchor="middle">{{ move.order }}</text>
    </g>

    <g v-for="(item, position) in after" :key="`a${position}`">
      <rect :class="position === index ? 'fig-found' : position > index ? 'fig-done' : 'fig-sheet'" :x="x(position)" y="150" width="72" height="54" />
      <text class="fig-title" :x="x(position) + 36" y="185" font-size="22" text-anchor="middle">{{ item }}</text>
      <text class="fig-soft" :x="x(position) + 36" y="222" font-size="12" text-anchor="middle">{{ position }}</text>
    </g>
    <text class="fig-note" x="30" y="236" font-size="14">{{ labels.shifts }}</text>
  </svg>
</template>
