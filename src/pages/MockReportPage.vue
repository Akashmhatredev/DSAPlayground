<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import ModelAnswer from '@/components/interview/ModelAnswer.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import RevealBox from '@/components/ui/RevealBox.vue'
import { findLesson } from '@/content/lessons'
import { findQuestion, loadQuestion, topicTitle } from '@/interview/bank'
import { END_REASONS_TEXT, clockText, lessonsToRevisit, resultsBy, setupTitle } from '@/interview/mock'
import { questionType } from '@/interview/types'
import { setPageMeta } from '@/router'
import { lessonLocation, questionLocation } from '@/router/locations'
import { useMockStore } from '@/stores/mock'
import { dayKey, describeDay } from '@/utils/days'
import { count } from '@/utils/words'

// The report of one finished mock interview. Every number comes from the
// saved report, which was made from the session's answers, checks, ratings
// and clock.
const props = defineProps({
  reportId: { type: String, required: true },
})

const mocks = useMockStore()
const report = computed(() => mocks.reportOf(props.reportId))

watch(
  report,
  (found) => {
    if (found) setPageMeta(`Mock interview report: ${found.score.percent}%`, 'The report of a mock interview: the score, the time on each question, and what to revise.')
    else setPageMeta('Report not found', 'There is no mock interview report at this address on this device.')
  },
  { immediate: true },
)

const when = computed(() => (report.value ? describeDay(dayKey(report.value.endedAt), dayKey(Date.now())) : ''))
const marking = { tests: 'tests', output: 'running the code', choice: 'its answer', self: 'you' }
const percent = (score) => `${Math.round(score * 100)}%`
const byTopic = computed(() => (report.value ? resultsBy(report.value, 'topics').map((row) => ({ ...row, title: topicTitle(row.id) })) : []))
const byType = computed(() => (report.value ? resultsBy(report.value, 'type').map((row) => ({ ...row, title: questionType(row.id)?.label ?? row.id })) : []))
const revisit = computed(() => (report.value ? lessonsToRevisit(report.value).map(findLesson).filter(Boolean) : []))
const textOf = (id) => findQuestion(id)?.question ?? 'A question that is no longer in the bank'

// The model answers, fetched with their lessons.
const answers = ref({})
watch(
  report,
  async (found) => {
    if (!found) return
    const loaded = await Promise.all(found.questions.map((question) => loadQuestion(question.id).catch(() => null)))
    answers.value = Object.fromEntries(loaded.filter(Boolean).map((item) => [item.question.id, item.question]))
  },
  { immediate: true },
)
</script>

<template>
  <div class="container report">
    <nav class="report-trail" aria-label="Where you are">
      <RouterLink :to="{ name: 'interview' }">Interview practice</RouterLink>
      <span aria-hidden="true">/</span>
      <RouterLink :to="{ name: 'mock' }">Mock interview</RouterLink>
    </nav>

    <div v-if="!report" class="report-missing">
      <h1 class="display">Report not found</h1>
      <p class="prose">
        There is no report at this address on this device. Reports are kept only on the device where the interview was
        taken, and only the latest {{ 40 }}.
      </p>
      <BaseButton variant="primary" :to="{ name: 'mock' }">Go to mock interviews</BaseButton>
    </div>

    <template v-else>
      <header class="split report-head">
        <div>
          <BaseTag class="tilt-left" tone="accent">{{ END_REASONS_TEXT[report.endReason] }}, {{ when }}</BaseTag>
          <h1 class="display report-title">Mock interview report</h1>
          <p class="lead prose">
            {{ setupTitle(report.setup, topicTitle) }}: {{ count(report.questions.length, 'question') }} in
            {{ clockText(report.usedMs) }} of the {{ report.limitMs / 60000 }} minutes.
          </p>
        </div>
        <BaseCard class="tilt-right score-card" tone="highlight" label="Score">
          <p class="score"><span class="display score-number">{{ report.score.percent }}%</span></p>
          <p class="score-points">{{ report.score.points }} of {{ count(report.score.total, 'point') }}, one for each question.</p>
        </BaseCard>
      </header>

      <section class="report-section" aria-labelledby="questions-title">
        <h2 id="questions-title">Question by question</h2>
        <div class="scroll-x" tabindex="0" role="region" aria-label="Questions table">
          <table class="report-table">
            <caption class="sr-only">Each question of the interview, its mark, who marked it and the time spent on it</caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Question</th>
                <th scope="col">Type</th>
                <th scope="col">Marked by</th>
                <th scope="col">Mark</th>
                <th scope="col">Time on it</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(question, index) in report.questions" :key="question.id">
                <td>{{ index + 1 }}</td>
                <td><RouterLink :to="questionLocation(question.id)">{{ textOf(question.id) }}</RouterLink></td>
                <td>{{ questionType(question.type)?.label ?? '' }}</td>
                <td>{{ marking[question.markedBy] }}</td>
                <td>{{ percent(question.score) }}{{ question.answered ? '' : ' (not answered)' }}</td>
                <td class="mono">{{ clockText(question.spentMs) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div class="report-split">
        <section class="report-section" aria-labelledby="topics-title">
          <h2 id="topics-title">By topic</h2>
          <table class="report-table">
            <caption class="sr-only">Marks by topic</caption>
            <thead>
              <tr><th scope="col">Topic</th><th scope="col">Points</th><th scope="col">Mark</th></tr>
            </thead>
            <tbody>
              <tr v-for="row in byTopic" :key="row.id">
                <td>{{ row.title }}</td>
                <td>{{ row.points }} of {{ row.total }}</td>
                <td>{{ row.percent }}%</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section class="report-section" aria-labelledby="types-title">
          <h2 id="types-title">By type of question</h2>
          <table class="report-table">
            <caption class="sr-only">Marks by type of question</caption>
            <thead>
              <tr><th scope="col">Type</th><th scope="col">Points</th><th scope="col">Mark</th></tr>
            </thead>
            <tbody>
              <tr v-for="row in byType" :key="row.id">
                <td>{{ row.title }}</td>
                <td>{{ row.points }} of {{ row.total }}</td>
                <td>{{ row.percent }}%</td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>

      <section class="report-section" aria-labelledby="revisit-title">
        <h2 id="revisit-title">Lessons to go back to</h2>
        <ul v-if="revisit.length > 0" class="revisit">
          <li v-for="lesson in revisit" :key="lesson.id">
            <RouterLink :to="lessonLocation(lesson.id)">{{ lesson.title }}</RouterLink>
            {{ ' ' }}
            <span class="revisit-topic mono">{{ lesson.moduleTitle }}</span>
          </li>
        </ul>
        <p v-else>Every question was fully right, so there is nothing to suggest. Try a harder level next time.</p>
      </section>

      <section class="report-section" aria-labelledby="answers-title">
        <h2 id="answers-title">The model answers</h2>
        <RevealBox v-for="(question, index) in report.questions" :key="question.id" :summary="`Question ${index + 1}: ${textOf(question.id)}`">
          <ModelAnswer v-if="answers[question.id]" :question="answers[question.id]" open :level="3" />
          <p v-else>Fetching the answer…</p>
        </RevealBox>
      </section>

      <div class="cluster">
        <BaseButton variant="primary" :to="{ name: 'mock' }">Another mock interview</BaseButton>
        <BaseButton :to="{ name: 'interview' }">Back to interview practice</BaseButton>
      </div>
    </template>
  </div>
</template>

<style scoped>
.report {
  display: flex;
  flex-direction: column;
  gap: var(--space-7);
}

.report-trail {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  font-size: var(--font-size-sm);
}

.report-title {
  margin-block: var(--space-4) var(--space-5);
}

.score,
.score-points {
  margin: 0;
}

.score-number {
  font-size: var(--font-size-3xl);
}

.report-section {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.report-section h2 {
  margin: 0;
}

.report-split {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
  gap: var(--space-6);
}

.report-table {
  inline-size: 100%;
  border-collapse: collapse;
  background: var(--surface-raised);
}

.report-table th,
.report-table td {
  padding: var(--space-2) var(--space-3);
  border: var(--border);
  text-align: start;
  vertical-align: top;
}

.revisit {
  margin: 0;
}

.revisit li + li {
  margin-block-start: var(--space-2);
}

.revisit-topic {
  color: var(--text-soft);
  font-size: var(--font-size-xs);
}
</style>
