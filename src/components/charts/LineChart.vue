<script setup>
import { computed, ref, useTemplateRef } from 'vue'
import { useElementWidth } from '@/composables/useElementWidth'
import { clipLine, formatTick, linePath, linearScale, linearTicks, logScale, logTicks } from '@/utils/chart'
import { formatCount } from '@/utils/growth'

// A line chart drawn as SVG at the real size of its box, so that its
// lettering stays the same size on a phone as on a wide screen.
//
// It is a picture, described in words by `description`. The numbers behind it
// must also be on the page as a table: the chart never holds anything that
// cannot be read without it.
const props = defineProps({
  /**
   * What to draw: [{ id, label, short?, color, points: [{ x, y }], kind? }].
   * `color` is the name of a colour token, such as '--chart-1'. `kind` is
   * 'line' (the default) or 'dots'. `short` is used where there is little room.
   */
  series: { type: Array, required: true },
  /** The lowest and highest value along the bottom. */
  xDomain: { type: Array, required: true },
  /** The value the vertical scale must reach. A line that goes higher is cut off at the top and marked. */
  yMax: { type: Number, required: true },
  /** 'linear' for an even scale, 'log' for one where each step up multiplies by ten. */
  scale: { type: String, default: 'linear', validator: (scale) => ['linear', 'log'].includes(scale) },
  xLabel: { type: String, required: true },
  yLabel: { type: String, required: true },
  /** The whole picture in words, for someone who cannot see it. */
  description: { type: String, required: true },
  /** A position along the bottom to mark with an upright line, or null. */
  marker: { type: Number, default: null },
  /** The words on the marker, such as "n = 12". */
  markerLabel: { type: String, default: '' },
  /** Shade the chart from this position to the right edge, or null. */
  shadeFrom: { type: Number, default: null },
  /** Name each line at its right-hand end, where there is room. */
  endLabels: { type: Boolean, default: true },
  /** List the series under the chart. Leave it out when the page already lists them. */
  legend: { type: Boolean, default: true },
  /** How to write a value in the readout that follows the pointer. */
  formatValue: { type: Function, default: formatCount },
})

const emit = defineEmits([
  /** The learner pressed the chart at this position along the bottom. */
  'pick',
])

const box = useTemplateRef('box')
const width = useElementWidth(box)
const height = computed(() => Math.round(Math.min(400, Math.max(240, width.value * 0.58))))

const narrow = computed(() => width.value < 440)
const isLog = computed(() => props.scale === 'log')
// The scale always ends on the same round number, whatever the width, so
// that a page can say exactly which lines a chart cuts off (see axisTop).
const yTicks = computed(() => (isLog.value ? logTicks(props.yMax) : linearTicks(props.yMax)))
const yTop = computed(() => yTicks.value.at(-1))
// On a narrow chart every second line keeps its number; the top one always does.
const numbered = computed(() => {
  const ticks = yTicks.value
  if (!narrow.value || ticks.length <= 5) return new Set(ticks)
  return new Set(ticks.filter((tick, index) => (ticks.length - 1 - index) % 2 === 0))
})

// The numbers up the side are set in a monospaced face, so their width can be
// worked out from their length: room is left for the longest of them.
const TICK_CHARACTER = 7.4
const margin = computed(() => {
  const longest = Math.max(...yTicks.value.filter((tick) => numbered.value.has(tick)).map((tick) => formatTick(tick).length))
  // The same goes for the names at the ends of the lines.
  const names = props.series.filter((entry) => entry.kind !== 'dots').map((entry) => (entry.short ?? entry.label).length)
  return {
    top: 28,
    right: props.endLabels ? Math.ceil(Math.max(0, ...names) * TICK_CHARACTER) + 14 : 16,
    bottom: 42,
    left: Math.max(narrow.value ? 44 : 56, Math.ceil(longest * TICK_CHARACTER) + 16),
  }
})

const plot = computed(() => ({
  left: margin.value.left,
  right: width.value - margin.value.right,
  top: margin.value.top,
  bottom: height.value - margin.value.bottom,
}))

const toX = computed(() => linearScale(props.xDomain, [plot.value.left, plot.value.right]))
const toY = computed(() =>
  isLog.value
    ? logScale([1, yTop.value], [plot.value.bottom, plot.value.top])
    : linearScale([0, yTop.value], [plot.value.bottom, plot.value.top]),
)
const place = (point) => ({ x: toX.value(point.x), y: toY.value(point.y) })

const xTicks = computed(() => {
  const [from, to] = props.xDomain
  const ticks = linearTicks(to, narrow.value ? 4 : 8).filter((tick) => Number.isInteger(tick) && tick > from && tick <= to)
  return [from, ...ticks]
})

const colour = (entry) => `var(${entry.color})`

// Each series as shapes on the page. A line that goes above the top of the
// scale is cut there, and the place it left is remembered.
const drawn = computed(() =>
  props.series.map((entry) => {
    const { pieces, exits } = clipLine(entry.points, yTop.value)
    const last = entry.points.at(-1)
    return {
      ...entry,
      isDots: entry.kind === 'dots',
      paths: pieces.map((piece) => linePath(piece.map(place))),
      dots: entry.points.filter((point) => point.y <= yTop.value).map(place),
      exits: exits.map(place),
      // Where the line ends on the right, if it is still inside the chart there.
      end: last && last.y <= yTop.value ? place(last) : null,
    }
  }),
)

// Names at the ends of lines. Two names that would overlap are not both
// drawn: the list of series and the table still name every line.
const LABEL_GAP = 15
const labels = computed(() => {
  if (!props.endLabels) return []
  const placed = []

  const ends = drawn.value.filter((entry) => !entry.isDots && entry.end).sort((a, b) => a.end.y - b.end.y)
  for (const entry of ends) {
    if (placed.some((label) => label.side === 'end' && Math.abs(label.y - entry.end.y) < LABEL_GAP)) continue
    placed.push({ id: entry.id, side: 'end', x: entry.end.x + 6, y: entry.end.y, text: entry.short ?? entry.label })
  }

  const tops = drawn.value.filter((entry) => !entry.isDots && entry.exits.length > 0).sort((a, b) => b.exits[0].x - a.exits[0].x)
  for (const entry of tops) {
    const x = entry.exits[0].x
    if (placed.some((label) => label.side === 'top' && Math.abs(label.x - x) < 34)) continue
    placed.push({ id: entry.id, side: 'top', x, y: plot.value.top - 12, text: entry.short ?? entry.label })
  }
  return placed
})

// The readout that follows the pointer: every series at the nearest whole
// position, so nobody has to land exactly on a thin line.
const hover = ref(null)

function positionAt(event) {
  const bounds = box.value.getBoundingClientRect()
  const share = (event.clientX - bounds.left - plot.value.left) / (plot.value.right - plot.value.left)
  const [from, to] = props.xDomain
  return Math.min(to, Math.max(from, Math.round(from + share * (to - from))))
}

const onMove = (event) => (hover.value = positionAt(event))
const onLeave = () => (hover.value = null)
const onPress = (event) => emit('pick', positionAt(event))

const readout = computed(() => {
  if (hover.value === null) return null
  const x = hover.value
  const rows = props.series
    .map((entry) => ({ entry, point: entry.points.find((point) => point.x === x) }))
    .filter((row) => row.point)
    .map(({ entry, point }) => ({ id: entry.id, label: entry.label, color: colour(entry), isDots: entry.kind === 'dots', value: props.formatValue(point.y) }))

  const left = toX.value(x)
  const onLeft = left > width.value * 0.55
  return { x, left, rows, style: onLeft ? { right: `${width.value - left + 10}px` } : { left: `${left + 10}px` } }
})
</script>

<template>
  <figure class="chart">
    <div ref="box" class="chart-box" @pointermove="onMove" @pointerleave="onLeave" @pointerdown="onPress">
      <svg class="chart-svg" role="img" :aria-label="description" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`">
        <rect
          v-if="shadeFrom !== null"
          class="chart-shade"
          :x="toX(shadeFrom)"
          :y="plot.top"
          :width="Math.max(0, plot.right - toX(shadeFrom))"
          :height="plot.bottom - plot.top"
        />

        <g aria-hidden="true">
          <template v-for="tick in yTicks" :key="`y-${tick}`">
            <line class="chart-grid" :x1="plot.left" :x2="plot.right" :y1="toY(tick)" :y2="toY(tick)" />
            <text v-if="numbered.has(tick)" class="chart-tick" :x="plot.left - 8" :y="toY(tick)" text-anchor="end" dominant-baseline="middle">
              {{ formatTick(tick) }}
            </text>
          </template>

          <line class="chart-axis" :x1="plot.left" :x2="plot.right" :y1="plot.bottom" :y2="plot.bottom" />
          <text v-for="tick in xTicks" :key="`x-${tick}`" class="chart-tick" :x="toX(tick)" :y="plot.bottom + 16" text-anchor="middle">
            {{ tick }}
          </text>

          <text class="chart-title" :x="(plot.left + plot.right) / 2" :y="height - 6" text-anchor="middle">{{ xLabel }}</text>
          <text class="chart-title" x="0" :y="12" text-anchor="start">{{ yLabel }}</text>
        </g>

        <g v-for="entry in drawn" :key="entry.id" class="chart-series" :data-series="entry.id" aria-hidden="true">
          <template v-if="entry.isDots">
            <circle v-for="(dot, index) in entry.dots" :key="index" class="chart-dot" :cx="dot.x" :cy="dot.y" r="4.5" :style="{ fill: colour(entry) }" />
          </template>
          <template v-else>
            <path v-for="(path, index) in entry.paths" :key="index" class="chart-line" :d="path" :style="{ stroke: colour(entry) }" />
            <!-- Where a line leaves through the top of the chart. -->
            <path
              v-for="(exit, index) in entry.exits"
              :key="`exit-${index}`"
              class="chart-exit"
              :d="`M${exit.x - 5} ${exit.y + 1} L${exit.x} ${exit.y - 7} L${exit.x + 5} ${exit.y + 1} Z`"
              :style="{ fill: colour(entry) }"
            />
          </template>
        </g>

        <g aria-hidden="true">
          <text
            v-for="label in labels"
            :key="`${label.side}-${label.id}`"
            class="chart-label"
            :x="label.x"
            :y="label.y"
            :text-anchor="label.side === 'top' ? 'middle' : 'start'"
            dominant-baseline="middle"
          >
            {{ label.text }}
          </text>
        </g>

        <g v-if="marker !== null" class="chart-marker" aria-hidden="true">
          <line class="chart-marker-line" :x1="toX(marker)" :x2="toX(marker)" :y1="plot.top" :y2="plot.bottom" />
        </g>

        <line
          v-if="readout"
          class="chart-crosshair"
          aria-hidden="true"
          :x1="readout.left"
          :x2="readout.left"
          :y1="plot.top"
          :y2="plot.bottom"
        />
      </svg>

      <!-- Follows the pointer. Everything in it is also in the table that goes with the chart. -->
      <div v-if="readout && readout.rows.length > 0" class="chart-readout" :style="readout.style" aria-hidden="true">
        <p class="chart-readout-title label">{{ xLabel }}: {{ readout.x }}</p>
        <p v-for="row in readout.rows" :key="row.id" class="chart-readout-row">
          <span class="chart-key" :class="{ 'is-dot': row.isDots }" :style="{ background: row.color }"></span>
          <strong class="chart-readout-value">{{ row.value }}</strong>
          <span class="chart-readout-name">{{ row.label }}</span>
        </p>
      </div>
    </div>

    <figcaption v-if="legend || markerLabel || $slots.default" class="chart-caption">
      <ul v-if="legend" class="chart-legend" aria-label="What each mark shows">
        <li v-for="entry in series" :key="entry.id" class="chart-legend-item">
          <span class="chart-key" :class="{ 'is-dot': entry.kind === 'dots' }" :style="{ background: colour(entry) }"></span>
          {{ entry.label }}
        </li>
        <li v-if="marker !== null && markerLabel" class="chart-legend-item">
          <span class="chart-key is-marker"></span>
          {{ markerLabel }}
        </li>
      </ul>
      <slot />
    </figcaption>
  </figure>
</template>

<style scoped>
.chart {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
  margin: 0;
}

.chart-box {
  position: relative;
  /* A press or a drag on the chart reads values. It should not scroll the page sideways. */
  touch-action: pan-y;
}

.chart-svg {
  display: block;
  max-inline-size: 100%;
}

.chart-shade {
  fill: var(--highlight);
  opacity: 0.28;
}

.chart-grid {
  stroke: var(--chart-grid);
  stroke-width: 1;
}

.chart-axis {
  stroke: var(--chart-axis);
  stroke-width: 1.5;
}

.chart-tick,
.chart-title {
  fill: var(--text-soft);
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  font-variant-numeric: tabular-nums;
}

.chart-title {
  font-weight: var(--weight-bold);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
}

.chart-line {
  fill: none;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* A ring in the colour of the paper keeps a dot readable where it sits on a line. */
.chart-dot {
  stroke: var(--surface-raised);
  stroke-width: 2;
}

.chart-exit {
  stroke: var(--surface-raised);
  stroke-width: 1;
}

.chart-label {
  fill: var(--text);
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  font-weight: var(--weight-bold);
}

.chart-marker-line {
  stroke: var(--line);
  stroke-width: 2;
}

.chart-crosshair {
  stroke: var(--chart-axis);
  stroke-width: 1;
}

.chart-readout {
  position: absolute;
  inset-block-start: var(--space-5);
  z-index: 1;
  max-inline-size: 15rem;
  padding: var(--space-2) var(--space-3);
  border: var(--border-light);
  box-shadow: var(--shadow-sm);
  background: var(--surface-raised);
  font-size: var(--font-size-sm);
  pointer-events: none;
}

.chart-readout-title {
  margin: 0 0 var(--space-1);
  color: var(--text-soft);
}

.chart-readout-row {
  display: flex;
  align-items: baseline;
  gap: var(--space-2);
  margin: 0;
}

.chart-readout-value {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.chart-readout-name {
  color: var(--text-soft);
}

/* A short stroke of the series colour, standing in for its line. */
.chart-key {
  flex: none;
  display: inline-block;
  inline-size: var(--space-4);
  block-size: var(--border-base);
  align-self: center;
}

.chart-key.is-dot {
  inline-size: var(--space-2);
  block-size: var(--space-2);
  border-radius: 50%;
}

.chart-key.is-marker {
  inline-size: var(--border-thin);
  block-size: var(--space-4);
  background: var(--line);
}

.chart-caption {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-2);
  font-size: var(--font-size-sm);
}

.chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
}

.chart-legend-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
</style>
