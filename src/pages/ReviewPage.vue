<script setup>
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import WeakTopics from '@/components/review/WeakTopics.vue'
import QuizPanel from '@/components/quiz/QuizPanel.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { loadLesson } from '@/content/lessons'
import { INTERVALS, REVIEW_SIZE, reviewQuestions } from '@/revision/schedule'
import { lessonLocation } from '@/router/locations'
import { useProgressStore } from '@/stores/progress'
import { useRevisionStore } from '@/stores/revision'
import { daysBetween, describeDay, formatDay } from '@/utils/days'
import { count } from '@/utils/words'

// Revision: the lessons due today on the spaced schedule, a short review of
// each, and the topics the learner's own results say need practice. The
// lesson being reviewed is in the address (?lesson=…), so a reload keeps it.
const route = useRoute()
const router = useRouter()
const progress = useProgressStore()
const revision = useRevisionStore()

progress.refreshToday()
const today = computed(() => progress.today)
const when = (day) => describeDay(day, today.value)
const dayText = (day) => {
  const gap = daysBetween(today.value, day)
  if (gap <= 0) return 'today'
  if (gap === 1) return 'tomorrow'
  if (gap > 1 && gap < 7) return `in ${gap} days`
  return formatDay(day, today.value)
}

// ------------------------------------------------------------- a review

const reviewing = computed(() => {
  const id = typeof route.query.lesson === 'string' ? route.query.lesson : null
  return id ? revision.itemOf(id) : null
})
const lesson = ref(null)
const questions = ref([])
const loadState = ref('idle')
const result = ref(null)
const resultNote = useTemplateRef('resultNote')

watch(
  () => reviewing.value?.lesson.id,
  async (id) => {
    result.value = null
    lesson.value = null
    questions.value = []
    if (!id) return
    loadState.value = 'loading'
    try {
      lesson.value = await loadLesson(id)
      loadState.value = lesson.value ? 'ready' : 'failed'
    } catch {
      loadState.value = 'failed'
    }
    // Chosen once, from the lesson, the day and how many reviews were done, so a
    // reload shows the same ones; recording this review does not change them.
    if (lesson.value && reviewing.value) {
      questions.value = reviewQuestions(lesson.value.quiz, `${lesson.value.id}:${reviewing.value.reviews}:${today.value}`)
    }
  },
  { immediate: true },
)

async function finished(score) {
  const before = reviewing.value
  revision.recordReview(before.lesson.id, score)
  const after = revision.itemOf(before.lesson.id)
  result.value = { passed: score.correct === score.total, box: after.box, due: after.due }
  await nextTick()
  resultNote.value?.focus()
}

const startReview = (id) => router.push({ query: { lesson: id } })
const stopReview = () => router.push({ query: {} })
const nextDue = computed(() => revision.due.find((item) => item.lesson.id !== reviewing.value?.lesson.id) ?? null)
</script>

<template>
  <div class="container revision">
    <header class="split revision-intro">
      <div>
        <BaseTag class="tilt-left" tone="cobalt">Remember it for longer</BaseTag>
        <h1 class="display revision-title">Revision</h1>
        <p class="lead prose">
          A lesson joins this queue when you first take its quiz. It comes back for a short review of {{ REVIEW_SIZE }}
          questions the next day, then after longer and longer gaps while you keep getting them right:
          {{ INTERVALS.join(', ') }} days. A wrong answer sends it back to the start.
        </p>
      </div>
      <BaseCallout kind="note" title="Why spaced reviews">
        <p>
          Remembering something just before you would forget it makes it stick for longer than reading it again
          straight away. The gaps grow because each review you get right says the idea is holding.
        </p>
      </BaseCallout>
    </header>

    <BaseCallout v-if="!revision.canSave" kind="warning" title="Your reviews cannot be saved on this device">
      <p>This browser is not letting the site store anything, so your reviews will be forgotten when you close this tab.</p>
    </BaseCallout>

    <!-- ------------------------------------------------------ A review -->
    <section v-if="reviewing" class="review-now" aria-labelledby="review-title">
      <header class="review-head">
        <h2 id="review-title">Reviewing: {{ reviewing.lesson.title }}</h2>
        <p class="review-place">{{ reviewing.lesson.moduleTitle }} · {{ count(reviewing.reviews, 'review') }} so far · box {{ reviewing.box + 1 }} of {{ INTERVALS.length }}</p>
      </header>

      <p v-if="loadState === 'loading'" role="status">Fetching the lesson’s questions…</p>
      <BaseCallout v-else-if="loadState === 'failed'" kind="warning" title="The questions could not be fetched">
        <p>Check your connection, then try again.</p>
      </BaseCallout>
      <QuizPanel v-else-if="questions.length > 0" :key="reviewing.lesson.id" :lesson-id="reviewing.lesson.id" :questions="questions" review @finished="finished" />

      <div v-if="result" ref="resultNote" class="review-result" tabindex="-1" role="status">
        <p v-if="result.passed">
          All right, so this lesson moves on to box {{ result.box + 1 }}. It is due again {{ dayText(result.due) }}.
        </p>
        <p v-else>
          Something was missed, so this lesson goes back to the first box and is due again {{ dayText(result.due) }}. Look
          back at <RouterLink :to="lessonLocation(reviewing.lesson.id)">the lesson</RouterLink> before then.
        </p>
        <div class="cluster">
          <BaseButton v-if="nextDue" variant="primary" @click="startReview(nextDue.lesson.id)">
            Review the next one: {{ nextDue.lesson.title }}
            <BaseIcon name="arrow-right" size="sm" />
          </BaseButton>
          <BaseButton @click="stopReview">Back to the queue</BaseButton>
        </div>
      </div>
      <BaseButton v-else variant="ghost" size="sm" @click="stopReview">Stop and go back to the queue</BaseButton>
    </section>

    <template v-else>
      <!-- -------------------------------------------------- Due today -->
      <section class="queue" aria-labelledby="due-title">
        <h2 id="due-title">Due today</h2>
        <ul v-if="revision.due.length > 0" class="queue-list">
          <li v-for="item in revision.due" :key="item.lesson.id" class="queue-item">
            <div class="queue-text">
              <RouterLink class="queue-lesson" :to="lessonLocation(item.lesson.id)">{{ item.lesson.title }}</RouterLink>
              <span class="queue-meta">
                {{ item.lesson.moduleTitle }} · {{ item.due === today ? 'due today' : `due since ${when(item.due)}` }} ·
                {{ item.reviews === 0 ? 'first review' : `box ${item.box + 1}` }}
              </span>
            </div>
            <BaseButton size="sm" variant="primary" @click="startReview(item.lesson.id)">Review it</BaseButton>
          </li>
        </ul>
        <EmptyState v-else :label="revision.queue.length === 0 ? 'Nothing in the queue' : 'Nothing due'">
          <p v-if="revision.queue.length === 0">
            Take a lesson’s quiz and that lesson joins the queue, due for its first review the next day.
          </p>
          <p v-else>Nothing is due today. The next review is {{ dayText(revision.upcoming[0].due) }}.</p>
          <template v-if="revision.queue.length === 0" #action>
            <RouterLink :to="{ name: 'learn' }">Choose a lesson</RouterLink>
          </template>
        </EmptyState>
      </section>

      <!-- ------------------------------------------------- Coming up -->
      <section v-if="revision.upcoming.length > 0" class="queue" aria-labelledby="upcoming-title">
        <h2 id="upcoming-title">Coming up</h2>
        <div class="scroll-x" tabindex="0" role="region" aria-label="Lessons coming up for review">
          <table class="queue-table">
            <caption class="sr-only">The lessons in the queue that are not due yet, soonest first</caption>
            <thead>
              <tr>
                <th scope="col">Lesson</th>
                <th scope="col">Due</th>
                <th scope="col">Box</th>
                <th scope="col">Reviews</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in revision.upcoming" :key="item.lesson.id">
                <td><RouterLink :to="lessonLocation(item.lesson.id)">{{ item.lesson.title }}</RouterLink></td>
                <td>{{ dayText(item.due) }}</td>
                <td>{{ item.box + 1 }} of {{ INTERVALS.length }}</td>
                <td>{{ item.reviews }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- ----------------------------------------------- Weak topics -->
      <WeakTopics />
    </template>
  </div>
</template>

<style scoped>
.revision {
  display: flex;
  flex-direction: column;
  gap: var(--space-7);
}

.revision-title {
  margin-block: var(--space-4) var(--space-5);
}

.review-now,
.queue {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.review-now :deep(.button) {
  justify-self: start;
}

.review-head h2,
.queue h2,
.review-place {
  margin: 0;
}

.review-place {
  color: var(--text-soft);
}

.review-result {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
  border: var(--border-heavy);
  background: var(--highlight);
}

.review-result p {
  margin: 0;
}

.queue-list {
  display: grid;
  margin: 0;
  padding: 0;
  border: var(--border);
  background: var(--surface-raised);
  list-style: none;
}

.queue-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
}

.queue-item + .queue-item {
  border-block-start: var(--border-dashed);
}

.queue-text {
  display: grid;
  gap: var(--space-1);
}

.queue-lesson {
  font-family: var(--font-display);
  font-weight: var(--weight-bold);
}

.queue-meta {
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.queue-table {
  inline-size: 100%;
  border-collapse: collapse;
  background: var(--surface-raised);
}

.queue-table th,
.queue-table td {
  padding: var(--space-2) var(--space-3);
  border: var(--border);
  text-align: start;
}
</style>
