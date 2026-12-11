<script setup>
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import ContinueCard from '@/components/dashboard/ContinueCard.vue'
import LessonList from '@/components/dashboard/LessonList.vue'
import LessonRef from '@/components/dashboard/LessonRef.vue'
import ResetProgress from '@/components/dashboard/ResetProgress.vue'
import StreakCard from '@/components/dashboard/StreakCard.vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import { curriculumTotals } from '@/content/curriculum'
import { useProgressStore } from '@/stores/progress'
import { dayKey, describeDay } from '@/utils/days'
import { WEAK_TOPIC_THRESHOLD } from '@/utils/progress'
import { count } from '@/utils/words'

const progress = useProgressStore()
const curriculum = curriculumTotals()

// A tab left open overnight must not go on calling yesterday "today".
function onVisible() {
  if (document.visibilityState === 'visible') progress.refreshToday()
}

onMounted(() => {
  progress.refreshToday()
  document.addEventListener('visibilitychange', onVisible)
})
onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisible))

const totals = computed(() => progress.lessonTotals)

/** A recorded time as a day in words: "today", "yesterday", "7 Dec". */
const when = (time) => describeDay(dayKey(time), progress.today)

const recent = computed(() =>
  progress.recentLessons.map((lesson) => ({ ...lesson, note: `opened ${when(lesson.lastVisitedAt)}` })),
)
const bookmarks = computed(() =>
  progress.bookmarkedLessons.map((lesson) => ({ ...lesson, note: `bookmarked ${when(lesson.bookmarkedAt)}` })),
)

const scoreText = (score) => `${score.correct} of ${score.total} (${score.percent}%)`
const quizCount = (number) => count(number, 'quiz', 'quizzes')
</script>

<template>
  <div class="dashboard">
    <header class="container">
      <BaseTag class="tilt-left" tone="cobalt">Kept on this device</BaseTag>
      <h1 class="display dashboard-title">Dashboard</h1>
      <p class="lead prose">
        A record of what you have done here: the lessons you finished, your quiz scores and the
        days you showed up. Every number is counted from your own activity. Nothing is made up, and
        nothing leaves this device.
      </p>
    </header>

    <div v-if="!progress.canSave || progress.loadFailed || curriculum.lessons === 0" class="container notices stack">
      <BaseCallout v-if="!progress.canSave" kind="warning" title="Your progress cannot be saved on this device">
        <p>
          This browser is not letting the site store anything. That happens in some private windows,
          and when storage is full or switched off. Everything still works, but what you do will be
          forgotten when you close this tab.
        </p>
      </BaseCallout>

      <BaseCallout v-if="progress.loadFailed" kind="warning" title="Your saved progress could not be read">
        <p>
          The progress stored on this device was damaged, or was saved by a newer version of this
          site, so it was not loaded. You are starting from zero here, and the next thing you record
          will replace what was stored. You can also clear it away now under
          <a href="#start-over">Start over</a>.
        </p>
      </BaseCallout>

      <BaseCallout v-if="curriculum.lessons === 0" kind="note" title="Why everything says zero">
        <p>
          No lessons have been built yet, so there is nothing to finish and nothing to count. This
          page is ready and fills in by itself once the first lessons arrive. Until then, the
          <RouterLink :to="{ name: 'learn' }">curriculum map</RouterLink> shows what is coming.
        </p>
      </BaseCallout>
    </div>

    <!-- ------------------------------------------------ Continue and streak -->
    <div class="container top">
      <ContinueCard class="top-continue" :next="progress.continueWith" />
      <StreakCard class="top-streak" :streak="progress.streak" :activity="progress.activity" :today="progress.today" />
    </div>

    <!-- ------------------------------------------------------------ Lessons -->
    <section id="lessons" class="container" aria-labelledby="lessons-title">
      <header class="block-head">
        <h2 id="lessons-title">Lessons</h2>
        <p class="prose">
          Counted only against lessons that exist. A topic that has no lessons yet is left out, so
          it can never make your progress look smaller than it is.
        </p>
      </header>

      <div class="split split-reverse lessons-body">
        <div class="tally">
          <p class="tally-line">
            <span class="tally-number display">{{ totals.completed }}</span>
            {{ ' ' }}
            <span class="tally-words">
              {{ totals.total > 0 ? `of ${count(totals.total, 'lesson')} finished` : 'lessons finished' }}
            </span>
          </p>
          <ProgressBar
            v-if="totals.total > 0"
            label="All lessons"
            :value="totals.completed"
            :max="totals.total"
            :value-text="`${totals.completed} of ${totals.total}`"
          />
          <p v-else class="tally-none">There are no lessons to finish yet.</p>
          <ul class="facts">
            <li>{{ count(totals.opened, 'lesson') }} opened</li>
            <li>{{ count(progress.exerciseTotals.completed, 'exercise') }} solved</li>
          </ul>
        </div>

        <div class="topics">
          <h3 class="topics-title">Topic by topic</h3>
          <ul v-if="progress.moduleProgress.length > 0" class="topic-list">
            <li v-for="module in progress.moduleProgress" :key="module.id" class="topic">
              <ProgressBar
                :label="module.title"
                :value="module.completed"
                :max="module.total"
                :value-text="`${module.completed} of ${module.total}`"
                :tone="module.completed === module.total ? 'success' : 'accent'"
              />
            </li>
          </ul>
          <EmptyState v-else>
            <p>
              No topic has lessons yet. Each topic gets its own bar here as soon as its first lesson
              exists.
            </p>
            <template #action>
              <RouterLink :to="{ name: 'learn' }">See the topics on the curriculum map</RouterLink>
            </template>
          </EmptyState>
          <p class="topics-built mono">
            {{ curriculum.builtModules }} of {{ curriculum.modules }} topics have lessons so far.
          </p>
        </div>
      </div>
    </section>

    <!-- ------------------------------------------ Recently opened, bookmarks -->
    <div class="band">
      <div class="container lately">
        <section aria-labelledby="recent-title">
          <h2 id="recent-title" class="lately-title">Recently opened</h2>
          <LessonList v-if="recent.length > 0" :items="recent" />
          <EmptyState v-else>
            <p>The lessons you open will be listed here, the most recent first.</p>
          </EmptyState>
        </section>

        <section aria-labelledby="bookmarks-title">
          <h2 id="bookmarks-title" class="lately-title">Bookmarks</h2>
          <LessonList v-if="bookmarks.length > 0" :items="bookmarks" />
          <EmptyState v-else>
            <p>
              A bookmark marks a lesson you want to come back to. The lessons you bookmark will be
              kept here.
            </p>
          </EmptyState>
        </section>
      </div>
    </div>

    <!-- ------------------------------------------------------------ Quizzes -->
    <section id="quizzes" class="container" aria-labelledby="quizzes-title">
      <header class="block-head block-head-plain">
        <h2 id="quizzes-title">Quiz scores</h2>
        <p v-if="progress.quizSummary.taken > 0" class="prose quiz-summary">
          {{ quizCount(progress.quizSummary.taken) }} taken,
          {{ count(progress.quizSummary.attempts, 'try', 'tries') }} in all. Your best scores average
          {{ progress.quizSummary.averageBest }}%.
        </p>
        <p v-else class="prose">Each lesson ends with a short quiz. Your latest and your best score are kept.</p>
      </header>

      <div class="split quiz-body">
        <div>
          <div
            v-if="progress.quizResults.length > 0"
            class="scroll-x"
            tabindex="0"
            role="region"
            aria-label="Quiz scores table"
          >
            <table class="quiz-table">
              <caption class="sr-only">
                Your latest and best score in each lesson's quiz, most recently taken first
              </caption>
              <thead>
                <tr>
                  <th scope="col">Lesson</th>
                  <th scope="col">Latest</th>
                  <th scope="col">Best</th>
                  <th scope="col">Tries</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="result in progress.quizResults" :key="result.lesson.id">
                  <td>
                    <div class="quiz-name">
                      <LessonRef class="quiz-lesson" :lesson="result.lesson" />
                      {{ ' ' }}
                      <span class="quiz-topic mono">{{ result.lesson.moduleTitle }}</span>
                    </div>
                  </td>
                  <td>{{ scoreText(result.last) }}</td>
                  <td>{{ scoreText(result.best) }}</td>
                  <td>{{ result.attempts }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <EmptyState v-else>
            <p>
              No quiz taken yet. Your latest and best score for each lesson's quiz will be listed
              here.
            </p>
          </EmptyState>
        </div>

        <BaseCard class="weak tilt-right" tone="highlight" :label="`Below ${WEAK_TOPIC_THRESHOLD}%`">
          <h3 class="weak-title">Topics to practise</h3>
          <p>
            A topic is listed here when your latest quiz scores in it average below
            {{ WEAK_TOPIC_THRESHOLD }}%.
          </p>
          <ul v-if="progress.weakTopics.length > 0" class="weak-list">
            <li v-for="topic in progress.weakTopics" :key="topic.id" class="weak-topic">
              <strong>{{ topic.title }}</strong>
              {{ ' ' }}
              <span class="mono">{{ topic.percent }}% across {{ quizCount(topic.quizzes) }}</span>
            </li>
          </ul>
          <p v-else-if="progress.quizSummary.taken === 0" class="weak-none">
            There is nothing to go on until you take a quiz.
          </p>
          <p v-else class="weak-none">
            None right now. Your latest scores average {{ WEAK_TOPIC_THRESHOLD }}% or more in every
            topic you have been quizzed on.
          </p>
        </BaseCard>
      </div>
    </section>

    <!-- --------------------------------------------------------- Start over -->
    <ResetProgress class="container" />
  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.dashboard-title {
  margin-block: var(--space-4) var(--space-5);
}

.notices {
  --stack-gap: var(--space-5);
}

/* ------------------------------------------------------ Continue and streak */

.top {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 3fr);
  gap: var(--space-7);
  align-items: start;
}

.top-continue {
  rotate: var(--tilt-left);
}

/* The streak card hangs lower than the card beside it, off the grid line. */
.top-streak {
  margin-block-start: var(--space-7);
}

/* ------------------------------------------------------------ Shared heads */

.block-head {
  margin-block-end: var(--space-6);
  padding-block-start: var(--space-5);
  border-block-start: var(--border-heavy);
}

.block-head h2 {
  margin-block-end: var(--space-2);
}

.block-head p {
  margin: 0;
}

/* Straight after the ruled band, a second rule would be one line too many. */
.block-head-plain {
  padding-block-start: 0;
  border-block-start: 0;
}

/* ------------------------------------------------------------------ Lessons */

.lessons-body {
  --split-gap: var(--space-7);
}

.tally-line {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-1) var(--space-4);
  margin: 0 0 var(--space-5);
}

.tally-number {
  color: var(--text-accent);
}

.tally-words {
  font-family: var(--font-display);
  font-size: var(--font-size-lg);
  font-weight: var(--weight-black);
  line-height: var(--leading-heading);
}

.tally-none {
  margin: 0;
}

.facts,
.topic-list,
.weak-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.facts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-5);
  margin-block-start: var(--space-5);
  padding-block-start: var(--space-3);
  border-block-start: var(--border-dashed);
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
}

.facts li {
  margin: 0;
}

.topics-title {
  margin-block-end: var(--space-4);
}

.topic-list {
  display: grid;
  gap: var(--space-5);
}

.topic {
  margin: 0;
}

.topics-built {
  margin: var(--space-4) 0 0;
  color: var(--text-soft);
}

/* ------------------------------------------- Recently opened and bookmarks */

/* A full-width band of sunk paper, ruled off above and below. */
.band {
  padding-block: var(--space-8);
  border-block: var(--border-heavy);
  background: var(--surface-sunk);
}

.lately {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 4fr);
  gap: var(--space-7);
  align-items: start;
}

.lately-title {
  font-size: var(--font-size-xl);
}

/* ------------------------------------------------------------------ Quizzes */

.quiz-body {
  --split-gap: var(--space-7);
}

/*
 * On a narrow screen the table scrolls sideways inside its region instead of
 * squeezing a lesson's name into a column one word wide.
 */
.quiz-table {
  min-inline-size: 30rem;
}

.quiz-table td:not(:first-child) {
  white-space: nowrap;
}

.quiz-name {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
}

.quiz-lesson {
  font-weight: var(--weight-bold);
}

.quiz-topic {
  color: var(--text-soft);
}

.weak-title {
  font-size: var(--font-size-lg);
}

.weak-list {
  display: grid;
  gap: var(--space-3);
}

.weak-topic {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-1) var(--space-3);
  margin: 0;
  padding-block-start: var(--space-3);
  border-block-start: var(--border-dashed);
}

.weak-none {
  margin: 0;
  font-weight: var(--weight-bold);
}

/* ------------------------------------------------------------ Small screens */

@media (max-width: 52rem) {
  .top,
  .lately {
    grid-template-columns: minmax(0, 1fr);
  }

  .top-streak {
    margin-block-start: 0;
  }
}

@media (max-width: 40rem) {
  .dashboard {
    gap: var(--space-7);
  }

  .band {
    padding-block: var(--space-7);
  }
}
</style>
