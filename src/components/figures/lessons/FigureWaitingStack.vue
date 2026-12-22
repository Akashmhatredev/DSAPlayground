<script setup>
// The next greater walk on [2, 7, 3, 5, 4, 6, 8] as 6 arrives at position 5:
// the stack of waiting positions, top first, with the two that 6 pops crossed
// out and the one it cannot beat marked as the place the popping stops.
const numbers = [2, 7, 3, 5, 4, 6, 8]
const arriving = 5
// Run the walk up to the arrival, so the picture always agrees with the code.
const answered = []
const stack = []
for (let i = 0; i < arriving; i++) {
  while (stack.length > 0 && numbers[i] > numbers[stack[stack.length - 1]]) answered.push(stack.pop())
  stack.push(i)
}
const waiting = stack.slice().reverse()
const pops = waiting.filter((position) => numbers[arriving] > numbers[position])
const stopper = waiting.find((position) => !(numbers[arriving] > numbers[position]))

const x = (position) => 24 + position * 56
const boxClass = (position) => {
  if (position === arriving) return 'fig-active'
  if (answered.includes(position)) return 'fig-done'
  return 'fig-sheet'
}
const rowTop = (row) => 160 + row * 44
const labels = {
  heading: 'the stack, top first',
  popped: `popped: answer ${numbers[arriving]}`,
  stop: `${numbers[stopper]} > ${numbers[arriving]}: stop`,
  push: `then push ${arriving}`,
  arrives: `${numbers[arriving]} arrives`,
}

const description =
  `The walk for the next greater element on the numbers ${numbers.join(', ')}, drawn as a row of boxes over their positions ${numbers.map((unused, position) => position).join(', ')}, ` +
  `at the moment ${numbers[arriving]} arrives at position ${arriving}, marked “${labels.arrives}”. Positions ${answered.join(' and ')} are shaded as answered already. ` +
  `Below, under the heading “${labels.heading}”, three boxes: ${waiting.map((position) => `position ${position} holding ${numbers[position]}`).join(', ')}. ` +
  `Their numbers never go up from the bottom to the top. The top two are crossed through, each with a note “${labels.popped}”. ` +
  `Beside position ${stopper}, a note says “${labels.stop}”, and under the stack a last note says “${labels.push}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 320" role="img" :aria-label="description">
    <g v-for="(number, position) in numbers" :key="position">
      <rect :class="boxClass(position)" :x="x(position)" y="30" width="46" height="46" />
      <text class="fig-title" :x="x(position) + 23" y="60" font-size="19" text-anchor="middle">{{ number }}</text>
      <text class="fig-soft" :x="x(position) + 23" y="96" font-size="13" text-anchor="middle">{{ position }}</text>
    </g>
    <text class="fig-note" :x="x(arriving) + 23" y="20" font-size="14" text-anchor="middle">{{ labels.arrives }}</text>

    <text class="fig-soft" x="40" y="146" font-size="14">{{ labels.heading }}</text>
    <g v-for="(position, row) in waiting" :key="position">
      <rect :class="pops.includes(position) ? 'fig-sunk' : 'fig-sheet'" x="40" :y="rowTop(row)" width="210" height="36" />
      <text class="fig-body" x="145" :y="rowTop(row) + 24" font-size="15" text-anchor="middle">position {{ position }}: {{ numbers[position] }}</text>
      <line v-if="pops.includes(position)" class="fig-line-thin" x1="48" :y1="rowTop(row) + 30" x2="242" :y2="rowTop(row) + 6" />
      <text class="fig-note" x="270" :y="rowTop(row) + 24" font-size="15">{{ pops.includes(position) ? labels.popped : labels.stop }}</text>
    </g>
    <path class="fig-pen" :d="`M${x(arriving) + 23} 104 C ${x(arriving) + 23} 140, 300 120, 262 170`" />
    <path class="fig-pen" d="M262 170 l1 -11 m-1 11 l-10 -5" />
    <text class="fig-note" x="40" y="306" font-size="15">{{ labels.push }}</text>
  </svg>
</template>
