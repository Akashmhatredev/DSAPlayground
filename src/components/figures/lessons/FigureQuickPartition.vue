<script setup>
// Partitioning [7, 2, 9, 4, 3, 8, 5] around the pivot 5: before and after.
const before = [7, 2, 9, 4, 3, 8, 5]
const pivot = before.at(-1)
const after = [...before]
let boundary = 0
for (let i = 0; i < after.length - 1; i++) {
  if (after[i] < pivot) {
    ;[after[i], after[boundary]] = [after[boundary], after[i]]
    boundary += 1
  }
}
;[after[after.length - 1], after[boundary]] = [after[boundary], after[after.length - 1]]
const x = (position) => 30 + position * 66
const labels = { before: 'before', after: 'after', pivot: 'pivot', smaller: `smaller than ${pivot}`, rest: 'not smaller', final: 'final place' }

const description =
  `Partitioning ${before.join(', ')} around the ${labels.pivot}, ${pivot}, the last item. Top row, “${labels.before}”: the seven items at indexes numbered 0, 1, 2, 3, 4, 5 and 6, with ${pivot} marked “${labels.pivot}”. ` +
  `Bottom row, “${labels.after}”: ${after.join(', ')}. Indexes 0 to ${boundary - 1} hold ${after.slice(0, boundary).join(', ')}, marked “${labels.smaller}”; ` +
  `index ${boundary} holds the ${labels.pivot}, ${pivot}, marked “${labels.final}”; indexes ${boundary + 1} to 6 hold ${after.slice(boundary + 1).join(', ')}, marked “${labels.rest}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 290" role="img" :aria-label="description">
    <text class="fig-body" x="30" y="24" font-size="14">{{ labels.before }}</text>
    <g v-for="(value, position) in before" :key="`b${position}`">
      <rect :class="position === before.length - 1 ? 'fig-dark' : 'fig-sheet'" :x="x(position)" y="34" width="56" height="48" />
      <text :class="position === before.length - 1 ? 'fig-on-dark fig-title' : 'fig-title'" :x="x(position) + 28" y="65" font-size="20" text-anchor="middle">{{ value }}</text>
      <text class="fig-soft" :x="x(position) + 28" y="98" font-size="11" text-anchor="middle">{{ position }}</text>
    </g>
    <text class="fig-note" :x="x(6) + 28" y="118" font-size="15" text-anchor="middle">{{ labels.pivot }}</text>

    <text class="fig-body" x="30" y="150" font-size="14">{{ labels.after }}</text>
    <g v-for="(value, position) in after" :key="`a${position}`">
      <rect :class="position < boundary ? 'fig-found' : position === boundary ? 'fig-done' : 'fig-sunk'" :x="x(position)" y="160" width="56" height="48" />
      <text class="fig-title" :x="x(position) + 28" y="191" font-size="20" text-anchor="middle">{{ value }}</text>
      <text class="fig-soft" :x="x(position) + 28" y="224" font-size="11" text-anchor="middle">{{ position }}</text>
    </g>
    <path class="fig-pen" :d="`M${x(boundary) - 5} 152 v66`" />
    <path class="fig-pen" :d="`M${x(boundary) + 61} 152 v66`" />
    <text class="fig-note" :x="(x(0) + x(boundary - 1) + 56) / 2" y="250" font-size="15" text-anchor="middle">{{ labels.smaller }}</text>
    <text class="fig-note" :x="x(boundary) + 28" y="272" font-size="15" text-anchor="middle">{{ labels.final }}</text>
    <text class="fig-note" :x="(x(boundary + 1) + x(6) + 56) / 2" y="250" font-size="15" text-anchor="middle">{{ labels.rest }}</text>
  </svg>
</template>
