<script setup>
// Three shapes of code and the work each does for 8 items.
const size = 8
const halves = []
for (let left = size; left >= 1; left = left / 2) halves.push(left)

const shapes = [
  { title: 'one loop', steps: size, x: 12 },
  { title: 'a nested loop', steps: size * size, x: 190 },
  { title: 'a loop that halves', steps: halves.length - 1, x: 360 },
]
const stepsLabel = (shape) => `${shape.steps} steps`
// The squares touch, so that each shape reads as one piece of squared paper.
const dot = 16

const description =
  `Three drawings of the work done for ${size} items. ` +
  `“${shapes[0].title}” is a single row of ${size} squares: ${stepsLabel(shapes[0])}. ` +
  `“${shapes[1].title}” is a square of ${size} rows of ${size}: ${stepsLabel(shapes[1])}. ` +
  `“${shapes[2].title}” is a row of ${halves[0]} that is cut to ${halves.slice(1).join(', then ')}: ${stepsLabel(shapes[2])}.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 190" role="img" :aria-label="description">
    <g v-for="shape in shapes" :key="shape.title">
      <text class="fig-title" :x="shape.x" y="18" font-size="15">{{ shape.title }}</text>
      <text class="fig-body" :x="shape.x" y="182" font-size="14">{{ stepsLabel(shape) }}</text>
    </g>

    <!-- One loop: a row -->
    <rect v-for="item in size" :key="`row-${item}`" class="fig-done" :x="shapes[0].x + (item - 1) * dot" y="34" :width="dot" :height="dot" />

    <!-- A nested loop: a square -->
    <template v-for="row in size" :key="`grid-${row}`">
      <rect
        v-for="item in size"
        :key="`grid-${row}-${item}`"
        class="fig-active"
        :x="shapes[1].x + (item - 1) * dot"
        :y="34 + (row - 1) * dot"
        :width="dot"
        :height="dot"
      />
    </template>

    <!-- A loop that halves: a row cut in half again and again -->
    <template v-for="(left, index) in halves" :key="`half-${left}`">
      <rect
        v-for="item in left"
        :key="`half-${left}-${item}`"
        class="fig-found"
        :x="shapes[2].x + (item - 1) * dot"
        :y="34 + index * 34"
        :width="dot"
        :height="dot"
      />
    </template>
  </svg>
</template>
