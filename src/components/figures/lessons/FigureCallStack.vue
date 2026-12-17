<script setup>
// The call stack at its tallest during factorial(3): three frames, the newest
// on top, then the return values handed down one frame at a time.
const frames = [
  { label: 'factorial(1)', detail: 'n = 1, running', kind: 'fig-active' },
  { label: 'factorial(2)', detail: 'n = 2, waiting', kind: 'fig-sheet' },
  { label: 'factorial(3)', detail: 'n = 3, waiting', kind: 'fig-sheet' },
]
const top = 40
const height = 56

const description =
  'The call stack while factorial(3) runs, at its tallest: three frames in a pile above the program. ' +
  'On top, factorial(1) with n = 1, running. Under it, factorial(2) with n = 2, waiting. At the bottom, factorial(3) with n = 3, waiting. ' +
  'An arrow on the left points to the top frame and says “newest on top”. ' +
  'Arrows on the right show the return values going down the pile: factorial(1) returns 1 to factorial(2), which returns 2 to factorial(3), which returns 6 to the program.'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <g v-for="(frame, index) in frames" :key="frame.label">
      <rect :class="frame.kind" x="150" :y="top + index * (height + 6)" width="220" :height="height" />
      <text class="fig-title" x="260" :y="top + index * (height + 6) + 24" font-size="17" text-anchor="middle">{{ frame.label }}</text>
      <text class="fig-body" x="260" :y="top + index * (height + 6) + 45" font-size="14" text-anchor="middle">{{ frame.detail }}</text>
    </g>
    <rect class="fig-dark" x="150" y="230" width="220" height="34" />
    <text class="fig-on-dark" x="260" y="252" font-size="15" text-anchor="middle">the program</text>

    <path class="fig-pen" d="M70 68 h70" />
    <path class="fig-pen" d="M131 61 l9 7 l-9 7" />
    <text class="fig-note" x="20" y="50" font-size="14">newest on top</text>

    <path class="fig-pen" d="M384 68 q40 0 40 30 q0 18 -40 26" />
    <path class="fig-pen" d="M394 117 l-10 7 l11 5" />
    <text class="fig-note" x="432" y="98" font-size="14">returns 1</text>
    <path class="fig-pen" d="M384 130 q40 0 40 30 q0 18 -40 26" />
    <path class="fig-pen" d="M394 179 l-10 7 l11 5" />
    <text class="fig-note" x="432" y="160" font-size="14">returns 2</text>
    <path class="fig-pen" d="M384 192 q40 0 40 30 q0 18 -40 26" />
    <path class="fig-pen" d="M394 241 l-10 7 l11 5" />
    <text class="fig-note" x="432" y="222" font-size="14">returns 6</text>
  </svg>
</template>
