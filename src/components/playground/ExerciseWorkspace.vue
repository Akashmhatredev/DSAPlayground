<script setup>
// Where a learner writes code and runs it: for an exercise (with its tests),
// or freely in the scratchpad.
//
// Everything shown comes from really running the code in the sandbox. The
// code, the input and the learner's own tests are kept on this device as they
// are typed. An exercise counts as solved, in the progress store, only when a
// run of its own tests passes every one of them.
import { computed, reactive, ref, shallowRef, watch } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTabs from '@/components/ui/BaseTabs.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import { pickCode } from '@/content/schema'
import { formatValue } from '@/playground/format'
import { parseArguments, parseValue } from '@/playground/literal'
import { TIME_LIMIT_MS } from '@/playground/runner'
import { completeResults, exampleTests, readCustomTest, summarize } from '@/playground/tests'
import { formatTime, useRunner } from '@/playground/useRunner'
import { usePlaygroundStore, SCRATCH } from '@/stores/playground'
import { useProgressStore } from '@/stores/progress'
import { count } from '@/utils/words'
import CodeEditor from './CodeEditor.vue'
import CustomTests from './CustomTests.vue'
import RunConsole from './RunConsole.vue'
import RunError from './RunError.vue'
import TestResults from './TestResults.vue'

const props = defineProps({
  /** An exercise in the lesson format, or null for the scratchpad. */
  exercise: { type: Object, default: null },
  /** The lesson the exercise belongs to. Progress is recorded under it. */
  lessonId: { type: String, default: '' },
  /** The scratchpad's starting code. */
  starter: { type: String, default: '' },
  /** What the workspace is called, for the editor and the controls. */
  title: { type: String, default: 'Scratchpad' },
})

/**
 * `tested` follows every run of the exercise's tests that finished or ran out
 * of time: { status, passed, total, solved }, counting the exercise's own tests
 * only. Interview pages keep it as the learner's result.
 */
const emit = defineEmits(['tested'])

const store = usePlaygroundStore()
const progress = useProgressStore()
const runner = useRunner()

const kind = computed(() => props.exercise?.kind ?? 'script')
const key = computed(() => props.exercise?.id ?? SCRATCH)
const starterCode = computed(() => (props.exercise ? pickCode(props.exercise.starter) : props.starter))
const firstTest = computed(() => props.exercise?.tests?.[0] ?? null)

// ------------------------------------------------------------------ the code

const saved = store.draftOf(key.value)
const code = ref(saved?.code ?? starterCode.value)
watch(code, (text) => store.saveCode(key.value, text))

const editor = ref(null)
const notice = ref('')

function startAgain() {
  code.value = starterCode.value
  notice.value = 'The starting code is back. To get your own code back, press Undo in the editor: Ctrl+Z, or ⌘Z on a Mac.'
}

// ----------------------------------------------------------------- the input

/** The fields a run needs: the arguments of a function, or the values a program starts with. */
const inputFields = computed(() => {
  if (kind.value === 'function') {
    return [{ name: 'args', label: `Arguments for ${props.exercise.functionName}`, hint: `Separated by commas, as in code: ${formatValue([3, 'a'], { quoted: true }).slice(1, -1)}.` }]
  }
  if (kind.value === 'program') {
    return props.exercise.given.map((name) => ({ name, label: name, hint: `The value ${name} starts with, written as in code.` }))
  }
  return []
})

function startingInput() {
  const test = firstTest.value
  if (kind.value === 'function') return { args: test ? test.args.map((value) => formatValue(value, { quoted: true })).join(', ') : '' }
  if (kind.value === 'program') {
    return Object.fromEntries(props.exercise.given.map((name) => [name, test ? formatValue(test.given[name], { quoted: true }) : '']))
  }
  return {}
}

const input = reactive({ ...startingInput(), ...(saved?.input ?? {}) })
const inputErrors = reactive({})
watch(input, () => store.saveInput(key.value, input), { deep: true })

// ----------------------------------------------------------- learner's tests

const custom = ref(saved?.custom ?? [])
const customErrors = ref({})
watch(custom, (tests) => store.saveCustom(key.value, tests), { deep: true })

// ------------------------------------------------------------------- running

const tab = ref('output')
const ran = shallowRef(null)
const tested = shallowRef(null)
const live = ref([])
const status = ref('')
const errorLine = ref(null)

const busy = runner.busy
const solvedAt = computed(() => (props.exercise && props.lessonId ? progress.exerciseOf(props.lessonId, props.exercise.id)?.completedAt ?? null : null))

const tabs = computed(() => [
  { id: 'output', label: 'Output' },
  { id: 'console', label: ran.value?.reply ? `Console (${ran.value.reply.console.length})` : 'Console' },
  ...(props.exercise ? [{ id: 'tests', label: tested.value ? `Tests (${tested.value.summary.passed} of ${tested.value.summary.total})` : 'Tests' }] : []),
])

/** Reads the input fields. Returns the run's input, or null after marking what is wrong. */
function readInput() {
  for (const field of Object.keys(inputErrors)) delete inputErrors[field]

  if (kind.value === 'function') {
    const args = parseArguments(input.args ?? '')
    if (!args.ok) inputErrors.args = args.error
    return args.ok ? { args: args.value } : null
  }
  if (kind.value === 'program') {
    const given = {}
    for (const name of props.exercise.given) {
      const text = input[name] ?? ''
      const value = text.trim() === '' ? { ok: false, error: `Write the value of ${name}.` } : parseValue(text)
      if (value.ok) given[name] = value.value
      else inputErrors[name] = value.error
    }
    return Object.keys(inputErrors).length > 0 ? null : { given }
  }
  return {}
}

/** One sentence for the end of a run, read out to screen readers. */
function describeRun(outcome) {
  if (outcome.status === 'timeout') return `Stopped after ${TIME_LIMIT_MS / 1000} seconds: the code was still running.`
  if (outcome.status === 'stopped') return 'Stopped.'
  if (outcome.status === 'failed') return outcome.message
  const { reply } = outcome
  if (reply.error) return `The code stopped with an error: ${reply.error.name}${reply.error.line ? ` on line ${reply.error.line}` : ''}.`
  if (reply.returned !== null) return `${props.exercise.functionName} returned ${reply.returned}.`
  return reply.printed.length > 0 ? `The code ran and printed ${count(reply.printed.length, 'line')}.` : 'The code ran. It printed nothing.'
}

async function run() {
  const given = readInput()
  if (!given) {
    status.value = 'The input has a mistake. It is marked under the field.'
    return
  }

  const job = { action: 'run', kind: kind.value, code: code.value, ...given }
  if (kind.value === 'function') job.functionName = props.exercise.functionName

  notice.value = ''
  tab.value = 'output'
  status.value = 'Running your code…'
  const outcome = await runner.execute(job)
  if (outcome.status === 'stopped' && runner.busy.value) return
  ran.value = outcome
  errorLine.value = outcome.reply?.error?.line ?? null
  status.value = describeRun(outcome)
}

async function runTests() {
  const exercise = props.exercise
  const examples = exampleTests(exercise)
  const read = custom.value.map((test) => ({ id: test.id, ...readCustomTest(exercise, test) }))
  customErrors.value = Object.fromEntries(read.filter((entry) => !entry.ok).map((entry) => [entry.id, entry.errors]))
  const skipped = read.filter((entry) => !entry.ok).length
  const tests = [...examples, ...read.filter((entry) => entry.ok).map((entry) => entry.test)]

  const job = { action: 'test', kind: kind.value, code: code.value, tests }
  if (kind.value === 'function') job.functionName = exercise.functionName

  notice.value = ''
  tab.value = 'tests'
  live.value = []
  status.value = `Running ${count(tests.length, 'test')}…`
  const outcome = await runner.execute(job, { onProgress: (result) => (live.value = [...live.value, result]) })
  if (outcome.status === 'stopped' && runner.busy.value) return

  const results =
    outcome.status === 'done'
      ? outcome.reply.results
      : completeResults(tests, outcome.finished ?? live.value, { reason: outcome.status === 'timeout' ? 'timeout' : 'stopped', functionName: exercise.functionName })
  const summary = summarize(results)
  tested.value = { status: outcome.status, results, summary, skipped, error: outcome.reply?.error ?? null, time: outcome.reply?.time ?? null, message: outcome.message ?? '' }
  errorLine.value = outcome.reply?.error?.line ?? results.find((result) => result.error?.line)?.error.line ?? null
  live.value = []

  // Only a real attempt is recorded: a run that finished, or ran out of time.
  if (outcome.status === 'done' || outcome.status === 'timeout') {
    if (props.lessonId) {
      if (outcome.status === 'done' && summary.solved) progress.completeExercise(props.lessonId, exercise.id)
      else progress.attemptExercise(props.lessonId, exercise.id)
    }
    emit('tested', { status: outcome.status, passed: summary.examples.passed, total: summary.examples.total, solved: outcome.status === 'done' && summary.solved })
  }
  status.value = describeTests(tested.value)
}

function describeTests(outcome) {
  if (outcome.status === 'failed') return outcome.message
  if (outcome.status === 'stopped') return 'Stopped. The tests that finished are shown.'
  if (outcome.error) return `None of the tests ran: ${outcome.error.name}${outcome.error.line ? ` on line ${outcome.error.line}` : ''}.`
  const { examples, custom: own, solved } = outcome.summary
  const first = `${examples.passed} of ${count(examples.total, 'test')} passed.`
  const yours = own.total > 0 ? ` Your own tests: ${own.passed} of ${own.total}.` : ''
  const ending = outcome.status === 'timeout' ? ` The run was stopped after ${TIME_LIMIT_MS / 1000} seconds.` : solved ? ' Solved!' : ''
  return `${first}${yours}${ending}`
}

function showLine(line) {
  editor.value?.focus(line)
}

const shownResults = computed(() => (busy.value === 'test' ? live.value : tested.value?.results ?? []))
const runError = computed(() => ran.value?.reply?.error ?? null)
</script>

<template>
  <section class="workspace" :aria-label="title">
    <div class="workspace-top">
      <p class="label workspace-language">JavaScript</p>
      <BaseTag v-if="solvedAt" tone="success">Solved</BaseTag>
    </div>

    <CodeEditor ref="editor" v-model="code" :label="`Your code: ${title}`" :error-line="errorLine" />

    <div v-if="inputFields.length > 0" class="workspace-input">
      <BaseField
        v-for="field in inputFields"
        :key="field.name"
        v-model="input[field.name]"
        :label="field.label"
        :hint="field.hint"
        :error="inputErrors[field.name] ?? ''"
        code
      />
    </div>

    <div class="cluster workspace-actions" role="group" aria-label="Run the code">
      <BaseButton :variant="exercise ? 'secondary' : 'primary'" :aria-disabled="busy ? 'true' : undefined" @click="!busy && run()">
        <BaseIcon name="play" size="sm" />
        Run
      </BaseButton>
      <BaseButton v-if="exercise" variant="primary" :aria-disabled="busy ? 'true' : undefined" @click="!busy && runTests()">
        <BaseIcon name="check" size="sm" />
        Run the tests
      </BaseButton>
      <BaseButton v-if="busy" @click="runner.stop()">
        <BaseIcon name="stop" size="sm" />
        Stop
      </BaseButton>
      <BaseButton variant="ghost" :aria-disabled="busy || code === starterCode ? 'true' : undefined" @click="!busy && code !== starterCode && startAgain()">
        <BaseIcon name="reset" size="sm" />
        Start again
      </BaseButton>
    </div>

    <p class="workspace-status" role="status">{{ status }}</p>
    <p v-if="notice" class="workspace-notice">{{ notice }}</p>

    <RunError v-if="tab !== 'tests' && runError" :error="runError" @show-line="showLine" />
    <RunError v-if="tab === 'tests' && tested?.error" :error="tested.error" @show-line="showLine" />

    <BaseTabs v-model="tab" :tabs="tabs" :label="`Results: ${title}`">
      <template #output>
        <div class="workspace-panel">
          <p v-if="!ran" class="workspace-empty">
            Press <strong>Run</strong> to run your code once{{ inputFields.length > 0 ? ' with the values above' : '' }}. What it
            {{ kind === 'function' ? 'returns and prints' : 'prints' }} appears here.
          </p>

          <template v-else-if="ran.status === 'done'">
            <p v-if="ran.reply.returned !== null" class="workspace-returned">
              <code>{{ exercise.functionName }}(…)</code> returned <code class="workspace-value">{{ ran.reply.returned }}</code>
            </p>
            <h4 class="label workspace-sub">Printed</h4>
            <pre v-if="ran.reply.printed.length > 0" class="workspace-printed" tabindex="0" role="region" aria-label="What the code printed">{{ ran.reply.printed.join('\n') }}</pre>
            <p v-else class="workspace-empty">Nothing was printed.</p>
            <p v-if="ran.reply.time !== null" class="workspace-time">
              <strong>Measured on this device:</strong> {{ formatTime(ran.reply.time) }}. It changes from run to run. It is not the
              time complexity, which says how the work grows as the input grows.
            </p>
          </template>

          <p v-else-if="ran.status === 'timeout'" class="workspace-stopped">
            <strong>Stopped after {{ TIME_LIMIT_MS / 1000 }} seconds.</strong> The code was still running. A loop that never ends is
            the usual reason; code that does far more work than it needs can also take this long.
          </p>
          <p v-else-if="ran.status === 'stopped'" class="workspace-stopped">The run was stopped before it finished.</p>
          <p v-else class="workspace-stopped">{{ ran.message }}</p>
        </div>
      </template>

      <template #console>
        <div class="workspace-panel">
          <p v-if="!ran" class="workspace-empty">After a run, everything the code writes with <code>console</code> appears here, warnings and errors included.</p>
          <RunConsole v-else-if="ran.reply" :entries="ran.reply.console" :truncated="ran.reply.truncated" />
          <p v-else class="workspace-empty">The run did not finish, so its console output was not kept.</p>
        </div>
      </template>

      <template v-if="exercise" #tests>
        <div class="workspace-panel">
          <p v-if="!tested && busy !== 'test'" class="workspace-empty">
            Press <strong>Run the tests</strong> to check your code against the {{ count(exercise.tests.length, 'test') }} of this
            exercise{{ custom.length > 0 ? ', and against yours' : '' }}. Passing all of the exercise's tests counts it as solved.
          </p>

          <template v-if="tested && busy !== 'test'">
            <p class="workspace-summary" :class="{ 'is-solved': tested.summary.solved && tested.status === 'done' }">
              <strong>{{ tested.summary.examples.passed }} of {{ count(tested.summary.examples.total, 'test') }} passed.</strong>
              <template v-if="tested.summary.custom.total > 0"> Your own tests: {{ tested.summary.custom.passed }} of {{ tested.summary.custom.total }}.</template>
              <template v-if="tested.status === 'done' && tested.summary.solved"> Solved: this counts on your dashboard.</template>
            </p>
            <p v-if="tested.status === 'timeout'" class="workspace-stopped">
              <strong>Stopped after {{ TIME_LIMIT_MS / 1000 }} seconds.</strong> A test was still running. A loop that never ends is
              the usual reason.
            </p>
            <p v-if="tested.status === 'failed'" class="workspace-stopped">{{ tested.message }}</p>
            <p v-if="tested.skipped > 0" class="workspace-stopped">
              {{ count(tested.skipped, 'test') }} of yours could not be read, so {{ tested.skipped === 1 ? 'it was' : 'they were' }} left out.
              The mistake is marked under {{ tested.skipped === 1 ? 'it' : 'each' }}.
            </p>
            <p v-if="tested.time !== null" class="workspace-time">
              <strong>Measured on this device:</strong> {{ formatTime(tested.time) }} for all the tests. It changes from run to run,
              and it is not the time complexity.
            </p>
          </template>

          <TestResults v-if="shownResults.length > 0" :results="shownResults" :kind="exercise.kind" />
          <CustomTests v-model="custom" :exercise="exercise" :errors="customErrors" />
        </div>
      </template>
    </BaseTabs>
  </section>
</template>

<style scoped>
.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
  min-inline-size: 0;
}

.workspace-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.workspace-language {
  margin: 0;
  color: var(--text-soft);
}

.workspace-input {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
  gap: var(--space-3) var(--space-4);
}

.workspace-actions {
  gap: var(--space-3);
}

.workspace-status {
  min-block-size: 1.5em;
  margin: 0;
  font-weight: var(--weight-bold);
}

.workspace-notice {
  margin: 0;
  font-size: var(--font-size-sm);
}

/* The tab panel draws the box; this only lays out what is inside it. */
.workspace-panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
}

.workspace-empty,
.workspace-stopped,
.workspace-time {
  margin: 0;
  font-size: var(--font-size-sm);
}

.workspace-empty {
  color: var(--text-soft);
}

.workspace-sub {
  margin: 0;
  color: var(--text-soft);
}

.workspace-returned {
  margin: 0;
  overflow-wrap: anywhere;
}

.workspace-value {
  font-weight: var(--weight-bold);
}

.workspace-printed {
  /* Positioned, like every scrolling box, so nothing inside it can widen the page. */
  position: relative;
  max-block-size: 20rem;
  margin: 0;
  padding: var(--space-2) var(--space-3);
  overflow: auto;
  border: var(--border-light);
  background: var(--surface-raised);
  font-size: var(--font-size-sm);
  line-height: var(--leading-code);
}

.workspace-summary {
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border: var(--border-light);
  background: var(--surface-raised);
}

.workspace-summary.is-solved {
  background: var(--state-success);
}
</style>
