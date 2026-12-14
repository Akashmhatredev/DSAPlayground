<script setup>
import { computed, ref, useId, watch } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import { ARRANGEMENTS } from '../arrangements'
import { useStepPlayer } from '../player'
import { formatValue } from '../trace'
import BarsView from '../views/BarsView.vue'
import {
  MAX_SIZE,
  MIN_SIZE,
  NUMBERS_FIELD,
  arrangementLabel,
  bigTable,
  compareRun,
  describeRace,
  makeNumbers,
  offeredSorts,
  parseNumbers,
  sideAt,
} from './compareModel'

// Two sorts on the same array, side by side, driven by one set of controls.
// One tick is one operation by each sort, so at every moment both have done
// the same amount of work, and the one that needs less finishes first.
const props = defineProps({
  /** What this explorer shows, in a few words. */
  title: { type: String, required: true },
  /** { left, right, sorts, arrangement, start }: see compareModel.js. */
  settings: { type: Object, required: true },
  /** Whether the learner may choose the sorts and the array. */
  editable: { type: Boolean, default: false },
})

const emit = defineEmits([
  /** The learner has watched a comparison to its end. */
  'finished',
])

/** Ticks are short, so the speeds are faster than a single visualizer's. */
const SPEEDS = [
  { id: 'slow', label: 'Slow', interval: 900 },
  { id: 'normal', label: 'Normal', interval: 300 },
  { id: 'fast', label: 'Fast', interval: 90 },
]

const leftId = ref(props.settings.left)
const rightId = ref(props.settings.right)
const arrangement = ref(props.settings.arrangement)
const size = ref(String(props.settings.start.length))
const numbers = ref([...props.settings.start])
const numbersText = ref(props.settings.start.join(', '))
const numbersError = ref('')
const showTable = ref(false)
const tableId = useId()

watch(
  () => props.settings,
  (settings) => {
    leftId.value = settings.left
    rightId.value = settings.right
    arrangement.value = settings.arrangement
    useNumbers(settings.start)
  },
)

const choices = computed(() => offeredSorts(props.settings.sorts).map((sort) => ({ value: sort.id, label: sort.label })))
// The other side's sort is not offered, so that the two are always different.
const leftChoices = computed(() => choices.value.filter((choice) => choice.value !== rightId.value))
const rightChoices = computed(() => choices.value.filter((choice) => choice.value !== leftId.value))
const sizes = Array.from({ length: MAX_SIZE - MIN_SIZE + 1 }, (unused, offset) => ({ value: String(MIN_SIZE + offset), label: String(MIN_SIZE + offset) }))
const speeds = SPEEDS.map(({ id, label }) => ({ value: id, label }))

const run = computed(() => compareRun(leftId.value, rightId.value, numbers.value))
const ticks = computed(() => Array.from({ length: run.value.ticks }, (unused, tick) => tick))
const player = useStepPlayer(ticks, { speeds: SPEEDS })
const { index, playing, speed, total, atStart, atEnd } = player

const sides = computed(() => [run.value.left, run.value.right].map((side) => ({ ...side, now: sideAt(side, index.value) })))
const race = computed(() => describeRace(run.value))
const table = computed(() => (showTable.value ? bigTable(leftId.value, rightId.value, arrangement.value) : null))

let finishedOnce = false
watch(atEnd, (ended) => {
  if (ended && total.value > 1 && !finishedOnce) {
    finishedOnce = true
    emit('finished')
  }
})

function useNumbers(values) {
  numbers.value = [...values]
  numbersText.value = values.join(', ')
  numbersError.value = ''
  size.value = String(values.length)
}

function make() {
  useNumbers(makeNumbers(arrangement.value, Number(size.value)))
}

function useTyped() {
  const parsed = parseNumbers(numbersText.value)
  if (parsed.error) {
    numbersError.value = parsed.error
    return
  }
  useNumbers(parsed.value)
}

const fmt = (number) => number.toLocaleString('en-GB')

// The same keyboard shortcuts as a single visualizer, while the keyboard is in this box.
function scrollsItsContent(element) {
  return element.getAttribute('role') === 'region' && (element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight)
}

function onKeydown(event) {
  const tag = event.target.tagName
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(tag) || event.altKey || event.ctrlKey || event.metaKey) return
  if (scrollsItsContent(event.target)) return
  const actions = { ArrowRight: player.next, ArrowLeft: player.previous, Home: player.reset, End: () => player.seek(total.value - 1) }
  if (event.key === ' ' && tag !== 'BUTTON') actions[' '] = player.toggle
  const action = actions[event.key]
  if (!action) return
  event.preventDefault()
  action()
}
</script>

<template>
  <section class="explorer compare" tabindex="0" role="group" :aria-label="title" @keydown="onKeydown">
    <h3 class="explorer-title">{{ title }}</h3>

    <div v-if="editable" class="explorer-controls compare-controls">
      <div class="compare-row">
        <BaseField v-model="leftId" type="select" label="On the left" :options="leftChoices" />
        <BaseField v-model="rightId" type="select" label="On the right" :options="rightChoices" />
      </div>
      <div class="compare-row">
        <BaseField v-model="arrangement" type="select" label="Arrangement" :options="ARRANGEMENTS" />
        <BaseField v-model="size" type="select" label="Size" :options="sizes" />
        <BaseButton size="sm" @click="make">
          <BaseIcon name="shuffle" size="sm" />
          Make a new array
        </BaseButton>
      </div>
      <form class="compare-row" novalidate @submit.prevent="useTyped">
        <BaseField v-model="numbersText" class="compare-numbers" :label="NUMBERS_FIELD.label" :hint="NUMBERS_FIELD.hint" :error="numbersError" />
        <BaseButton type="submit" size="sm">Use this array</BaseButton>
      </form>
    </div>

    <p class="compare-array">
      <span class="label">Both sort</span>
      {{ ' ' }}
      <code>{{ formatValue(numbers) }}</code>
      {{ ' ' }}
      <span class="compare-size">{{ numbers.length }} items</span>
    </p>
    <p class="explorer-note">
      One tick is one operation by each sort: a comparison, a swap or a write. So at every tick both have done the same
      amount of work, and the one that needs less finishes first. These are counts of operations, not times.
    </p>

    <div class="compare-sides">
      <section v-for="side in sides" :key="side.id" class="compare-side" :aria-label="side.label">
        <div class="compare-side-head">
          <h4 class="compare-side-title">{{ side.label }}</h4>
          {{ ' ' }}
          <BaseTag v-if="side.now.finished" tone="success">Finished</BaseTag>
        </div>
        <BarsView :bars="side.now.step.bars" :counts="side.now.step.counts" />
        <p class="compare-work mono">
          {{ side.now.finished ? `Finished after ${side.work} operations.` : `${side.now.work} operations so far.` }}
        </p>
        <p class="compare-note">{{ side.now.step.note }}</p>
      </section>
    </div>

    <div class="compare-controls-bar">
      <div class="cluster" role="group" aria-label="Playback">
        <BaseButton size="sm" :aria-disabled="atStart ? 'true' : undefined" @click="player.reset">
          <BaseIcon name="reset" size="sm" />
          Start again
        </BaseButton>
        <BaseButton size="sm" :aria-disabled="atStart ? 'true' : undefined" @click="player.previous">
          <BaseIcon name="step-back" size="sm" />
          Back
        </BaseButton>
        <BaseButton size="sm" variant="primary" :aria-disabled="total < 2 ? 'true' : undefined" @click="player.toggle">
          <BaseIcon :name="playing ? 'pause' : 'play'" size="sm" />
          {{ playing ? 'Pause' : atEnd ? 'Play again' : 'Play' }}
        </BaseButton>
        <BaseButton size="sm" :aria-disabled="atEnd ? 'true' : undefined" @click="player.next">
          <BaseIcon name="step-forward" size="sm" />
          Forward
        </BaseButton>
      </div>
      <BaseField class="compare-speed" type="select" label="Speed" :options="speeds" :model-value="speed" @update:model-value="player.setSpeed" />
      <BaseField
        class="compare-seek"
        type="range"
        label="Go to tick"
        :min="0"
        :max="Math.max(total - 1, 0)"
        :step="1"
        :model-value="index"
        @update:model-value="(value) => player.seek(value)"
      />
      <p class="compare-tick label">Tick {{ index }} of {{ Math.max(total - 1, 0) }}</p>
    </div>

    <!-- Always present, so that what appears inside it is read out. -->
    <div class="compare-result" role="status">
      <div v-if="atEnd" class="explorer-verdict">
        <p class="explorer-verdict-title">Both have finished</p>
        <p>{{ race }}</p>
      </div>
    </div>

    <div class="compare-big">
      <BaseButton v-if="!showTable" size="sm" @click="showTable = true">Count them on bigger arrays</BaseButton>
      <template v-else>
        <div class="scroll-x" tabindex="0" role="region" :aria-labelledby="tableId">
          <table class="explorer-table compare-table">
            <caption :id="tableId">
              The same two sorts on bigger arrays,
              {{ arrangementLabel(arrangement).toLowerCase() }}: operations counted by running them
            </caption>
            <thead>
              <tr>
                <th scope="col">Items</th>
                <th scope="col">{{ run.left.label }}</th>
                <th scope="col">{{ run.right.label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in table" :key="row.size">
                <th scope="row" class="mono">{{ fmt(row.size) }}</th>
                <td v-for="cell in [row.left, row.right]" :key="cell === row.left ? 'left' : 'right'">
                  <span class="mono compare-total">{{ fmt(cell.work) }}</span>
                  <span class="compare-parts">
                    {{ fmt(cell.comparisons) }} comparisons, {{ fmt(cell.swaps) }} swaps, {{ fmt(cell.writes) }} writes
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="explorer-caveat">
          Counted on one array of each size, made the same way every time. Values run from 0 to one less than the number of
          items, except for many duplicates, which uses only 0, 1 and 2.
        </p>
      </template>
    </div>
  </section>
</template>

<style scoped src="./explorer.css"></style>

<style scoped>
.compare-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-3);
}

.compare-numbers {
  flex: 1 1 16rem;
}

.compare-array {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-1) var(--space-2);
  margin: 0;
}

.compare-size {
  color: var(--text-soft);
}

.compare-sides {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

@container explorer (min-width: 52rem) {
  .compare-sides {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.compare-side {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: var(--space-3);
  padding: var(--space-4);
  border: var(--border);
  background: var(--surface-page);
}

.compare-side-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-2);
}

.compare-side-title {
  margin: 0;
  font-size: var(--font-size-base);
}

.compare-work {
  margin: 0;
  font-weight: var(--weight-bold);
}

.compare-note {
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.compare-controls-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-3) var(--space-4);
}

.compare-seek {
  flex: 1 1 12rem;
}

.compare-tick {
  margin: 0;
  color: var(--text-soft);
}

.compare-total {
  display: block;
  font-weight: var(--weight-bold);
}

.compare-parts {
  display: block;
  color: var(--text-soft);
  font-size: var(--font-size-xs);
}

.compare-table td {
  min-inline-size: 12rem;
}
</style>
