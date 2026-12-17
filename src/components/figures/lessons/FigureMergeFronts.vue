<script setup>
// Merging three sorted lists with a min-heap that holds the front of each.
// The smallest front, 1, leaves the heap for the merged list, and the next
// value of its own list, 4, is the one that goes in after it.
const lists = [
  { label: 'list 0', y: 70, values: [1, 4, 9] },
  { label: 'list 1', y: 130, values: [2, 3, 10] },
  { label: 'list 2', y: 190, values: [5, 6] },
]
const cellX = (index) => 62 + index * 46
const heap = [
  { value: 1, x: 320, y: 72, kind: 'fig-found' },
  { value: 2, x: 272, y: 152, kind: 'fig-sheet' },
  { value: 5, x: 368, y: 152, kind: 'fig-sheet' },
]
const merged = Array.from({ length: 8 }, (unused, index) => ({ y: 36 + index * 32, value: index === 0 ? 1 : null }))

const description =
  'Merging three sorted lists with a min-heap. On the left, list 0 holds 1, 4, 9; list 1 holds 2, 3, 10; list 2 holds 5, 6. ' +
  'The front of each list, 1, 2 and 5, is shaded. In the middle, the min-heap of the fronts holds 1 on top, shaded, with 2 and 5 below it. ' +
  'On the right is a column of eight places called merged; only the first is filled, with 1. ' +
  'An arrow labelled “smallest out” goes from the top of the heap to the first merged place. ' +
  'A curved arrow from the 4 in list 0 to the heap says “4 goes in next”: the next value of the list the smallest came from.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <g v-for="list in lists" :key="list.label">
      <text class="fig-body" x="8" :y="list.y + 23" font-size="13">{{ list.label }}</text>
      <g v-for="(value, index) in list.values" :key="index">
        <rect :class="index === 0 ? 'fig-active' : 'fig-sheet'" :x="cellX(index)" :y="list.y" width="40" height="36" />
        <text class="fig-title" :x="cellX(index) + 20" :y="list.y + 24" font-size="16" text-anchor="middle">{{ value }}</text>
      </g>
    </g>

    <text class="fig-note" x="320" y="40" font-size="14" text-anchor="middle">min-heap of the fronts</text>
    <line class="fig-line-thin" x1="320" y1="108" x2="272" y2="152" />
    <line class="fig-line-thin" x1="320" y1="108" x2="368" y2="152" />
    <g v-for="node in heap" :key="node.value">
      <rect :class="node.kind" :x="node.x - 22" :y="node.y" width="44" height="36" />
      <text class="fig-title" :x="node.x" :y="node.y + 24" font-size="16" text-anchor="middle">{{ node.value }}</text>
    </g>

    <text class="fig-body" x="482" y="24" font-size="13" text-anchor="middle">merged</text>
    <g v-for="(place, index) in merged" :key="index">
      <rect :class="place.value === null ? 'fig-sunk' : 'fig-done'" x="464" :y="place.y" width="36" height="28" />
      <text v-if="place.value !== null" class="fig-title" x="482" :y="place.y + 20" font-size="15" text-anchor="middle">{{ place.value }}</text>
    </g>

    <path class="fig-pen" d="M346 84 Q410 60 456 52" />
    <path class="fig-pen" d="M446 45 L456 52 L447 59" />
    <text class="fig-note" x="404" y="104" font-size="14" text-anchor="middle">smallest out</text>

    <path class="fig-pen" d="M128 66 Q200 10 296 84" />
    <path class="fig-pen" d="M291 73 L296 84 L284 82" />
    <text class="fig-note" x="190" y="30" font-size="14" text-anchor="middle">4 goes in next</text>
  </svg>
</template>
