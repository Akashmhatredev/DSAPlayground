<script setup>
// Checking the brackets ([]{}) with a stack: each character in turn, what is
// done with it, and the stack straight afterwards, newest bracket on top.
const columns = [
  { char: '(', action: 'push', stack: ['('] },
  { char: '[', action: 'push', stack: ['(', '['] },
  { char: ']', action: 'pop', stack: ['('], pair: true },
  { char: '{', action: 'push', stack: ['(', '{'] },
  { char: '}', action: 'pop', stack: ['('], pair: true },
  { char: ')', action: 'pop', stack: [], pair: true },
]
const x = (index) => 40 + index * 80
const width = 44
const base = 236
const height = 30

const description =
  'How a stack checks the brackets ([]{}). The six characters are drawn in a row: (, [, ], {, } and ). ' +
  'Under each one is what is done with it, push or pop, and under that the stack straight afterwards, drawn as a small pile with the newest bracket on top. ' +
  'After ( the stack holds (. After [ it holds ( with [ on top. Then ] pops the [, its partner, leaving (. ' +
  'The { is pushed on top of the (, and } pops it again, leaving (. Finally ) pops the (, and the stack is empty. ' +
  'The three closing brackets are shaded because each one found its partner. ' +
  'A note at the bottom says: empty at the end, so balanced.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <g v-for="(column, index) in columns" :key="index">
      <rect :class="column.pair ? 'fig-done' : 'fig-sheet'" :x="x(index)" y="24" :width="width" height="40" />
      <text class="fig-title" :x="x(index) + width / 2" y="52" font-size="20" text-anchor="middle">{{ column.char }}</text>
      <text class="fig-note" :x="x(index) + width / 2" y="94" font-size="15" text-anchor="middle">{{ column.action }}</text>
      <rect
        v-for="(bracket, level) in column.stack"
        :key="level"
        :class="level === column.stack.length - 1 ? 'fig-active' : 'fig-sunk'"
        :x="x(index)"
        :y="base - (level + 1) * height"
        :width="width"
        :height="height"
      />
      <text
        v-for="(bracket, level) in column.stack"
        :key="`char-${level}`"
        class="fig-title"
        :x="x(index) + width / 2"
        :y="base - level * height - 9"
        font-size="16"
        text-anchor="middle"
      >
        {{ bracket }}
      </text>
      <line class="fig-line-thin" :x1="x(index) - 6" :y1="base" :x2="x(index) + width + 6" :y2="base" />
    </g>
    <text class="fig-soft" :x="x(5) + width / 2" :y="base - 12" font-size="13" text-anchor="middle">empty</text>
    <text class="fig-body" x="260" y="282" font-size="15" text-anchor="middle">empty at the end, so balanced</text>
  </svg>
</template>
