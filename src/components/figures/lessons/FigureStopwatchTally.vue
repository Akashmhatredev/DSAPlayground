<script setup>
// The same code on two computers: the stopwatches disagree, the step counts agree.
const steps = 4
const computers = [
  { name: 'Old computer', watch: 'slow', x: 16, sweep: 'M96 96 L96 66 M96 96 L122 108' },
  { name: 'New computer', watch: 'quick', x: 272, sweep: 'M352 96 L352 66 M352 96 L364 72' },
]
const heading = 'the same code'
const labels = { watch: 'stopwatch', tally: 'steps' }

const description =
  `Two computers run ${heading}. ` +
  computers.map((computer) => `On the ${computer.name.toLowerCase()} the ${labels.watch} reads “${computer.watch}”, and the tally of ${labels.tally} shows ${steps}`).join('. ') +
  `. The stopwatches differ because the computers differ. The tallies are the same, ${steps} strokes each, because the method is the same.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 190" role="img" :aria-label="description">
    <text class="fig-soft" x="260" y="16" font-size="12" text-anchor="middle">{{ heading }}</text>

    <g v-for="computer in computers" :key="computer.name">
      <rect class="fig-ink" :x="computer.x + 6" y="30" width="226" height="150" />
      <rect class="fig-sheet" :x="computer.x" y="24" width="226" height="150" />
      <text class="fig-title" :x="computer.x + 113" y="46" font-size="15" text-anchor="middle">{{ computer.name }}</text>

      <!-- The stopwatch: a dial with a button on top -->
      <rect class="fig-ink" :x="computer.x + 75" y="52" width="10" height="8" />
      <circle :class="computer.watch === 'slow' ? 'fig-active' : 'fig-sunk'" :cx="computer.x + 80" cy="96" r="34" />
      <path class="fig-line" :d="computer.sweep" />
      <text class="fig-soft" :x="computer.x + 80" y="146" font-size="12" text-anchor="middle">{{ labels.watch }}</text>
      <text :x="computer.x + 80" y="164" font-size="15" text-anchor="middle">{{ computer.watch }}</text>

      <!-- The tally: one stroke for each step -->
      <rect class="fig-done" :x="computer.x + 134" y="66" width="76" height="60" />
      <path
        v-for="stroke in steps"
        :key="stroke"
        class="fig-line"
        :d="`M${computer.x + 138 + stroke * 14} 78 v36`"
      />
      <text class="fig-soft" :x="computer.x + 172" y="146" font-size="12" text-anchor="middle">{{ labels.tally }}</text>
      <text :x="computer.x + 172" y="164" font-size="15" text-anchor="middle">{{ steps }}</text>
    </g>
  </svg>
</template>
