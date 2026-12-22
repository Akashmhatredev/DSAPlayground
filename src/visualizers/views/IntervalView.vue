<script setup>
import { computed } from 'vue'
import { listInWords } from '@/utils/words'

// Stretches of a line, such as meetings in a day: a number line across the
// top, each stretch a bar on its own lane, labelled with where it starts and
// ends. A line across them can stand at one point (the sweep line of the
// lesson that teaches it), and a result lane
// under the rest shows stretches worked out from them, such as merged ones.
const props = defineProps({
  /** A step's intervals: { name, items: [{ start, end, label, state }], min, max, cursor, result, resultName }. See trace.js. */
  intervals: { type: Object, required: true },
})

const PAD = 18
const LANE = 30
const AXIS = 34
const span = computed(() => Math.max(1, props.intervals.max - props.intervals.min))
// About 340 pixels across for a short line; a long line gets narrower steps, then scrolls.
const unit = computed(() => Math.max(14, Math.min(40, 300 / span.value)))
const width = computed(() => PAD * 2 + span.value * unit.value)
const xOf = (value) => PAD + (value - props.intervals.min) * unit.value
const step = computed(() => (span.value <= 20 ? 1 : span.value <= 50 ? 5 : 10))
// A label on every tick while the steps are wide enough for two digits; otherwise on every second or fifth.
const labelEvery = computed(() => (unit.value * step.value >= 24 ? step.value : unit.value * step.value >= 12 ? step.value * 2 : step.value * 5))
const ticks = computed(() => {
  const out = []
  const first = Math.ceil(props.intervals.min / step.value) * step.value
  for (let value = first; value <= props.intervals.max; value += step.value) out.push(value)
  return out
})
const resultTop = computed(() => AXIS + props.intervals.items.length * LANE + 26)
const height = computed(() => resultTop.value + (props.intervals.result ? LANE + 4 : -18))

const barWidth = (item) => Math.max(4, xOf(item.end) - xOf(item.start))
const labelOf = (item) => item.label || `${item.start}–${item.end}`

const words = { active: 'being looked at', chosen: 'chosen', rejected: 'left out', done: 'done' }
const description = computed(() => {
  const { name, items, cursor, result, resultName, min, max } = props.intervals
  const parts = [`${name}: ${items.length === 1 ? 'one stretch' : `${items.length} stretches`} on a line from ${min} to ${max}.`]
  if (items.length) parts.push(`${items.map((item) => `${item.label ? `${item.label}, ` : ''}${item.start} to ${item.end}${words[item.state] ? ` (${words[item.state]})` : ''}`).join('; ')}.`)
  // Not named here: "sweep line" is a term of a later lesson than some of the visualizers that draw one.
  if (cursor !== null) parts.push(`A line across the stretches stands at ${cursor}.`)
  if (result) parts.push(result.length ? `${resultName}: ${listInWords(result.map((item) => `${item.start} to ${item.end}`))}.` : `${resultName}: nothing yet.`)
  return parts.join(' ')
})
</script>

<template>
  <div class="intervals">
    <p class="intervals-name label">{{ intervals.name }}</p>
    <div class="intervals-scroll" tabindex="0" role="region" :aria-label="intervals.name">
      <svg class="intervals-picture" role="img" :aria-label="description" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`">
        <line class="axis" :x1="xOf(intervals.min)" :y1="AXIS - 12" :x2="xOf(intervals.max)" :y2="AXIS - 12" />
        <g v-for="tick in ticks" :key="`t${tick}`">
          <line class="tick" :x1="xOf(tick)" :y1="AXIS - 16" :x2="xOf(tick)" :y2="AXIS - 8" />
          <text v-if="tick % labelEvery === 0" class="tick-label" :x="xOf(tick)" :y="AXIS - 20" text-anchor="middle">{{ tick }}</text>
        </g>

        <g v-for="(item, lane) in intervals.items" :key="`i${item.index}`" class="bar" :class="`is-${item.state}`">
          <rect :x="xOf(item.start)" :y="AXIS + lane * LANE" :width="barWidth(item)" :height="LANE - 8" />
          <text class="bar-label" :x="xOf(item.start) + 5" :y="AXIS + lane * LANE + 16">{{ labelOf(item) }}</text>
        </g>

        <g v-if="intervals.result">
          <text class="result-name" :x="PAD" :y="resultTop - 8">{{ intervals.resultName }}</text>
          <g v-for="(item, k) in intervals.result" :key="`r${k}`" class="bar is-result">
            <rect :x="xOf(item.start)" :y="resultTop" :width="Math.max(4, xOf(item.end) - xOf(item.start))" :height="LANE - 8" />
            <text class="bar-label" :x="xOf(item.start) + 5" :y="resultTop + 16">{{ item.start }}–{{ item.end }}</text>
          </g>
        </g>

        <g v-if="intervals.cursor !== null" class="cursor">
          <line :x1="xOf(intervals.cursor)" :y1="AXIS - 10" :x2="xOf(intervals.cursor)" :y2="height - 2" />
        </g>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.intervals {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
}

.intervals-name {
  margin: 0;
  color: var(--text-soft);
}

.intervals-scroll {
  overflow-x: auto;
  padding-block-end: var(--space-1);
}

.intervals-scroll:focus-visible {
  outline: var(--border-thin) solid var(--focus);
  outline-offset: var(--space-1);
}

.intervals-picture {
  display: block;
  max-width: none;
  font-family: var(--font-mono);
}

.axis,
.tick {
  stroke: var(--line);
  stroke-width: 1.5;
}

.tick-label {
  fill: var(--text-soft);
  font-size: var(--font-size-xs);
}

.bar rect {
  fill: var(--viz-idle);
  stroke: var(--line);
  stroke-width: 1.5;
}

/* A halo in the colour of the stage, so that a label running past the end of a short bar stays readable. */
.bar-label {
  fill: var(--viz-on-idle);
  font-size: var(--font-size-xs);
  font-weight: var(--weight-bold);
  paint-order: stroke;
  stroke: var(--surface-page);
  stroke-width: 3;
  stroke-linejoin: round;
}

.bar.is-active rect {
  fill: var(--viz-active);
  stroke-width: 3;
}

.bar.is-chosen rect {
  fill: var(--viz-done);
  stroke-width: 3;
}

.bar.is-rejected rect {
  fill: var(--viz-discarded);
  stroke-dasharray: 5 3;
}

.bar.is-done rect {
  fill: var(--viz-compare);
}

.bar.is-result rect {
  fill: var(--viz-found);
  stroke-width: 3;
}

.result-name {
  fill: var(--text-soft);
  font-size: var(--font-size-xs);
}

.cursor line {
  stroke: var(--text-accent);
  stroke-width: 2.5;
  stroke-dasharray: 6 4;
}
</style>
