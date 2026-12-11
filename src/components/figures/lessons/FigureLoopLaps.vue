<script setup>
// One trip round a counting loop: check, body, change, and back to the check.
const start = 'lap = 1'
const stages = [
  { title: 'check', text: 'lap <= 3 ?', x: 150, y: 14, kind: 'fig-found' },
  { title: 'body', text: 'print the lap', x: 330, y: 74, kind: 'fig-sheet' },
  { title: 'change', text: 'lap = lap + 1', x: 150, y: 134, kind: 'fig-active' },
]
const exit = 'done'

const description =
  `A loop drawn as a track with three stops. It is entered from a box reading “${start}”. ` +
  `The first stop is the ${stages[0].title}: “${stages[0].text}”. While the answer is true, the track goes on to the ${stages[1].title}, “${stages[1].text}”, ` +
  `then to the ${stages[2].title}, “${stages[2].text}”, and from there back up to the check. ` +
  `When the answer to the check is false, an arrow leaves the track to a box reading “${exit}”.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 190" role="img" :aria-label="description">
    <!-- Start -->
    <rect class="fig-ink" x="14" y="24" width="84" height="36" />
    <rect class="fig-sheet" x="8" y="18" width="84" height="36" />
    <text x="50" y="41" font-size="13" text-anchor="middle">{{ start }}</text>
    <path class="fig-line" d="M96 36h46M132 28l10 8-10 8" />

    <g v-for="stage in stages" :key="stage.title">
      <rect class="fig-ink" :x="stage.x + 6" :y="stage.y + 6" width="150" height="44" />
      <rect :class="stage.kind" :x="stage.x" :y="stage.y" width="150" height="44" />
      <text :x="stage.x + 10" :y="stage.y + 17" font-size="11">{{ stage.title.toUpperCase() }}</text>
      <text class="fig-body" :x="stage.x + 10" :y="stage.y + 35" font-size="14">{{ stage.text }}</text>
    </g>

    <!-- check to body -->
    <path class="fig-line" d="M306 36h100v30M398 56l8 10 8-10" />
    <text x="318" y="28" font-size="12">true</text>
    <!-- body to change -->
    <path class="fig-line" d="M406 124v32H314M324 148l-10 8 10 8" />
    <!-- change back up to check -->
    <path class="fig-line" d="M142 156H120V52h22M132 44l10 8-10 8" />

    <!-- The way out -->
    <path class="fig-line" d="M225 64v32M217 86l8 10 8-10" />
    <text x="234" y="84" font-size="12">false</text>
    <rect class="fig-dark" x="196" y="98" width="58" height="26" />
    <text class="fig-on-dark" x="225" y="116" font-size="12" text-anchor="middle">{{ exit }}</text>
  </svg>
</template>
