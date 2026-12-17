<script setup>
// The search for a pair that adds up to 10 in [1, 3, 4, 6, 8, 11], one row per
// sum: the pointers close in from both ends, ruling out one number each time.
const numbers = [1, 3, 4, 6, 8, 11]
const target = 10

const rows = []
for (let left = 0, right = numbers.length - 1; left < right; ) {
  const sum = numbers[left] + numbers[right]
  const verdict = sum === target ? 'found' : sum < target ? 'too small' : 'too big'
  rows.push({ left, right, sum, verdict })
  if (sum === target) break
  if (sum < target) left++
  else right--
}

const x = (position) => 24 + position * 48
const y = (row) => 52 + row * 42
const labels = { left: 'left', right: 'right', rule: 'each sum rules out one number' }
const boxClass = (row, position) => {
  if (position < row.left || position > row.right) return 'fig-sunk'
  if (position === row.left || position === row.right) return row.verdict === 'found' ? 'fig-found' : 'fig-active'
  return 'fig-sheet'
}

const description =
  `The sorted numbers ${numbers.join(', ')}, drawn in ${rows.length} rows, one row for each sum in the search for two numbers that add up to ${target}. ` +
  `Above the first row, a “${labels.left}” mark points at ${numbers[0]} and a “${labels.right}” mark points at ${numbers.at(-1)}. ` +
  rows
    .map((row, index) => {
      const out = row.verdict === 'too small' ? `, so ${numbers[row.left]} is ruled out` : row.verdict === 'too big' ? `, so ${numbers[row.right]} is ruled out` : ''
      return `Row ${index + 1}: the pointers are on ${numbers[row.left]} and ${numbers[row.right]}, ${numbers[row.left]} + ${numbers[row.right]} = ${row.sum}, ${row.verdict}${out}`
    })
    .join('. ') +
  `. In every row the numbers already ruled out are shaded and crossed through, one more after each sum. A note reads “${labels.rule}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text class="fig-note" :x="x(0) + 20" y="38" font-size="14" text-anchor="middle">{{ labels.left }}</text>
    <text class="fig-note" :x="x(numbers.length - 1) + 20" y="38" font-size="14" text-anchor="middle">{{ labels.right }}</text>

    <g v-for="(row, index) in rows" :key="index">
      <g v-for="(number, position) in numbers" :key="position">
        <rect :class="boxClass(row, position)" :x="x(position)" :y="y(index)" width="40" height="34" />
        <text class="fig-title" :x="x(position) + 20" :y="y(index) + 23" font-size="16" text-anchor="middle">{{ number }}</text>
        <line v-if="position < row.left || position > row.right" class="fig-line-thin" :x1="x(position) + 4" :y1="y(index) + 30" :x2="x(position) + 36" :y2="y(index) + 4" />
      </g>
      <text class="fig-body" x="324" :y="y(index) + 23" font-size="15">{{ numbers[row.left] }} + {{ numbers[row.right] }} = {{ row.sum }}</text>
      <text class="fig-note" x="436" :y="y(index) + 23" font-size="15">{{ row.verdict }}</text>
    </g>

    <text class="fig-body" x="260" y="282" font-size="15" text-anchor="middle">{{ labels.rule }}</text>
  </svg>
</template>
