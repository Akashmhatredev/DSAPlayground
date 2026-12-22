<script setup>
// The largest in each window of 3 on [1, 3, 0, 2, 5, 3, 6, 7], as 2 arrives at
// position 3: the window 1 to 3, the queue front to back after 2 has popped 0
// off its back, and the front holding the largest.
const numbers = [1, 3, 0, 2, 5, 3, 6, 7]
const k = 3
const arriving = 3
// Run the queue up to the arrival, so the picture always agrees with the code.
const queue = []
let popped = []
for (let i = 0; i <= arriving; i++) {
  popped = []
  while (queue.length > 0 && numbers[queue[queue.length - 1]] <= numbers[i]) popped.push(queue.pop())
  queue.push(i)
  if (queue[0] <= i - k) queue.shift()
}
const from = arriving - k + 1
const front = queue[0]

const x = (position) => 20 + position * 60
const cellWidth = 130
const queueX = (slot) => 90 + slot * cellWidth
const boxClass = (position) => {
  if (position === arriving) return 'fig-active'
  if (position === front) return 'fig-found'
  if (popped.includes(position)) return 'fig-sunk'
  return 'fig-sheet'
}
const labels = {
  window: `window ${from} to ${arriving}`,
  front: 'front',
  back: 'back',
  popped: 'popped from the back',
  largest: `the largest: ${numbers[front]}`,
}

const description =
  `The numbers ${numbers.join(', ')} drawn as a row of boxes over their positions ${numbers.map((unused, position) => position).join(', ')}, ` +
  `as ${numbers[arriving]} arrives at position ${arriving}. A thick frame marked “${labels.window}” surrounds positions ${from}, ${from + 1} and ${arriving}. ` +
  `Below, the queue is drawn from its “${labels.front}” on the left to its “${labels.back}” on the right: ${queue.map((position) => `position ${position}: ${numbers[position]}`).join(', then ')}. ` +
  `Under the back, a crossed-out box, position ${popped[0]}: ${numbers[popped[0]]}, is marked “${labels.popped}”. ` +
  `Under the front, a note says “${labels.largest}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 310" role="img" :aria-label="description">
    <g v-for="(number, position) in numbers" :key="position">
      <rect :class="boxClass(position)" :x="x(position)" y="50" width="50" height="50" />
      <text class="fig-title" :x="x(position) + 25" y="82" font-size="19" text-anchor="middle">{{ number }}</text>
      <text class="fig-soft" :x="x(position) + 25" y="122" font-size="13" text-anchor="middle">{{ position }}</text>
    </g>
    <rect class="fig-line" :x="x(from) - 6" y="44" :width="k * 60 + 2" height="62" />
    <text class="fig-body" :x="x(from) + (k * 60 - 10) / 2" y="32" font-size="15" text-anchor="middle">{{ labels.window }}</text>

    <text class="fig-soft" x="20" y="212" font-size="15">{{ labels.front }}</text>
    <g v-for="(position, slot) in queue" :key="position">
      <rect :class="position === front ? 'fig-found' : 'fig-active'" :x="queueX(slot)" y="186" :width="cellWidth" height="42" />
      <text class="fig-body" :x="queueX(slot) + cellWidth / 2" y="213" font-size="15" text-anchor="middle">position {{ position }}: {{ numbers[position] }}</text>
    </g>
    <text class="fig-soft" :x="queueX(queue.length) + 12" y="212" font-size="15">{{ labels.back }}</text>

    <g v-for="position in popped" :key="`popped-${position}`">
      <rect class="fig-sunk" :x="queueX(queue.length - 1)" y="252" :width="cellWidth" height="40" />
      <text class="fig-body" :x="queueX(queue.length - 1) + cellWidth / 2" y="278" font-size="15" text-anchor="middle">position {{ position }}: {{ numbers[position] }}</text>
      <line class="fig-line-thin" :x1="queueX(queue.length - 1) + 8" y1="286" :x2="queueX(queue.length - 1) + cellWidth - 8" y2="258" />
    </g>
    <text class="fig-note" :x="queueX(queue.length) + 12" y="277" font-size="14">{{ labels.popped }}</text>
    <text class="fig-note" :x="queueX(0) + cellWidth / 2" y="252" font-size="15" text-anchor="middle">{{ labels.largest }}</text>
  </svg>
</template>
