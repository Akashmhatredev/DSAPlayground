<script setup>
// The dashboard's view of revision and interview practice: what is due today,
// how the learner rated their interview answers topic by topic, and their
// mock interviews. Every number comes from a recorded result.
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { topicTitle } from '@/interview/bank'
import { setupTitle } from '@/interview/mock'
import { interviewLocation } from '@/router/locations'
import { useInterviewStore } from '@/stores/interview'
import { useMockStore } from '@/stores/mock'
import { useProgressStore } from '@/stores/progress'
import { useRevisionStore } from '@/stores/revision'
import { daysBetween, describeDay, dayKey, formatDay } from '@/utils/days'
import { count, listInWords } from '@/utils/words'

const progress = useProgressStore()
const revision = useRevisionStore()
const interview = useInterviewStore()
const mocks = useMockStore()

const due = computed(() => revision.due)
const next = computed(() => revision.upcoming[0] ?? null)
const nextText = computed(() => {
  if (!next.value) return ''
  const gap = daysBetween(progress.today, next.value.due)
  return gap === 1 ? 'tomorrow' : gap < 7 ? `in ${gap} days` : `on ${formatDay(next.value.due, progress.today)}`
})

const latest = computed(() => mocks.history[0] ?? null)
const latestWhen = computed(() => (latest.value ? describeDay(dayKey(latest.value.endedAt), progress.today) : ''))
</script>

<template>
  <div class="practice">
    <BaseCard class="revision-card tilt-left" tone="highlight" label="Spaced revision">
      <h3 class="card-title">Due today</h3>
      <template v-if="due.length > 0">
        <p class="due-count"><span class="display due-number">{{ due.length }}</span> {{ due.length === 1 ? 'lesson is' : 'lessons are' }} due for a short review.</p>
        <p class="due-names">{{ listInWords(due.slice(0, 3).map((item) => item.lesson.title)) }}{{ due.length > 3 ? `, and ${due.length - 3} more` : '' }}.</p>
        <BaseButton variant="primary" :to="{ name: 'review' }">
          Start revising
          <BaseIcon name="arrow-right" size="sm" />
        </BaseButton>
      </template>
      <p v-else-if="next">Nothing is due today. The next review is {{ nextText }}: {{ next.lesson.title }}.</p>
      <p v-else>Nothing yet. A lesson joins the revision queue when you first take its quiz.</p>
      <RouterLink v-if="due.length === 0 && revision.queue.length > 0" :to="{ name: 'review' }">See the queue</RouterLink>
    </BaseCard>

    <section class="interview-summary" aria-labelledby="interview-summary-title">
      <h3 id="interview-summary-title" class="card-title">Interview practice</h3>

      <template v-if="interview.totals.rated > 0">
        <p>
          You rated {{ count(interview.totals.rated, 'answer') }}: {{ interview.totals.solid }} solid,
          {{ interview.totals.shaky }} shaky and {{ interview.totals.missed }} missed.
        </p>
        <div class="scroll-x" tabindex="0" role="region" aria-label="Interview ratings by topic">
          <table class="ratings-table">
            <caption class="sr-only">How you rated your interview answers, topic by topic</caption>
            <thead>
              <tr>
                <th scope="col">Topic</th>
                <th scope="col">Solid</th>
                <th scope="col">Shaky</th>
                <th scope="col">Missed</th>
                <th scope="col">Rated</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="topic in interview.byTopic" :key="topic.id">
                <td><RouterLink :to="interviewLocation({ topic: topic.id })">{{ topic.title }}</RouterLink></td>
                <td>{{ topic.solid }}</td>
                <td>{{ topic.shaky }}</td>
                <td>{{ topic.missed }}</td>
                <td>{{ topic.rated }} of {{ topic.questions }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
      <EmptyState v-else label="No ratings yet">
        <p>After an interview question, you rate your own answer against the model answer. Your ratings are counted here, topic by topic.</p>
        <template #action>
          <RouterLink :to="{ name: 'interview' }">Practise a question</RouterLink>
        </template>
      </EmptyState>

      <p v-if="latest" class="mock-line">
        Mock interviews: {{ count(mocks.history.length, 'interview') }} finished. The latest, {{ latestWhen }}
        ({{ setupTitle(latest.setup, topicTitle) }}), scored {{ latest.score.percent }}%.
        <RouterLink :to="{ name: 'mock-report', params: { reportId: latest.id } }">Its report</RouterLink>
      </p>
      <p v-else-if="mocks.active" class="mock-line">
        A mock interview is under way. <RouterLink :to="{ name: 'mock' }">Go back to it</RouterLink>
      </p>
      <p v-else class="mock-line">
        No mock interviews yet. <RouterLink :to="{ name: 'mock' }">Try one against the clock</RouterLink>
      </p>
    </section>
  </div>
</template>

<style scoped>
.practice {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  gap: var(--space-7);
  align-items: start;
}

.revision-card {
  display: grid;
  gap: var(--space-3);
  justify-items: start;
}

.revision-card p {
  margin: 0;
}

.card-title {
  margin: 0;
  font-size: var(--font-size-lg);
}

.due-number {
  font-size: var(--font-size-2xl);
}

.interview-summary {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.interview-summary p {
  margin: 0;
}

.ratings-table {
  inline-size: 100%;
  border-collapse: collapse;
  background: var(--surface-raised);
}

.ratings-table th,
.ratings-table td {
  padding: var(--space-2) var(--space-3);
  border: var(--border);
  text-align: start;
}

.mock-line {
  color: var(--text-soft);
}

@media (max-width: 48rem) {
  .practice {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
