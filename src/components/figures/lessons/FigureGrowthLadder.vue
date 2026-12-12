<script setup>
import { GROWTH_RATES, stepsFor } from '@/utils/growth'

// The seven growth rates as bars: the steps each one takes for 10 items.
const size = 10
const heading = `steps for ${size} items`
// Bars are drawn to scale up to this many steps. A longer bar is cut short and marked.
const scaleTop = 100
const bar = { left: 196, width: 190, height: 15, gap: 25, top: 30 }

const rungs = GROWTH_RATES.map((rate, index) => {
  const steps = rate.steps(size)
  return {
    id: rate.id,
    name: rate.name,
    formula: rate.formula,
    value: stepsFor(rate, size),
    cut: steps > scaleTop,
    length: Math.max(3, (Math.min(steps, scaleTop) / scaleTop) * bar.width),
    y: bar.top + index * bar.gap,
  }
})

const cut = rungs.filter((rung) => rung.cut)

const description =
  `A bar for each of the seven growth rates, showing the ${heading}. ` +
  rungs.map((rung) => `${rung.name}, written ${rung.formula}: ${rung.value}`).join('. ') +
  `. The bars are drawn to the same scale up to ${scaleTop} steps. The bars for ${cut.map((rung) => rung.name).join(' and ')} would not fit on the page, so they are cut short and marked with a break.`
</script>

<template>
  <svg class="figure" viewBox="0 0 520 212" role="img" :aria-label="description">
    <text class="fig-soft" :x="bar.left" y="16" font-size="12">{{ heading }}</text>

    <g v-for="rung in rungs" :key="rung.id">
      <text class="fig-title" x="8" :y="rung.y + 12" font-size="14">{{ rung.name }}</text>
      <text class="fig-soft" x="186" :y="rung.y + 12" font-size="12" text-anchor="end">{{ rung.formula }}</text>

      <rect :class="rung.cut ? 'fig-active' : 'fig-done'" :x="bar.left" :y="rung.y" :width="rung.length" :height="bar.height" />
      <!-- A break in a bar that is far too long to draw -->
      <path
        v-if="rung.cut"
        class="fig-sheet"
        :d="`M${bar.left + bar.width - 34} ${rung.y - 4} l10 0 l-8 ${bar.height + 8} l-10 0 Z`"
      />
      <text :x="bar.left + rung.length + 8" :y="rung.y + 12" font-size="12">{{ rung.value }}</text>
    </g>
  </svg>
</template>
