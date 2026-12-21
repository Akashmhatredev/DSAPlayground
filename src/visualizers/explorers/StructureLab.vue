<script setup>
import { computed, defineAsyncComponent, nextTick, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'
import ComplexityBadge from '@/components/lesson/ComplexityBadge.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import { count } from '@/utils/words'
import { parseField } from '../inputs'
import VisualizerShell from '../VisualizerShell.vue'

// A lab for a linked list, a stack, a queue or a hash table: the learner's
// own structure, and the operations that can be done to it. Each operation
// runs for real, as a trace that can be followed step by step, and its
// counted steps are set beside the steps the same job takes with an array.
// The structure and the counting are in the model (structureLabs.js).
const props = defineProps({
  /** What this lab shows, in a few words. */
  title: { type: String, required: true },
  /** The lab's settings: see its model's defaults. */
  settings: { type: Object, required: true },
  /** Whether the learner may type a starting structure of their own. */
  editable: { type: Boolean, default: false },
  /** The lab: one of the models in structureLabs.js. */
  model: { type: Object, required: true },
})

const emit = defineEmits([
  /** The learner has run an operation. */
  'finished',
])

const VIEWS = {
  list: defineAsyncComponent(() => import('../views/LinkedListView.vue')),
  stack: defineAsyncComponent(() => import('../views/StackView.vue')),
  queue: defineAsyncComponent(() => import('../views/QueueView.vue')),
  table: defineAsyncComponent(() => import('../views/HashTableView.vue')),
  bintree: defineAsyncComponent(() => import('../views/TreeView.vue')),
  heap: defineAsyncComponent(() => import('../views/HeapView.vue')),
  graph: defineAsyncComponent(() => import('../views/GraphView.vue')),
}

const current = ref({ ...props.settings })
const state = shallowRef(props.model.initial(current.value))
const startText = ref(props.model.startField.format(props.settings.start))
const startError = ref('')
const operationId = ref(props.settings.operation)
const texts = ref({ index: '1', value: '5', key: 'cat', node: 'A', other: 'B' })
const fieldErrors = ref({})
const trace = shallowRef(null)
const report = ref(null)
const history = ref([])
const resultHeading = useTemplateRef('resultHeading')
const historyId = useId()

watch(
  () => props.settings,
  (settings) => {
    current.value = { ...settings }
    operationId.value = settings.operation
    startText.value = props.model.startField.format(settings.start)
    startAgain()
  },
)

const operations = computed(() => props.model.offered(current.value.operations))
const choices = computed(() => operations.value.map((operation) => ({ value: operation.id, label: operation.label })))
const operation = computed(() => operations.value.find((candidate) => candidate.id === operationId.value) ?? operations.value[0])
const picture = computed(() => props.model.picture(state.value))

/** Puts the starting structure back, and forgets what was done to it. */
function startAgain() {
  state.value = props.model.initial(current.value)
  startError.value = ''
  trace.value = null
  report.value = null
  history.value = []
}

/** A ready-made start (the model's presets), used as if it had been typed. */
function usePreset(start) {
  startText.value = props.model.startField.format(start)
  useStart()
}
const isCurrentStart = (start) => JSON.stringify(start) === JSON.stringify(current.value.start)

/** Uses the starting contents typed, and any settings changed: the lab starts again from them. */
function useStart() {
  const parsed = props.model.startField.parse(startText.value)
  if (parsed.error) {
    startError.value = parsed.error
    return
  }
  const next = { ...current.value, start: parsed.value }
  const problem = props.model.problem(next)
  if (problem) {
    startError.value = problem.replace(/^"start" /, 'The start ')
    return
  }
  current.value = next
  startAgain()
}

function changeSetting(name, value) {
  const option = props.model.settingsFields.find((field) => field.name === name).options.find((candidate) => String(candidate.value) === String(value))
  current.value = { ...current.value, [name]: option.value }
  useStart()
}

let tried = false

async function run() {
  const args = {}
  const errors = {}
  for (const need of operation.value.needs) {
    const parsed = parseField(props.model.argumentFields[need], String(texts.value[need]))
    if (parsed.error) errors[need] = parsed.error
    else args[need] = parsed.value
  }
  fieldErrors.value = errors
  if (Object.keys(errors).length > 0) return

  const outcome = props.model.run(state.value, operation.value.id, args, current.value)
  state.value = outcome.state
  trace.value = outcome.trace
  history.value = [...history.value, { ...outcome.entry, number: history.value.length + 1 }]
  report.value = { ...outcome.entry, cost: operation.value.cost }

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

    <form v-if="editable" class="explorer-controls lab-start" novalidate @submit.prevent="useStart">
      <div v-if="model.settingsFields" class="lab-row">
        <BaseField
          v-for="field in model.settingsFields"
          :key="field.name"
          class="lab-setting"
          type="select"
          :label="field.label"
          :options="field.options.map((option) => ({ value: String(option.value), label: option.label }))"
          :model-value="String(current[field.name])"
          @update:model-value="(value) => changeSetting(field.name, value)"
        />
      </div>
      <div class="lab-row">
        <BaseField v-model="startText" class="lab-wide" :label="model.startField.label" :hint="model.startField.hint" :error="startError" />
        <BaseButton type="submit" size="sm">Start from this</BaseButton>
      </div>
      <div v-if="model.presets" class="lab-presets">
        <p class="lab-presets-title label">Or start from one of these</p>
        <div class="cluster">
          <BaseButton v-for="preset in model.presets" :key="preset.label" size="sm" :pressed="isCurrentStart(preset.start)" @click="usePreset(preset.start)">
            {{ preset.label }}
          </BaseButton>
        </div>
      </div>
    </form>

    <form class="explorer-controls lab-run" novalidate @submit.prevent="run">
      <BaseField v-model="operationId" type="select" label="Operation" :options="choices" :hint="operation.cost" />
      <div class="lab-row">
        <BaseField
          v-for="need in operation.needs"
          :key="need"
          v-model="texts[need]"
          class="lab-number"
          :type="model.argumentFields[need].kind === 'number' ? 'number' : 'text'"
          :label="model.argumentFields[need].label"
          :hint="model.argumentFields[need].hint"
          :error="fieldErrors[need] ?? ''"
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
        <p v-if="report.refused">{{ report.refused }} Nothing has changed.</p>
        <template v-else>
          <p>
            <strong>{{ model.ours }}: {{ report.ours.words }}.</strong>
            {{ ' ' }}
            <span>{{ model.theirs }}, for the same job: {{ report.theirs.words }}.</span>
            {{ ' ' }}
            <span>Both counted while the code ran.</span>
          </p>
          <p class="lab-growth">
            At worst, as it grows: {{ model.ours }} <ComplexityBadge :growth="report.growth" />
            {{ ' ' }}
            {{ model.theirs }} <ComplexityBadge :growth="report.theirGrowth" />
          </p>
        </template>
      </div>
    </div>

    <p class="lab-now">
      <span class="label">Your {{ model.noun }} now</span>
      {{ ' ' }}
      <code class="lab-items">{{ model.contents(state) }}</code>
      {{ ' ' }}
      <span class="lab-size">{{ count(model.size(state), model.itemWord ?? 'item') }}</span>
    </p>

    <VisualizerShell
      v-if="trace"
      :key="history.length"
      :title="report.label"
      :trace="trace"
      :views="model.views"
      :complexity="{ time: operation.cost, space: model.space }"
      :counted="`${model.ours}: ${report.ours.words}. Shown here in ${trace.steps.length} moves.`"
    />
    <component :is="VIEWS[picture.view]" v-else v-bind="picture.props" />

    <div v-if="history.length > 0" class="lab-history">
      <div class="lab-history-head">
        <h4 :id="historyId" class="lab-history-title">What you have done</h4>
        <BaseButton size="sm" variant="ghost" @click="startAgain">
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
              <th scope="col">{{ model.ours }}</th>
              <th scope="col">{{ model.theirs }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="entry in history" :key="entry.number">
              <th scope="row">{{ entry.number }}</th>
              <td>{{ entry.label }}</td>
              <td class="mono">{{ entry.size }}</td>
              <td class="mono">{{ entry.refused ? 'refused' : entry.ours.steps }}</td>
              <td class="mono">{{ entry.refused ? '' : entry.theirs.steps }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="lab-note">Steps counted while the code ran: for the {{ model.ours.toLowerCase() }}, and for an array doing the same job.</p>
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

.lab-wide {
  flex: 1 1 16rem;
}

.lab-presets-title {
  margin: 0 0 var(--space-2);
  color: var(--text-soft);
}

.lab-setting {
  flex: 1 1 12rem;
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
  overflow-wrap: anywhere;
}

.lab-size,
.lab-note {
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.lab-note {
  margin: 0;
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

.lab-table th,
.lab-table td {
  white-space: normal;
}

.lab-table .mono {
  white-space: nowrap;
}

.lab-history .growth {
  font-size: var(--font-size-xs);
}
</style>
