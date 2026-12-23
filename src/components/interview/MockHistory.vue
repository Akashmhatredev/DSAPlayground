<script setup>
// Past mock interviews: a table of every one kept, and, once there are two or
// more, a chart of the scores over time. Both come from the saved reports only.
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import LineChart from '@/components/charts/LineChart.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { topicTitle } from '@/interview/bank'
import { END_REASONS_TEXT, clockText, setupTitle } from '@/interview/mock'
import { dayKey, describeDay } from '@/utils/days'
import { count } from '@/utils/words'

const props = defineProps({
  /** The reports, newest first. */
  reports: { type: Array, required: true },
})

const today = dayKey(Date.now())
const when = (report) => describeDay(dayKey(report.endedAt), today)

const oldestFirst = computed(() => [...props.reports].reverse())
const series = computed(() => [
  {
    id: 'score',
    label: 'Score',
    color: '--chart-1',
    kind: oldestFirst.value.length < 3 ? 'dots' : 'line',
    points: oldestFirst.value.map((report, index) => ({ x: index + 1, y: report.score.percent })),
  },
])
const description = computed(
  () =>
    `Your score in each of your ${oldestFirst.value.length} mock interviews, oldest first: ${oldestFirst.value.map((report) => `${report.score.percent}%`).join(', ')}.`,
)
</script>

<template>
  <section class="history" aria-labelledby="history-title">
    <h2 id="history-title" class="history-title">Your past mock interviews</h2>

    <EmptyState v-if="reports.length === 0" label="None yet">
      <p>Each mock interview you finish is kept here with its report, the newest first.</p>
    </EmptyState>

    <template v-else>
      <figure v-if="reports.length >= 2" class="history-chart">
        <LineChart
          :series="series"
          :x-domain="[1, oldestFirst.length]"
          :y-max="100"
          x-label="Mock interview, oldest first"
          y-label="Score (%)"
          :description="description"
          :end-labels="false"
          :legend="false"
          :format-value="(value) => `${Math.round(value)}%`"
        />
        <figcaption class="history-caption">Your scores, from your own past interviews only. The table below has every number.</figcaption>
      </figure>

      <div class="scroll-x" tabindex="0" role="region" aria-label="Past mock interviews table">
        <table class="history-table">
          <caption class="sr-only">Every mock interview kept on this device, newest first</caption>
          <thead>
            <tr>
              <th scope="col">When</th>
              <th scope="col">Interview</th>
              <th scope="col">Questions</th>
              <th scope="col">Score</th>
              <th scope="col">Time used</th>
              <th scope="col">Ended</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="report in reports" :key="report.id">
              <td>
                <RouterLink :to="{ name: 'mock-report', params: { reportId: report.id } }">{{ when(report) }}</RouterLink>
              </td>
              <td>{{ setupTitle(report.setup, topicTitle) }}</td>
              <td>{{ report.questions.length }}</td>
              <td>{{ report.score.percent }}%</td>
              <td class="mono">{{ clockText(report.usedMs) }} of {{ report.limitMs / 60000 }}:00</td>
              <td>{{ END_REASONS_TEXT[report.endReason] }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="history-note">{{ count(reports.length, 'interview') }} kept. Open one for its full report.</p>
    </template>
  </section>
</template>

<style scoped>
.history {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.history-title {
  margin: 0;
  font-size: var(--font-size-xl);
}

.history-chart {
  margin: 0;
}

.history-caption,
.history-note {
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.history-table {
  inline-size: 100%;
  border-collapse: collapse;
  background: var(--surface-raised);
}

.history-table th,
.history-table td {
  padding: var(--space-2) var(--space-3);
  border: var(--border);
  text-align: start;
}
</style>
