<script setup>
import { computed, ref, watch } from 'vue'
import LineChart from '@/components/charts/LineChart.vue'
import ComplexityBadge from '@/components/lesson/ComplexityBadge.vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import RevealBox from '@/components/ui/RevealBox.vue'
import { formatCount } from '@/utils/growth'
import { count } from '@/utils/words'
import { countingProgram } from '../counting'
import VisualizerShell from '../VisualizerShell.vue'
import { countRun, describeCount, fitSize, offered } from './counterModel'

// The step counter: real code that counts its own steps, run for a size the
// learner chooses. For small sizes the run can be followed one step at a
// time. For any size the count comes from running the code, and a chart sets
// the counts for every size beside the formula that predicts them.
//
// In a lesson's demonstration it is only the walk-through: one piece of code
// and one size, to be followed step by step.
const props = defineProps({
  /** What this explorer shows, in a few words. */
  title: { type: String, required: true },
  /** { program, size, programs, names }: see counterModel.js. */
  settings: { type: Object, required: true },
  /** Whether the code and the size can be changed. */
  editable: { type: Boolean, default: false },
})

const emit = defineEmits([
  /** The learner has followed a run to its end, or changed something and seen the result. */
  'finished',
])

const programId = ref(props.settings.program)
const size = ref(props.settings.size)

watch(
  () => props.settings,
  (settings) => {
    programId.value = settings.program
    size.value = settings.size
  },
)

const program = computed(() => countingProgram(programId.value))
const choices = computed(() => offered(props.settings.programs).map((entry) => ({ value: entry.id, label: entry.label })))

let tried = false
function changed() {
  if (tried) return
  tried = true
  emit('finished')
}

function setProgram(id) {
  const next = countingProgram(id)
  if (!next) return
  programId.value = id
  // Each piece of code has its own limits. Start it on a size that suits it.
  size.value = next.sizes.start
  changed()
}

function setSize(value) {
  if (!Number.isFinite(Number(value))) return
  size.value = fitSize(program.value, Number(value))
  changed()
}

const run = computed(() => countRun(program.value, size.value))
const trace = computed(() => (run.value.canStep ? program.value.trace(size.value) : null))
// The walk-through and the count are different things: the code counted its
// own steps, and the walk-through shows that run in more, smaller moves.
const counted = computed(() =>
  trace.value ? `The code counted ${count(trace.value.result.answer, 'step')} for n = ${size.value}. It is shown here in ${trace.value.steps.length} moves.` : '',
)
const description = computed(() => describeCount(program.value, size.value, run.value))
</script>

<template>
  <VisualizerShell
    v-if="!editable"
    :title="`${title}: ${program.label.toLowerCase()}`"
    :trace="trace ?? program.trace(program.sizes.traceMax)"
    :views="['variables']"
    :complexity="program.complexity"
    :counted="counted"
    @finished="emit('finished')"
  />

  <section v-else class="explorer" role="group" :aria-label="title">
    <h3 class="explorer-title">{{ title }}</h3>

    <div class="explorer-controls is-split">
      <BaseField
        type="select"
        label="Code to run"
        :options="choices"
        :model-value="programId"
        hint="Each one counts its own steps as it runs."
        @update:model-value="setProgram"
      />
      <BaseField
        type="range"
        label="Input size (n)"
        :min="program.sizes.min"
        :max="program.sizes.max"
        :step="1"
        :model-value="size"
        :hint="`From ${program.sizes.min} to ${program.sizes.max} for this code.`"
        @update:model-value="setSize"
      />
    </div>

    <div class="explorer-verdict" role="status">
      <p class="explorer-verdict-title">
        <span>{{ count(run.counted, 'step') }}</span>
        {{ ' ' }}
        <BaseTag tone="success">Counted by running the code</BaseTag>
      </p>
      <p>
        For n = {{ size }} the code ran its counted line {{ formatCount(run.counted) }} {{ run.counted === 1 ? 'time' : 'times' }}.
        The formula <strong class="mono">{{ program.formula.text }}</strong> gives {{ formatCount(run.formula) }}:
        {{ run.agrees ? 'the same number.' : 'a different number.' }}
      </p>
      <p v-if="settings.names" class="counter-growth">
        This kind of growth is called <ComplexityBadge :growth="program.growth" />
      </p>
    </div>

    <VisualizerShell
      v-if="trace"
      :title="program.label"
      :trace="trace"
      :views="['variables']"
      :complexity="program.complexity"
      :counted="counted"
      @finished="emit('finished')"
    />
    <template v-else>
      <CodeBlock :code="program.code(size)" label="The code that was run" />
      <BaseCallout kind="note" title="Too many steps to walk through one at a time">
        <p>
          The count above is still real: the code was run. To follow it step by step, choose a size of
          {{ program.sizes.traceMax }} or less.
        </p>
      </BaseCallout>
    </template>

    <LineChart
      :series="run.series"
      :x-domain="run.xDomain"
      :y-max="run.yMax"
      x-label="Input size"
      y-label="Steps"
      :description="description"
      :end-labels="false"
      @pick="setSize"
    />

    <RevealBox summary="Every number in this chart, as a table">
      <div class="scroll-x" tabindex="0" role="region" aria-label="Steps counted for each input size">
        <table class="explorer-table is-full">
          <caption class="sr-only">
            Steps counted by running the code, and steps the formula gives, for each input size
          </caption>
          <thead>
            <tr>
              <th scope="col">Input size</th>
              <th scope="col">Counted by running</th>
              <th scope="col">From the formula</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in run.rows" :key="row.n">
              <th scope="row">{{ row.n }}</th>
              <td class="mono">{{ row.counted }}</td>
              <td class="mono">{{ row.formula }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </RevealBox>
  </section>
</template>

<style scoped src="./explorer.css"></style>

<style scoped>
.counter-growth {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
</style>
