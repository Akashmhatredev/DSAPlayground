<script setup>
// Three nesting dolls, each opened by its own call of openDoll: the calls go
// down to the solid doll, then each one finishes, smallest first.
const dolls = [
  { size: 3, x: 40, scale: 1 },
  { size: 2, x: 210, scale: 0.78 },
  { size: 1, x: 350, scale: 0.56 },
]
const ground = 196
const height = (doll) => 150 * doll.scale
const width = (doll) => 96 * doll.scale

const description =
  'Three nesting dolls in a row, getting smaller: doll 3, doll 2 and doll 1. Under each is the call that deals with it: openDoll(3), openDoll(2), openDoll(1). ' +
  'Arrows marked “calls” lead from each call to the next, smaller one. Doll 1 is shaded and marked “solid: no more calls”. ' +
  'A long arrow underneath, marked “then each call finishes, smallest first”, runs back from openDoll(1) to openDoll(3).'
</script>

<template>
  <svg class="figure" viewBox="0 0 520 300" role="img" :aria-label="description">
    <g v-for="doll in dolls" :key="doll.size">
      <!-- The body, then the head on top of it. -->
      <rect
        :class="doll.size === 1 ? 'fig-done' : 'fig-sheet'"
        :x="doll.x"
        :y="ground - height(doll) * 0.72"
        :width="width(doll)"
        :height="height(doll) * 0.72"
        rx="18"
      />
      <circle
        :class="doll.size === 1 ? 'fig-done' : 'fig-sheet'"
        :cx="doll.x + width(doll) / 2"
        :cy="ground - height(doll) * 0.72 - (height(doll) * 0.28) / 2 + 4"
        :r="(height(doll) * 0.28) / 2 + 4"
      />
      <text class="fig-title" :x="doll.x + width(doll) / 2" :y="ground - height(doll) * 0.3" font-size="20" text-anchor="middle">{{ doll.size }}</text>
      <text class="fig-body" :x="doll.x + width(doll) / 2" :y="ground + 30" font-size="15" text-anchor="middle">openDoll({{ doll.size }})</text>
    </g>

    <path class="fig-pen" d="M146 140 h52" />
    <path class="fig-pen" d="M190 133 l9 7 l-9 7" />
    <text class="fig-note" x="150" y="128" font-size="14">calls</text>
    <path class="fig-pen" d="M290 156 h48" />
    <path class="fig-pen" d="M330 149 l9 7 l-9 7" />
    <text class="fig-note" x="292" y="144" font-size="14">calls</text>

    <text class="fig-note" x="410" y="132" font-size="14">solid: no</text>
    <text class="fig-note" x="410" y="150" font-size="14">more calls</text>

    <path class="fig-pen" d="M380 252 H 90" />
    <path class="fig-pen" d="M99 245 l-9 7 l9 7" />
    <text class="fig-note" x="235" y="282" font-size="14" text-anchor="middle">then each call finishes, smallest first</text>
  </svg>
</template>
