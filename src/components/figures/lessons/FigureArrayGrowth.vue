<script setup>
// The third push into storage with 2 places: a block twice the size is made,
// both elements are copied across, and the new one is written.
const old = [4, 9]
const value = 2
const capacity = old.length * 2
const x = (position) => 204 + position * 78
const labels = { old: 'old block, full', bigger: `new block, ${capacity} places`, copy: 'copy', write: `then write ${value}`, push: `push(${value})` }

const description =
  `${labels.push}: the old block has ${old.length} places, both taken by ${old.join(' and ')}, so it is marked “${labels.old}”. ` +
  `Below it is a “${labels.bigger}”. Arrows marked “${labels.copy}” take ${old.join(' and ')} down into the first ${old.length} places of the new block. ` +
  `The note “${labels.write}” points at the next place, where ${value} goes. The last place is still empty.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 230" role="img" :aria-label="description">
    <text class="fig-title" x="12" y="30" font-size="16">{{ labels.push }}</text>

    <text class="fig-soft" x="12" y="72" font-size="13">{{ labels.old }}</text>
    <g v-for="(item, position) in old" :key="`o${position}`">
      <rect class="fig-sheet" :x="x(position)" y="46" width="64" height="48" />
      <text class="fig-title" :x="x(position) + 32" y="78" font-size="20" text-anchor="middle">{{ item }}</text>
      <path class="fig-pen" :d="`M${x(position) + 32} 100 v40 m0 0 l-6 -9 m6 9 l6 -9`" />
    </g>
    <text class="fig-note" :x="x(old.length) + 4" y="126" font-size="15">{{ labels.copy }}</text>

    <text class="fig-soft" x="12" y="176" font-size="13">{{ labels.bigger }}</text>
    <g v-for="position in capacity" :key="`n${position}`">
      <rect
        :class="position - 1 < old.length ? 'fig-done' : position - 1 === old.length ? 'fig-found' : 'fig-sheet'"
        :x="x(position - 1)"
        y="150"
        width="64"
        height="48"
        :stroke-dasharray="position - 1 > old.length ? '6 5' : undefined"
      />
      <text v-if="position - 1 < old.length" class="fig-title" :x="x(position - 1) + 32" y="182" font-size="20" text-anchor="middle">{{ old[position - 1] }}</text>
      <text v-if="position - 1 === old.length" class="fig-title" :x="x(position - 1) + 32" y="182" font-size="20" text-anchor="middle">{{ value }}</text>
    </g>
    <text class="fig-note" :x="x(old.length) + 32" y="222" font-size="15" text-anchor="middle">{{ labels.write }}</text>
  </svg>
</template>
