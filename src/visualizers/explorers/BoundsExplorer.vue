<script setup>
import { computed, reactive, watch } from 'vue'
import LineChart from '@/components/charts/LineChart.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import RevealBox from '@/components/ui/RevealBox.vue'
import { BOUNDS, CLAIMS, FUNCTIONS, byId } from '@/utils/bounds'
import { CONSTANT_MAX, START_MAX, boundsView, describeBounds } from './boundsModel'

// The bounds explorer: does a method's step count stay under, over or between
// multiples of a simpler function, from some starting point on? The verdict
// is worked out exactly, for every n, not just for the part that is drawn.
const props = defineProps({
  /** What this explorer shows, in a few words. */
  title: { type: String, required: true },
  /** { f, g, claim, constant, lowerConstant, start, claims }: see boundsModel.js. */
  settings: { type: Object, required: true },
  /** Whether everything can be changed. The starting point always can. */
  editable: { type: Boolean, default: false },
})

const emit = defineEmits([
  /** The learner has changed something and seen the result. */
  'finished',
])

const NAMES = ['f', 'g', 'claim', 'constant', 'lowerConstant', 'start']
const pick = (settings) => Object.fromEntries(NAMES.map((name) => [name, settings[name]]))
const state = reactive(pick(props.settings))
watch(
  () => props.settings,
  (settings) => Object.assign(state, pick(settings)),
)

let tried = false
function changed() {
  if (tried) return
  tried = true
  emit('finished')
}

function set(name, value) {
  state[name] = value
  changed()
}

function setNumber(name, value, max) {
  const whole = Math.round(Number(value))
  if (!Number.isFinite(whole)) return
  set(name, Math.min(max, Math.max(1, whole)))
}

const functions = FUNCTIONS.map((entry) => ({ value: entry.id, label: entry.label }))
const bounds = BOUNDS.map((entry) => ({ value: entry.id, label: entry.label }))
const claims = computed(() => CLAIMS.filter((claim) => props.settings.claims.includes(claim.id)))
const claimChoices = computed(() => claims.value.map((claim) => ({ value: claim.id, label: `${claim.name}: ${claim.words}` })))

const claim = computed(() => byId(CLAIMS, state.claim))
const view = computed(() => boundsView(state))
const description = computed(() => describeBounds(state, view.value))
const isTight = computed(() => state.claim === 'tight')
</script>

<template>
  <section class="explorer" role="group" :aria-label="title">
    <h3 class="explorer-title">{{ title }}</h3>

    <div class="explorer-controls is-split">
      <template v-if="editable">
        <BaseField
          type="select"
          label="Steps the method takes"
          :options="functions"
          :model-value="state.f"
          hint="For an input of n items."
          @update:model-value="set('f', $event)"
        />
        <BaseField
          type="select"
          label="Compare it with"
          :options="bounds"
          :model-value="state.g"
          hint="A simple function to measure it against."
          @update:model-value="set('g', $event)"
        />
        <BaseField
          v-if="claims.length > 1"
          type="select"
          label="The claim"
          :options="claimChoices"
          :model-value="state.claim"
          @update:model-value="set('claim', $event)"
        />
        <BaseField
          v-if="isTight"
          type="range"
          label="Constant for the floor"
          :min="1"
          :max="CONSTANT_MAX"
          :step="1"
          :model-value="state.lowerConstant"
          @update:model-value="setNumber('lowerConstant', $event, CONSTANT_MAX)"
        />
        <BaseField
          type="range"
          :label="isTight ? 'Constant for the ceiling' : 'The constant'"
          :min="1"
          :max="CONSTANT_MAX"
          :step="1"
          :model-value="state.constant"
          hint="What the simple function is multiplied by."
          @update:model-value="setNumber('constant', $event, CONSTANT_MAX)"
        />
      </template>
      <BaseField
        type="range"
        label="Starting point (n)"
        :min="1"
        :max="START_MAX"
        :step="1"
        :model-value="state.start"
        hint="The claim only has to hold from here on."
        @update:model-value="setNumber('start', $event, START_MAX)"
      />
    </div>

    <p class="explorer-claim">
      <strong>The claim: {{ view.statement.short }}.</strong> In words: {{ view.statement.meaning }}.
    </p>
    <p class="explorer-promise">{{ claim.promise }}</p>

    <div class="explorer-verdict" role="status">
      <p class="explorer-verdict-title">
        <BaseTag :tone="view.holds ? 'success' : 'danger'">{{ view.holds ? 'It holds' : 'It does not hold' }}</BaseTag>
      </p>
      <p>{{ view.summary }}</p>
      <template v-for="(problem, index) in view.problems" :key="index">
        <p>{{ problem.broken }}</p>
        <p>{{ problem.fix }}</p>
      </template>
      <p v-if="view.holds" class="explorer-note">
        This was checked for every n, not only for the part of the chart you can see.
      </p>
    </div>

    <LineChart
      :series="view.series"
      :x-domain="[1, view.upTo]"
      :y-max="view.yMax"
      x-label="Input size"
      y-label="Steps"
      :description="description"
      :marker="state.start"
      marker-label="The starting point. The shaded part is where the claim has to hold."
      :shade-from="state.start"
      :end-labels="false"
      @pick="setNumber('start', $event, START_MAX)"
    />

    <RevealBox summary="Every number in this chart, as a table">
      <div class="scroll-x" tabindex="0" role="region" aria-label="The values at each input size">
        <table class="explorer-table is-full">
          <caption class="sr-only">
            The method and its bounds for each input size, and whether the claim holds there
          </caption>
          <thead>
            <tr>
              <th scope="col">Input size</th>
              <th v-for="column in view.columns" :key="column.id" scope="col">{{ column.label }}</th>
              <th scope="col">At this size</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in view.rows" :key="row.n">
              <th scope="row">{{ row.n }}</th>
              <td v-for="column in view.columns" :key="column.id" class="mono">{{ row[column.id] }}</td>
              <td>{{ !row.counts ? 'before the starting point' : row.inside ? 'holds' : 'broken' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </RevealBox>
  </section>
</template>

<style scoped src="./explorer.css"></style>
