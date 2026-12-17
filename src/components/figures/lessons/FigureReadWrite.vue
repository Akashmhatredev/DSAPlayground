<script setup>
// Removing the repeats from [1, 1, 2, 3, 3, 3, 4] in place: the read pointer
// skips each repeat and copies each new number forward to the write pointer.
const before = [1, 1, 2, 3, 3, 3, 4]
const after = [...before]
const copies = []
const skipped = []
let write = 1
for (let read = 1; read < after.length; read++) {
  if (after[read] !== after[write - 1]) {
    after[write] = after[read]
    copies.push({ value: after[read], from: read, to: write })
    write++
  } else skipped.push(read)
}
const count = write

const x = (position) => 72 + position * 62
const labels = {
  before: 'before',
  after: 'after',
  skip: 'skip',
  kept: `kept: ${count}`,
  left: 'left over',
  note: `read visits all ${before.length} places; write ends at ${count}`,
}

const description =
  `Removing the repeats from ${before.join(', ')} in place. The top row, marked “${labels.before}”, holds the ${before.length} numbers. ` +
  `The repeats at indexes ${skipped.join(', ')} are shaded and marked “${labels.skip}”. ` +
  copies.map((copy) => `An arrow copies ${copy.value} from index ${copy.from} down to index ${copy.to}`).join('. ') +
  `. The bottom row, marked “${labels.after}”, holds ${after.join(', ')}. Its first ${count} places, ${after.slice(0, count).join(', ')}, are marked “${labels.kept}”. ` +
  `Its last ${after.length - count} places are crossed through and marked “${labels.left}”. A note reads “${labels.note}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 290" role="img" :aria-label="description">
    <text class="fig-soft" x="8" y="57" font-size="14">{{ labels.before }}</text>
    <g v-for="(number, position) in before" :key="`b${position}`">
      <rect :class="skipped.includes(position) ? 'fig-sunk' : position === 0 ? 'fig-done' : 'fig-active'" :x="x(position)" y="30" width="54" height="42" />
      <text class="fig-title" :x="x(position) + 27" y="58" font-size="19" text-anchor="middle">{{ number }}</text>
      <text v-if="skipped.includes(position)" class="fig-note" :x="x(position) + 27" y="92" font-size="14" text-anchor="middle">{{ labels.skip }}</text>
    </g>

    <g v-for="copy in copies" :key="`c${copy.from}`">
      <path class="fig-pen" :d="`M${x(copy.from) + 27} 76 C ${x(copy.from) + 27} 128, ${x(copy.to) + 27} 120, ${x(copy.to) + 27} 160`" />
      <path class="fig-pen" :d="`M${x(copy.to) + 21} 152 l6 8 l6 -8`" />
    </g>

    <text class="fig-soft" x="8" y="193" font-size="14">{{ labels.after }}</text>
    <g v-for="(number, position) in after" :key="`a${position}`">
      <rect :class="position < count ? 'fig-done' : 'fig-sunk'" :x="x(position)" y="166" width="54" height="42" />
      <text class="fig-title" :x="x(position) + 27" y="194" font-size="19" text-anchor="middle">{{ number }}</text>
      <line v-if="position >= count" class="fig-line-thin" :x1="x(position) + 6" :y1="202" :x2="x(position) + 48" :y2="172" />
    </g>

    <path class="fig-line-thin" :d="`M${x(0)} 218 v6 H${x(count - 1) + 54} v-6`" />
    <text class="fig-body" :x="(x(0) + x(count - 1) + 54) / 2" y="242" font-size="14" text-anchor="middle">{{ labels.kept }}</text>
    <path class="fig-line-thin" :d="`M${x(count)} 218 v6 H${x(before.length - 1) + 54} v-6`" />
    <text class="fig-body" :x="(x(count) + x(before.length - 1) + 54) / 2" y="242" font-size="14" text-anchor="middle">{{ labels.left }}</text>

    <text class="fig-note" x="260" y="276" font-size="15" text-anchor="middle">{{ labels.note }}</text>
  </svg>
</template>
