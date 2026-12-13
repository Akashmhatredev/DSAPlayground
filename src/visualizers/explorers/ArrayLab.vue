<script setup>
import { computed, nextTick, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'
import ComplexityBadge from '@/components/lesson/ComplexityBadge.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import { operationById } from '../arrayOps'
import { formatValue } from '../trace'
import VisualizerShell from '../VisualizerShell.vue'
import ArrayView from '../views/ArrayView.vue'
import { ARRAY_FIELD, costInWords, offeredOperations, parseArgument, parseArray, runLab, stepsInWords } from './labModel'

// The array lab: the learner's own array, and the operations that can be done
// to it. Each operation runs for real, as a trace that can be followed step by
// step, and reports how many elements it moved or visited, so that inserting
// at the front can be set beside adding to the end.
const props = defineProps({
  /** What this explorer shows, in a few words. */
  title: { type: String, required: true },
  /** { start, operations, operation }: see labModel.js. */
  settings: { type: Object, required: true },
  /** Whether the learner may type a starting array of their own. */
  editable: { type: Boolean, default: false },
})

const emit = defineEmits([
  /** The learner has run an operation. */
  'finished',
])

const items = ref([...props.settings.start])
const arrayText = ref(props.settings.start.join(', '))
const arrayError = ref('')
const operationId = ref(props.settings.operation)
const indexText = ref(1)
const valueText = ref(5)
const fieldErrors = ref({})

const trace = shallowRef(null)
const report = ref(null)
const history = ref([])
const resultHeading = useTemplateRef('resultHeading')
const historyId = useId()

watch(
  () => props.settings,
  (settings) => {
    operationId.value = settings.operation
    startAgain(settings.start)
  },
)

const operations = computed(() => offeredOperations(props.settings.operations))
const choices = computed(() => operations.value.map((operation) => ({ value: operation.id, label: operation.label })))
const operation = computed(() => operationById(operationId.value))
const needs = (what) => operation.value.needs.includes(what)

/** Puts a new starting array in place, and forgets what was done to the old one. */
function startAgain(start) {
  items.value = [...start]
  arrayText.value = start.join(', ')
  arrayError.value = ''
  trace.value = null
  report.value = null
  history.value = []
}

function useArray() {
  const parsed = parseArray(arrayText.value)
  if (parsed.error) {
    arrayError.value = parsed.error
    return
  }
  startAgain(parsed.value)
}

let tried = false

async function run() {
  const args = {}
  const errors = {}
  for (const need of operation.value.needs) {
    const parsed = parseArgument(need, String(need === 'index' ? indexText.value : valueText.value))
    if (parsed.error) errors[need] = parsed.error
    else args[need] = parsed.value
  }
  fieldErrors.value = errors
  if (Object.keys(errors).length > 0) return

  const before = items.value
  const outcome = runLab(before, operationId.value, args)
  items.value = outcome.items
  trace.value = outcome.trace
  history.value = [...history.value, { ...outcome.entry, number: history.value.length + 1 }]
  report.value = {
    refused: outcome.entry.refused,
    steps: stepsInWords(outcome.entry),
    cost: costInWords(operationId.value, before.length, args),
    growth: operation.value.growth,
    label: outcome.entry.label,
  }

  if (!tried) {
    tried = true
    emit('finished')
  }
  await nextTick()
  resultHeading.value?.focus()
}

</script>

<template>
  <section class="explorer lab" role="group" :aria-label="title">
    <h3 class="explorer-title">{{ title }}</h3>

    <div v-if="editable" class="explorer-controls lab-start">
      <form class="lab-row" novalidate @submit.prevent="useArray">
        <BaseField v-model="arrayText" class="lab-array" :label="ARRAY_FIELD.label" :hint="ARRAY_FIELD.hint" :error="arrayError" />
        <BaseButton type="submit" size="sm">Use this array</BaseButton>
      </form>
    </div>

    <form class="explorer-controls lab-run" novalidate @submit.prevent="run">
      <BaseField v-model="operationId" type="select" label="Operation" :options="choices" :hint="operation.cost" />
      <div class="lab-row">
        <BaseField
          v-if="needs('index')"
          v-model="indexText"
          class="lab-number"
          type="number"
          label="Position"
          hint="A whole number from -5 to 15."
          :error="fieldErrors.index ?? ''"
        />
        <BaseField
          v-if="needs('value')"
          v-model="valueText"
          class="lab-number"
          type="number"
          label="Value"
          hint="A whole number from 0 to 99."
          :error="fieldErrors.value ?? ''"
        />
        <BaseButton type="submit" variant="primary">
          <BaseIcon name="play" size="sm" />
          Run it
        </BaseButton>
      </div>
    </form>

    <!-- Always present, so that what appears inside it is read out. -->
    <div class="lab-report" role="status">
      <div v-if="report" class="explorer-verdict">
        <p ref="resultHeading" class="explorer-verdict-title" tabindex="-1">
          <span>{{ report.label }}</span>
          {{ ' ' }}
          <BaseTag :tone="report.refused ? 'danger' : 'success'">{{ report.refused ? 'Refused' : 'Done' }}</BaseTag>
        </p>
        <p v-if="report.refused">{{ report.refused }} Your array has not changed.</p>
        <template v-else>
          <p>
            <strong>{{ report.steps }}</strong>
            {{ ' ' }}
            Counted while the code ran.
          </p>
          <p>{{ report.cost }}</p>
          <p class="lab-growth">
            At worst, as the array grows: <ComplexityBadge :growth="report.growth" />
          </p>
        </template>
      </div>
    </div>

    <p class="lab-now">
      <span class="label">Your array now</span>
      {{ ' ' }}
      <code class="lab-items">{{ formatValue(items) }}</code>
      {{ ' ' }}
      <span class="lab-size">{{ items.length === 1 ? '1 item' : `${items.length} items` }}</span>
    </p>

    <VisualizerShell
      v-if="trace"
      :key="history.length"
      :title="`${report.label}`"
      :trace="trace"
      :views="['array', 'variables']"
      :complexity="{ time: operation.cost, space: 'A counter or two. The array is changed where it is.' }"
      :counted="`${report.steps} Shown here in ${trace.steps.length} moves.`"
    />
    <ArrayView v-else :array="{ name: 'items', cells: items.map((value, index) => ({ index, value, state: 'idle' })), pointers: [], capacity: items.length, moves: [], outside: null }" />

    <div v-if="history.length > 0" class="lab-history">
      <div class="lab-history-head">
        <h4 :id="historyId" class="lab-history-title">What you have done</h4>
        <BaseButton size="sm" variant="ghost" @click="startAgain(settings.start)">
          <BaseIcon name="reset" size="sm" />
          Start again
        </BaseButton>
      </div>
      <div class="scroll-x" tabindex="0" role="region" :aria-labelledby="historyId">
        <table class="explorer-table lab-table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Operation</th>
              <th scope="col">Items</th>
              <th scope="col">Moved</th>
              <th scope="col">Other</th>
              <th scope="col">Total</th>
              <th scope="col">At worst</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="entry in history" :key="entry.number">
              <th scope="row">{{ entry.number }}</th>
              <td>{{ entry.label }}</td>
              <td class="mono">{{ entry.size }}</td>
              <td class="mono">{{ entry.refused ? '' : entry.moved }}</td>
              <td class="mono">{{ entry.refused ? '' : entry.visited }}</td>
              <td class="mono">{{ entry.refused ? 'refused' : entry.steps }}</td>
              <td><ComplexityBadge :growth="entry.growth" /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<style scoped src="./explorer.css"></style>

<style scoped>
.lab-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-3) var(--space-4);
}

.lab-array {
  flex: 1 1 16rem;
}

.lab-number {
  flex: 0 1 9rem;
}

.lab-report:empty {
  display: none;
}

.lab-growth {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.lab-now {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-2) var(--space-3);
  margin: 0;
}

.lab-items {
  font-family: var(--font-mono);
  font-weight: var(--weight-bold);
}

.lab-size {
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.lab-history {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
}

.lab-history-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.lab-history-title {
  margin: 0;
  font-size: var(--font-size-base);
}

/* The operation may wrap; the numbers and the badge never do. */
.lab-table th,
.lab-table td {
  white-space: normal;
}

.lab-table .mono {
  white-space: nowrap;
}

.lab-table td:last-child {
  inline-size: 1%;
  white-space: nowrap;
}

.lab-history .growth {
  font-size: var(--font-size-xs);
}
</style>
