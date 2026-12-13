<script setup>
import { computed } from 'vue'
import LineChart from '@/components/charts/LineChart.vue'
import RevealBox from '@/components/ui/RevealBox.vue'
import { count } from '@/utils/words'
import { extraCells } from '../memory'

// The memory meter: how many extra memory cells the run is using at this
// step, the most it has needed so far, and the same for another way of doing
// the same job, side by side and over the whole run.
const props = defineProps({
  /** Every step of the run. The cells in use are counted from each step's own variables. */
  steps: { type: Array, required: true },
  /** Which step is being shown, counted from 0. */
  index: { type: Number, required: true },
  /** { label, other: { label, cells } }: what this run is called, and the other way's cells at each of its steps. */
  memory: { type: Object, required: true },
})

const own = computed(() => props.steps.map(extraCells))
const other = computed(() => props.memory.other.cells)

const now = computed(() => own.value[props.index] ?? 0)
const peak = computed(() => Math.max(0, ...own.value.slice(0, props.index + 1)))
// The other way may take fewer steps. Once it has finished, it stays at its last value.
const otherNow = computed(() => other.value[Math.min(props.index, other.value.length - 1)] ?? 0)
const otherPeak = computed(() => Math.max(0, ...other.value))
const ownPeak = computed(() => Math.max(0, ...own.value))

const cells = (amount) => count(amount, 'cell')
const points = (list) => list.map((value, position) => ({ x: position + 1, y: value }))

const series = computed(() => [
  { id: 'this', label: props.memory.label, short: 'this way', color: '--chart-1', points: points(own.value) },
  { id: 'other', label: props.memory.other.label, short: 'other way', color: '--chart-2', points: points(other.value) },
])
const length = computed(() => Math.max(own.value.length, other.value.length, 2))
const tallest = computed(() => Math.max(ownPeak.value, otherPeak.value, 1))

const description = computed(
  () =>
    `Extra memory cells in use at each step. ${props.memory.label}: ${cells(ownPeak.value)} at most, over ${count(own.value.length, 'step')}. ` +
    `${props.memory.other.label}: ${cells(otherPeak.value)} at most, over ${count(other.value.length, 'step')}.`,
)

const rows = computed(() =>
  Array.from({ length: length.value }, (unused, position) => ({
    step: position + 1,
    own: own.value[position] ?? null,
    other: other.value[position] ?? null,
  })),
)
</script>

<template>
  <div class="memory">
    <p class="memory-title label">Extra memory in use</p>

    <dl class="memory-meters">
      <div class="memory-meter">
        <dt>{{ memory.label }} <span class="memory-which">(this run, now)</span></dt>
        <dd>
          <span class="memory-cells" aria-hidden="true">
            <span v-for="cell in now" :key="cell" class="memory-cell is-own"></span>
            <span v-if="now === 0" class="memory-none">none</span>
          </span>
          <span class="memory-count">{{ cells(now) }}.</span>
          {{ ' ' }}
          <span class="memory-peak">Most so far: {{ peak }}.</span>
        </dd>
      </div>
      <div class="memory-meter">
        <dt>{{ memory.other.label }} <span class="memory-which">(the other way, at the same step)</span></dt>
        <dd>
          <span class="memory-cells" aria-hidden="true">
            <span v-for="cell in otherNow" :key="cell" class="memory-cell is-other"></span>
            <span v-if="otherNow === 0" class="memory-none">none</span>
          </span>
          <span class="memory-count">{{ cells(otherNow) }}.</span>
          {{ ' ' }}
          <span class="memory-peak">Most in its whole run: {{ otherPeak }}.</span>
        </dd>
      </div>
    </dl>

    <LineChart
      :series="series"
      :x-domain="[1, length]"
      :y-max="tallest"
      x-label="Step"
      y-label="Extra cells"
      :description="description"
      :marker="index + 1"
      marker-label="The step being shown"
      :end-labels="false"
      :format-value="cells"
    />

    <RevealBox summary="The numbers behind this chart">
      <div class="scroll-x" tabindex="0" role="region" aria-label="Extra memory cells at each step">
        <table class="memory-table">
          <caption class="sr-only">
            Extra memory cells in use at each step, for both ways
          </caption>
          <thead>
            <tr>
              <th scope="col">Step</th>
              <th scope="col">{{ memory.label }}</th>
              <th scope="col">{{ memory.other.label }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.step" :class="{ 'is-now': row.step === index + 1 }">
              <th scope="row">{{ row.step }}</th>
              <td>{{ row.own ?? 'finished' }}</td>
              <td>{{ row.other ?? 'finished' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </RevealBox>
  </div>
</template>

<style scoped>
.memory {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
}

.memory-title {
  margin: 0;
  color: var(--text-soft);
}

.memory-meters {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
  margin: 0;
}

.memory-meter dt {
  font-weight: var(--weight-bold);
}

.memory-which {
  color: var(--text-soft);
  font-size: var(--font-size-sm);
  font-weight: var(--weight-regular);
}

.memory-meter dd {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  margin: var(--space-1) 0 0;
}

.memory-cells {
  display: inline-flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  min-block-size: var(--space-5);
  align-items: center;
}

.memory-cell {
  inline-size: var(--space-4);
  block-size: var(--space-5);
  border: var(--border-light);
}

.memory-cell.is-own {
  background: var(--chart-1);
}

.memory-cell.is-other {
  background: var(--chart-2);
}

.memory-none {
  color: var(--text-soft);
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
}

.memory-count {
  font-family: var(--font-mono);
  font-weight: var(--weight-bold);
}

.memory-peak {
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.memory-table {
  inline-size: 100%;
  font-size: var(--font-size-sm);
}

/* The row of the step being shown. Its heading cell takes ink lettering, to be readable on the highlight. */
.memory-table .is-now th,
.memory-table .is-now td {
  background: var(--highlight);
  color: var(--text);
}
</style>
