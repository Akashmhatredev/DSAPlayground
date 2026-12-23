<script setup>
// A mock interview under way: the clock, one question at a time, and a place
// to answer each one. Nothing is marked or shown as right or wrong until the
// interview ends, as in a real one; coding questions can still run their
// tests, as a real interviewer would let you.
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import RichText from '@/components/lesson/RichText.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseDialog from '@/components/ui/BaseDialog.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import ErrorBoundary from '@/components/ui/ErrorBoundary.vue'
import { pickCode } from '@/content/schema'
import { runnableOf } from '@/interview/bank'
import { clockText, isAnswered, remainingMs, warningsPassed } from '@/interview/mock'
import { questionType } from '@/interview/types'
import { mockDraftKey, useMockStore } from '@/stores/mock'
import { count } from '@/utils/words'
import GrowthAnswer from './GrowthAnswer.vue'
import OutputAnswer from './OutputAnswer.vue'

const ExerciseWorkspace = defineAsyncComponent(() => import('@/components/playground/ExerciseWorkspace.vue'))

const props = defineProps({
  /** The full questions of the session, by id. */
  questions: { type: Object, required: true },
})

const mocks = useMockStore()
const session = computed(() => mocks.active)

// ---------------------------------------------------------------- the clock

const now = ref(Date.now())
let timer = null

function tick() {
  now.value = Date.now()
  mocks.tick(now.value)
}

function onVisible() {
  if (document.visibilityState === 'visible') tick()
}

onMounted(() => {
  tick()
  timer = setInterval(tick, 1000)
  document.addEventListener('visibilitychange', onVisible)
})
onBeforeUnmount(() => {
  clearInterval(timer)
  document.removeEventListener('visibilitychange', onVisible)
})

const remaining = computed(() => remainingMs(session.value, now.value))
const paused = computed(() => session.value.pausedAt !== null)
const warned = computed(() => warningsPassed(remaining.value))
const urgency = computed(() => (warned.value.length === 2 ? 'is-last' : warned.value.length === 1 ? 'is-near' : ''))

// Spoken once when each warning is passed, not every second.
const announcement = ref('')
watch(
  () => warned.value.length,
  (passed, before) => {
    if (passed <= (before ?? 0)) return
    announcement.value = passed === 2 ? 'One minute left.' : 'Five minutes left.'
  },
)

// --------------------------------------------------------------- questions

const position = computed(() => session.value.current)
const current = computed(() => session.value.questions[position.value])
const question = computed(() => props.questions[current.value.id])
const type = computed(() => questionType(question.value.type))
const given = computed(() => session.value.answers[current.value.id] ?? {})
const last = computed(() => position.value === session.value.questions.length - 1)
const answeredCount = computed(() => session.value.questions.filter((item) => isAnswered(session.value, item)).length)

const go = (index) => mocks.goTo(index)
const save = (change) => mocks.saveAnswer(current.value.id, change)

const choice = computed({
  get: () => ({ time: given.value.time, space: given.value.space }),
  set: (value) => save({ time: value.time, space: value.space }),
})

function onTested(result) {
  save({ tests: { passed: result.passed, total: result.total } })
}

// ---------------------------------------------------------------- ending

const confirming = ref(false)
function endNow() {
  confirming.value = false
  mocks.finish(answeredCount.value === session.value.questions.length ? 'finished' : 'left')
}
</script>

<template>
  <div class="session">
    <div class="clock-bar" :class="[urgency, { 'is-paused': paused }]">
      <p class="clock">
        <span class="label clock-label">{{ paused ? 'Paused' : 'Time left' }}</span>
        {{ ' ' }}
        <span class="clock-time mono" role="timer" aria-live="off">{{ clockText(remaining) }}</span>
      </p>
      <p class="sr-only" role="status">{{ announcement }}</p>
      <div class="cluster clock-actions">
        <BaseButton v-if="paused" size="sm" variant="primary" @click="mocks.resume()">
          <BaseIcon name="play" size="sm" />
          Carry on
        </BaseButton>
        <BaseButton v-else size="sm" @click="mocks.pause()">
          <BaseIcon name="pause" size="sm" />
          Pause the clock
        </BaseButton>
        <BaseButton size="sm" variant="ghost" @click="confirming = true">
          <BaseIcon name="stop" size="sm" />
          End the interview
        </BaseButton>
      </div>
    </div>

    <p class="session-note">
      The clock keeps running if you leave this page or close the tab, as it would in a real interview. Pause it if you
      need a break.
    </p>

    <nav class="question-nav" aria-label="Questions">
      <ol class="question-steps">
        <li v-for="(item, index) in session.questions" :key="item.id">
          <button
            type="button"
            class="question-step label"
            :class="{ 'is-current': index === position, 'is-answered': isAnswered(session, item) }"
            :aria-current="index === position ? 'step' : undefined"
            :aria-disabled="paused ? 'true' : undefined"
            @click="!paused && go(index)"
          >
            {{ index + 1 }}<span class="sr-only">{{ isAnswered(session, item) ? ', answered' : ', not answered yet' }}</span>
          </button>
        </li>
      </ol>
      <p class="question-count mono">{{ answeredCount }} of {{ count(session.questions.length, 'question') }} answered</p>
    </nav>

    <div v-if="paused" class="paused-cover">
      <p>The clock is paused, and the question is hidden until you carry on.</p>
    </div>

    <article v-else class="asked" :aria-labelledby="`asked-${current.id}`">
      <header class="asked-head">
        <p class="label asked-number">Question {{ position + 1 }} of {{ session.questions.length }}</p>
        <p class="cluster asked-tags">
          <BaseTag tone="ink">{{ type.label }}</BaseTag>
          <BaseTag>{{ question.level }}</BaseTag>
        </p>
        <h2 :id="`asked-${current.id}`" class="asked-title"><RichText :text="question.question" /></h2>
      </header>

      <CodeBlock v-if="question.snippet" :code="pickCode(question.snippet)" label="The code in question" />

      <template v-if="current.marking === 'tests'">
        <p class="asked-how">Marked by its tests: the share that pass on your last run counts.</p>
        <ErrorBoundary what="The code editor">
          <ExerciseWorkspace :key="current.id" :exercise="runnableOf(question, mockDraftKey(current.id))" :title="`Question ${position + 1}`" @tested="onTested" />
        </ErrorBoundary>
        <p class="asked-tested" role="status">
          {{ given.tests ? `Your last run: ${given.tests.passed} of ${count(given.tests.total, 'test')} passed.` : 'You have not run the tests yet.' }}
        </p>
      </template>

      <template v-else-if="current.marking === 'output'">
        <p class="asked-how">Marked when the interview ends, by running the code and comparing what it prints with your answer.</p>
        <OutputAnswer :key="current.id" :model-value="given.text ?? ''" :question="question" @update:model-value="save({ text: $event })" />
      </template>

      <template v-else-if="current.marking === 'choice'">
        <p class="asked-how">Marked when the interview ends, against the answer the question gives. Explain your reasoning out loud as you choose.</p>
        <GrowthAnswer :key="current.id" v-model="choice" :question="question" />
      </template>

      <template v-else>
        <p class="asked-how">After the interview you will compare your answer with the model answer and rate it yourself.</p>
        <BaseField
          :key="current.id"
          type="textarea"
          :rows="6"
          label="Your answer"
          hint="Notes are enough: what you would say, the steps, the cost. Say it out loud as you go."
          :model-value="given.text ?? ''"
          @update:model-value="save({ text: $event })"
        />
      </template>

      <div class="cluster asked-actions">
        <BaseButton v-if="position > 0" @click="go(position - 1)">Previous question</BaseButton>
        <BaseButton v-if="!last" variant="primary" @click="go(position + 1)">
          Next question
          <BaseIcon name="arrow-right" size="sm" />
        </BaseButton>
        <BaseButton v-else variant="primary" @click="confirming = true">
          <BaseIcon name="check" size="sm" />
          Finish the interview
        </BaseButton>
      </div>
    </article>

    <BaseDialog v-model:open="confirming" title="End the interview now?">
      <p>
        You have answered {{ answeredCount }} of {{ count(session.questions.length, 'question') }}, with
        {{ clockText(remaining) }} left. Once it ends, the answers are marked and you cannot change them.
      </p>
      <template #actions>
        <BaseButton @click="confirming = false">Keep going</BaseButton>
        <BaseButton variant="primary" @click="endNow">End it and mark my answers</BaseButton>
      </template>
    </BaseDialog>
  </div>
</template>

<style scoped>
.session {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
}

.clock-bar {
  position: sticky;
  inset-block-start: 0;
  z-index: var(--z-sticky);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-5);
  padding: var(--space-3) var(--space-5);
  border: var(--border-heavy);
  box-shadow: var(--shadow-md);
  background: var(--surface-raised);
}

.clock-bar.is-near {
  background: var(--state-warning);
}

.clock-bar.is-last {
  background: var(--state-danger);
}

.clock-bar.is-paused {
  background: var(--surface-sunk);
}

.clock {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  margin: 0;
}

.clock-time {
  font-size: var(--font-size-2xl);
  font-weight: var(--weight-bold);
  font-variant-numeric: tabular-nums;
}

.session-note,
.question-count,
.asked-how,
.asked-tested {
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.question-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-5);
}

.question-steps {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.question-step {
  min-inline-size: var(--size-control);
  min-block-size: var(--size-control);
  border: var(--border);
  background: var(--surface-raised);
  color: var(--text);
  cursor: pointer;
}

.question-step.is-answered {
  background: var(--state-success);
}

.question-step.is-current {
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.paused-cover {
  padding: var(--space-7) var(--space-5);
  border: var(--border-dashed);
  background: var(--surface-sunk);
  text-align: center;
}

.paused-cover p {
  margin: 0;
}

.asked {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.asked-head {
  display: grid;
  gap: var(--space-2);
}

.asked-number,
.asked-tags {
  margin: 0;
}

.asked-title {
  margin: 0;
  font-size: var(--font-size-xl);
  line-height: var(--leading-heading);
}
</style>
