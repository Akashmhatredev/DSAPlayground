<script setup>
// A window of 3 sliding one place along [4, 2, 7, 1, 8, 3, 5]: the first
// window's sum, then one move that adds the newcomer and takes away the leaver.
const numbers = [4, 2, 7, 1, 8, 3, 5]
const k = 3
const sums = []
let sum = 0
for (let i = 0; i < k; i++) sum += numbers[i]
sums.push(sum)
for (let end = k; end < numbers.length; end++) {
  sum = sum + numbers[end] - numbers[end - k]
  sums.push(sum)
}
const first = sums[0]
const second = sums[1]
const coming = numbers[k]
const leaving = numbers[0]

const x = (position) => 24 + position * 50
const rows = [
  { y: 46, start: 0, label: 'first window', sum: `sum ${first}` },
  { y: 156, start: 1, label: 'one step on', sum: `${first} + ${coming} − ${leaving} = ${second}` },
]
const labels = { comes: 'comes in', leaves: 'leaves', all: `window sums: ${sums.join(', ')}` }
const boxClass = (row, position) => {
  if (row.start === 1 && position === 0) return 'fig-sunk'
  if (row.start === 1 && position === k) return 'fig-found'
  return position >= row.start && position < row.start + k ? 'fig-active' : 'fig-sheet'
}

const description =
  `The numbers ${numbers.join(', ')} drawn twice, with a window of ${k} marked by a thick frame. ` +
  `In the top row, labelled “${rows[0].label}”, the frame holds ${numbers.slice(0, k).join(', ')}, and a note says “${rows[0].sum}”. ` +
  `In the bottom row, labelled “${rows[1].label}”, the frame has moved one place to hold ${numbers.slice(1, k + 1).join(', ')}. ` +
  `${coming} is marked “${labels.comes}” and ${leaving}, now outside the frame, is crossed through and marked “${labels.leaves}”. A note says “${rows[1].sum}”. ` +
  `Underneath, a line reads “${labels.all}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 280" role="img" :aria-label="description">
    <g v-for="row in rows" :key="row.label">
      <text class="fig-soft" :x="x(0)" :y="row.y - 16" font-size="14">{{ row.label }}</text>
      <g v-for="(number, position) in numbers" :key="position">
        <rect :class="boxClass(row, position)" :x="x(position)" :y="row.y" width="42" height="42" />
        <text class="fig-title" :x="x(position) + 21" :y="row.y + 28" font-size="18" text-anchor="middle">{{ number }}</text>
      </g>
      <rect class="fig-line" :x="x(row.start) - 5" :y="row.y - 5" :width="k * 50 + 2" height="52" />
      <text class="fig-body" x="384" :y="row.y + 27" font-size="15">{{ row.sum }}</text>
    </g>

    <line class="fig-line-thin" :x1="x(0) + 6" :y1="rows[1].y + 36" :x2="x(0) + 36" :y2="rows[1].y + 6" />
    <text class="fig-note" :x="x(0) + 21" :y="rows[1].y + 64" font-size="14" text-anchor="middle">{{ labels.leaves }}</text>
    <text class="fig-note" :x="x(k) + 21" :y="rows[1].y + 64" font-size="14" text-anchor="middle">{{ labels.comes }}</text>

    <text class="fig-body" x="260" y="264" font-size="15" text-anchor="middle">{{ labels.all }}</text>
  </svg>
</template>
