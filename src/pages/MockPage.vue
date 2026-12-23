<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import MockHistory from '@/components/interview/MockHistory.vue'
import MockReview from '@/components/interview/MockReview.vue'
import MockSession from '@/components/interview/MockSession.vue'
import MockSetup from '@/components/interview/MockSetup.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import ErrorBoundary from '@/components/ui/ErrorBoundary.vue'
import { loadQuestion } from '@/interview/bank'
import { checkOutput } from '@/interview/checks'
import { useRunner } from '@/playground/useRunner'
import { useMockStore } from '@/stores/mock'
import { count } from '@/utils/words'

// A timed mock interview, from choosing one to its review. The page follows
// the session in the store: none (set one up), running, checking (the
// predicted outputs are being run), reviewing (the learner marks the rest).
// A session survives a reload, so the page picks up wherever it was.
const mocks = useMockStore()
const router = useRouter()
const runner = useRunner()

const session = computed(() => mocks.active)
const status = computed(() => session.value?.status ?? 'setup')

// The full questions of the session, fetched with their lessons.
const questions = ref({})
const loading = ref(false)
const loadFailed = ref(false)

async function loadQuestions() {
  const ids = session.value?.questions.map((question) => question.id) ?? []
  if (ids.every((id) => questions.value[id])) return
  loading.value = true
  loadFailed.value = false
  try {
    const loaded = await Promise.all(ids.map((id) => loadQuestion(id)))
    if (loaded.some((item) => !item)) throw new Error('A question of this interview no longer exists.')
    questions.value = Object.fromEntries(loaded.map((item) => [item.question.id, item.question]))
  } catch {
    loadFailed.value = true
  } finally {
    loading.value = false
  }
}

watch(() => session.value?.id, loadQuestions, { immediate: true })

// When the interview ends, each predicted output is checked by running its code.
const checking = ref(false)
async function runChecks() {
  if (status.value !== 'checking' || checking.value) return
  await loadQuestions()
  if (loadFailed.value) return
  checking.value = true
  for (const item of session.value.questions) {
    if (item.marking !== 'output' || session.value?.checks[item.id]) continue
    const predicted = session.value.answers[item.id]?.text ?? ''
    const check = await checkOutput(runner.execute, questions.value[item.id], predicted)
    if (session.value?.status !== 'checking') break
    mocks.recordCheck(item.id, check)
  }
  checking.value = false
}
watch(status, runChecks)
onMounted(() => {
  mocks.tick()
  runChecks()
})

// ------------------------------------------------------------------ setup

const starting = ref(false)
const startNote = ref('')

async function start(setup) {
  starting.value = true
  startNote.value = ''
  const result = await mocks.start(setup)
  starting.value = false
  if (!result.ok) startNote.value = result.reason
  else if (result.shortfall > 0) startNote.value = `Fewer questions matched than you asked for, so this interview has ${count(setup.count - result.shortfall, 'question')}.`
  window.scrollTo({ top: 0 })
}

function complete() {
  const id = mocks.complete()
  if (id) router.push({ name: 'mock-report', params: { reportId: id } })
}
</script>

<template>
  <div class="container mock">
    <header class="mock-intro">
      <BaseTag class="tilt-left" tone="accent">Against the clock</BaseTag>
      <h1 class="display mock-title">Mock interview</h1>
      <p v-if="status === 'setup'" class="lead prose">
        Questions one at a time, with a clock, as in a real interview. Nothing is marked until the end. Then code marks
        what it can, you mark the rest against the model answers, and you get a report.
      </p>
    </header>

    <BaseCallout v-if="!mocks.canSave" kind="warning" title="This interview cannot be saved on this device">
      <p>This browser is not letting the site store anything. The interview works, but a reload loses it, and its report is not kept.</p>
    </BaseCallout>
    <BaseCallout v-if="mocks.loadFailed" kind="warning" title="Your saved mock interviews could not be read">
      <p>They were damaged, or saved by a newer version of this site, so they were not loaded. The next interview you finish will replace them.</p>
    </BaseCallout>

    <template v-if="status === 'setup'">
      <BaseCallout kind="note" title="How answers are marked">
        <ul class="mock-facts">
          <li><strong>Coding</strong>: by running your code against the question's tests. The share that pass counts.</li>
          <li><strong>Predict the output</strong>: by running the code and comparing what it prints with your answer, line by line.</li>
          <li><strong>Complexity</strong>, where the question names its answer: by comparing the growth rates you chose.</li>
          <li><strong>Everything else</strong>: by you, against the model answer, as solid, shaky or missed.</li>
        </ul>
      </BaseCallout>
      <p v-if="startNote" class="mock-note" role="alert">{{ startNote }}</p>
      <MockSetup :busy="starting" @start="start" />
      <MockHistory :reports="mocks.history" />
    </template>

    <template v-else>
      <p v-if="startNote" class="mock-note" role="status">{{ startNote }}</p>
      <p v-if="loading" role="status">Fetching the questions…</p>
      <BaseCallout v-else-if="loadFailed" kind="warning" title="The questions could not be fetched">
        <p>Check your connection, then try again. Your interview is kept as it is.</p>
        <BaseButton size="sm" @click="loadQuestions">Try again</BaseButton>
      </BaseCallout>
      <ErrorBoundary v-else what="The mock interview">
        <MockSession v-if="status === 'running'" :questions="questions" />
        <div v-else-if="status === 'checking'" class="mock-checking" role="status">
          <p>The interview has ended. Checking your predicted outputs by running the code…</p>
        </div>
        <MockReview v-else :questions="questions" @complete="complete" />
      </ErrorBoundary>
    </template>
  </div>
</template>

<style scoped>
.mock {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.mock-title {
  margin-block: var(--space-4) var(--space-5);
}

.mock-intro .prose {
  margin: 0;
}

.mock-facts {
  margin: 0;
  padding-inline-start: var(--space-5);
}

.mock-facts li + li {
  margin-block-start: var(--space-2);
}

.mock-note {
  margin: 0;
  font-weight: var(--weight-bold);
}

.mock-checking {
  padding: var(--space-6) var(--space-5);
  border: var(--border-dashed);
  background: var(--surface-sunk);
}

.mock-checking p {
  margin: 0;
}
</style>
