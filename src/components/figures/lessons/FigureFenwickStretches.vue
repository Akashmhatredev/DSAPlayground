<script setup>
// The values 5, 3, 8, 1, 6, 2, 7, 4 and their Fenwick tree. The total of the
// first 6 values is tree[6] (positions 5 to 6) plus tree[4] (positions 1 to
// 4): 6 is 110, and dropping its lowest set bit gives 4, then 0.
const values = [5, 3, 8, 1, 6, 2, 7, 4]
const tree = [0, ...values]
for (let i = 1; i < tree.length; i++) {
  const up = i + (i & -i)
  if (up < tree.length) tree[up] += tree[i]
}
const used = [6, 4]
const asked = 6
const total = used.reduce((sum, i) => sum + tree[i], 0)
const cell = 46
const x = (position) => 100 + (position - 1) * 52
const positions = values.map((unused, k) => k + 1)
const covers = (i) => [i - (i & -i) + 1, i]
const labels = {
  position: 'position',
  values: 'values',
  tree: 'tree',
  four: `tree[4]: positions ${covers(4)[0]} to ${covers(4)[1]}`,
  six: `tree[6]: ${covers(6)[0]} to ${covers(6)[1]}`,
  sum: `sum(${asked}) = tree[6] + tree[4] = ${used.map((i) => tree[i]).join(' + ')} = ${total}`,
  drops: '6 (110) drops its lowest set bit to 4 (100), then 4 drops to 0',
}

const description =
  `A Fenwick tree over 8 values. The top row, labelled ${labels.values}, holds ${values.join(', ')} at ${labels.position}s ${positions.join(', ')}; positions 1 to ${asked} are shaded. ` +
  `The row below, labelled ${labels.tree}, holds ${tree.slice(1).join(', ')}: each place holds the total of a stretch ending at its own position. ` +
  `tree[4], holding ${tree[4]}, and tree[6], holding ${tree[6]}, are highlighted. Brackets show what they cover: “${labels.four}” and “${labels.six}”. ` +
  `Below: ${labels.sum}. A note says: ${labels.drops}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <text class="fig-soft" x="12" y="40" font-size="12">{{ labels.position }}</text>
    <text v-for="position in positions" :key="`p${position}`" class="fig-soft" :x="x(position) + cell / 2" y="40" font-size="12" text-anchor="middle">{{ position }}</text>

    <text class="fig-body" x="12" y="76" font-size="14">{{ labels.values }}</text>
    <g v-for="position in positions" :key="`v${position}`">
      <rect :class="position <= asked ? 'fig-found' : 'fig-sheet'" :x="x(position)" y="48" :width="cell" height="42" />
      <text class="fig-title" :x="x(position) + cell / 2" y="76" font-size="18" text-anchor="middle">{{ values[position - 1] }}</text>
    </g>

    <path class="fig-pen" :d="`M${x(1) + 2} 98 v8 H${x(4) + cell - 2} v-8`" />
    <text class="fig-note" :x="(x(1) + x(4) + cell) / 2" y="124" font-size="14" text-anchor="middle">{{ labels.four }}</text>
    <path class="fig-pen" :d="`M${x(5) + 2} 98 v8 H${x(6) + cell - 2} v-8`" />
    <text class="fig-note" :x="(x(5) + x(6) + cell) / 2" y="124" font-size="14" text-anchor="middle">{{ labels.six }}</text>

    <text class="fig-body" x="12" y="166" font-size="14">{{ labels.tree }}</text>
    <g v-for="position in positions" :key="`t${position}`">
      <rect :class="used.includes(position) ? 'fig-active' : 'fig-sunk'" :x="x(position)" y="138" :width="cell" height="42" />
      <text class="fig-title" :x="x(position) + cell / 2" y="166" font-size="18" text-anchor="middle">{{ tree[position] }}</text>
    </g>

    <text class="fig-title" x="260" y="226" font-size="18" text-anchor="middle">{{ labels.sum }}</text>
    <text class="fig-note" x="260" y="264" font-size="14" text-anchor="middle">{{ labels.drops }}</text>
  </svg>
</template>
