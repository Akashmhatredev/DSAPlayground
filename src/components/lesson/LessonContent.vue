<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import { modules } from '@/content/curriculum'
import { findLesson } from '@/content/lessons'
import { pickCode } from '@/content/schema'
import { lessonLocation } from '@/router/locations'
import CodeWalkthrough from './CodeWalkthrough.vue'
import ExerciseCard from './ExerciseCard.vue'
import InterviewQuestion from './InterviewQuestion.vue'
import LessonFigure from './LessonFigure.vue'
import ProseBlocks from './ProseBlocks.vue'
import RichText from './RichText.vue'
import { lessonSections } from './sections'

const props = defineProps({
  /** A lesson in the format described in src/content/schema.js. */
  lesson: { type: Object, required: true },
})

// Each section's title and number, by id, so the template can say `part.why`.
const part = Object.fromEntries(
  lessonSections.map((section, index) => [section.id, { ...section, number: String(index + 1).padStart(2, '0') }]),
)

const cases = computed(() => {
  const { best, average, worst } = props.lesson.complexity.time
  return [
    { name: 'Best case', text: best },
    { name: 'Typical case', text: average },
    { name: 'Worst case', text: worst },
  ]
})

// Where each "related" entry leads. A lesson leads to that lesson. A topic
// leads to its place on the curriculum map, whether or not it is built yet.
const related = computed(() =>
  props.lesson.related.map((entry) => {
    if (entry.lesson) {
      const target = findLesson(entry.lesson)
      return { key: entry.lesson, title: target?.title ?? entry.lesson, kind: 'Lesson', why: entry.why, to: lessonLocation(entry.lesson) }
    }
    const module = modules.find((candidate) => candidate.id === entry.module)
    return {
      key: entry.module,
      title: module?.title ?? entry.module,
      kind: 'Topic',
      why: entry.why,
      to: { name: 'learn', hash: `#topic-${entry.module}` },
      planned: !module || module.lessons.length === 0,
    }
  }),
)
</script>

<template>
  <div class="content">
    <!-- ------------------------------------------------------- New words -->
    <section :id="part['new-words'].id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part['new-words'].number }}</span>
        <h2 class="part-title">{{ part['new-words'].title }}</h2>
      </header>
      <p class="part-lead">The words this lesson teaches. Each one is explained again where it first appears.</p>
      <dl class="words">
        <div v-for="entry in lesson.terms" :key="entry.term" class="word">
          <dt class="word-term">{{ entry.term }}</dt>
          <dd class="word-meaning"><RichText :text="entry.meaning" /></dd>
        </div>
      </dl>
    </section>

    <!-- ---------------------------------------------------- Introduction -->
    <section :id="part.introduction.id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part.introduction.number }}</span>
        <h2 class="part-title">{{ part.introduction.title }}</h2>
      </header>
      <ProseBlocks :blocks="lesson.intro" />
    </section>

    <!-- ------------------------------------------------------------- Why -->
    <section :id="part.why.id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part.why.number }}</span>
        <h2 class="part-title">{{ part.why.title }}</h2>
      </header>
      <ProseBlocks :blocks="lesson.why" />
    </section>

    <!-- --------------------------------------------------------- Analogy -->
    <section :id="part['everyday-picture'].id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part['everyday-picture'].number }}</span>
        <h2 class="part-title">{{ part['everyday-picture'].title }}</h2>
      </header>
      <BaseCard class="analogy" tone="highlight" label="Think of it like this">
        <ProseBlocks :blocks="lesson.analogy" />
      </BaseCard>
    </section>

    <!-- -------------------------------------------- Beginner explanation -->
    <section :id="part['plain-words'].id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part['plain-words'].number }}</span>
        <h2 class="part-title">{{ part['plain-words'].title }}</h2>
      </header>
      <ProseBlocks :blocks="lesson.beginner" />
    </section>

    <!-- ------------------------------------------- Technical explanation -->
    <section :id="part['precise-version'].id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part['precise-version'].number }}</span>
        <h2 class="part-title">{{ part['precise-version'].title }}</h2>
      </header>
      <ProseBlocks :blocks="lesson.technical" />
    </section>

    <!-- ---------------------------------------------------- Illustration -->
    <section :id="part.picture.id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part.picture.number }}</span>
        <h2 class="part-title">{{ part.picture.title }}</h2>
      </header>
      <div class="figures">
        <LessonFigure v-for="entry in lesson.figures" :key="entry.figure" :figure="entry.figure" :caption="entry.caption" />
      </div>
    </section>

    <!-- ------------------------------------------------ Code walkthrough -->
    <section :id="part.code.id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part.code.number }}</span>
        <h2 class="part-title">{{ part.code.title }}</h2>
      </header>
      <CodeWalkthrough :walkthrough="lesson.walkthrough" />
    </section>

    <!-- ------------------------------------------------- Time complexity -->
    <section :id="part.time.id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part.time.number }}</span>
        <h2 class="part-title">{{ part.time.title }}</h2>
      </header>
      <p class="part-lead">
        How the amount of work grows as the input grows. Its proper name is <strong>time complexity</strong>.
      </p>
      <p class="cost-summary"><RichText :text="lesson.complexity.time.summary" /></p>
      <div class="scroll-x" tabindex="0" role="region" aria-label="Best, typical and worst case">
        <table class="cases">
          <caption class="sr-only">
            The work in the best, the typical and the worst case
          </caption>
          <tbody>
            <tr v-for="entry in cases" :key="entry.name">
              <th scope="row">{{ entry.name }}</th>
              <td><RichText :text="entry.text" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <ProseBlocks class="cost-why" :blocks="lesson.complexity.time.why" />
    </section>

    <!-- ------------------------------------------------ Space complexity -->
    <section :id="part.space.id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part.space.number }}</span>
        <h2 class="part-title">{{ part.space.title }}</h2>
      </header>
      <p class="part-lead">
        How much extra memory is needed while the work is being done. Its proper name is
        <strong>space complexity</strong>.
      </p>
      <p class="cost-summary"><RichText :text="lesson.complexity.space.summary" /></p>
      <ProseBlocks class="cost-why" :blocks="lesson.complexity.space.why" />
    </section>

    <!-- --------------------------------------------------- Pros and cons -->
    <section :id="part['good-and-bad'].id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part['good-and-bad'].number }}</span>
        <h2 class="part-title">{{ part['good-and-bad'].title }}</h2>
      </header>
      <div class="sides">
        <div class="side">
          <h3 class="side-title">Good points</h3>
          <ul class="side-list">
            <li v-for="(pro, index) in lesson.prosCons.pros" :key="index">
              <BaseIcon class="side-mark side-mark-good" name="check" size="sm" />
              <span><RichText :text="pro" /></span>
            </li>
          </ul>
        </div>
        <div class="side">
          <h3 class="side-title">Bad points</h3>
          <ul class="side-list">
            <li v-for="(con, index) in lesson.prosCons.cons" :key="index">
              <BaseIcon class="side-mark side-mark-bad" name="close" size="sm" />
              <span><RichText :text="con" /></span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- -------------------------------------------------------- Mistakes -->
    <section :id="part.mistakes.id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part.mistakes.number }}</span>
        <h2 class="part-title">{{ part.mistakes.title }}</h2>
      </header>
      <div class="mistakes">
        <BaseCallout v-for="mistake in lesson.mistakes" :key="mistake.title" kind="mistake" :title="mistake.title">
          <p><RichText :text="mistake.text" /></p>
          <div v-if="mistake.wrong || mistake.right" class="mistake-code">
            <CodeBlock v-if="mistake.wrong" :code="pickCode(mistake.wrong)" label="Goes wrong" />
            <CodeBlock v-if="mistake.right" :code="pickCode(mistake.right)" label="Works" />
          </div>
        </BaseCallout>
      </div>
    </section>

    <!-- ---------------------------------------------------- Applications -->
    <section :id="part.uses.id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part.uses.number }}</span>
        <h2 class="part-title">{{ part.uses.title }}</h2>
      </header>
      <ul class="uses">
        <li v-for="application in lesson.applications" :key="application.title" class="use">
          <h3 class="use-title">{{ application.title }}</h3>
          <p class="use-text"><RichText :text="application.text" /></p>
        </li>
      </ul>
    </section>

    <!-- ------------------------------------------------------- Interview -->
    <section :id="part.interview.id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part.interview.number }}</span>
        <h2 class="part-title">{{ part.interview.title }}</h2>
      </header>
      <p class="part-lead">
        Many programming jobs test these ideas in an interview, where you answer questions while someone listens. These
        are the kind of questions asked. Try each one before you open its answer.
      </p>
      <div class="questions">
        <InterviewQuestion
          v-for="(question, index) in lesson.interview"
          :key="question.id"
          :question="question"
          :number="index + 1"
        />
      </div>
    </section>

    <!-- ------------------------------------------------------- Exercises -->
    <section :id="part.practice.id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part.practice.number }}</span>
        <h2 class="part-title">{{ part.practice.title }}</h2>
      </header>
      <div class="exercises">
        <ExerciseCard
          v-for="(exercise, index) in lesson.exercises"
          :key="exercise.id"
          :exercise="exercise"
          :number="index + 1"
        />
      </div>
    </section>

    <!-- --------------------------------------------------------- Summary -->
    <section :id="part.summary.id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part.summary.number }}</span>
        <h2 class="part-title">{{ part.summary.title }}</h2>
      </header>
      <BaseCard class="summary" tone="ink" shadow="accent" label="Remember this">
        <ul class="summary-list">
          <li v-for="(point, index) in lesson.takeaways" :key="index"><RichText :text="point" /></li>
        </ul>
      </BaseCard>
    </section>

    <!-- --------------------------------------------------------- Related -->
    <section :id="part.related.id" class="part">
      <header class="part-head">
        <span class="part-number label" aria-hidden="true">{{ part.related.number }}</span>
        <h2 class="part-title">{{ part.related.title }}</h2>
      </header>
      <ul class="related">
        <li v-for="entry in related" :key="entry.key" class="related-item">
          <p class="related-top">
            <span class="label">{{ entry.kind }}</span>
            {{ ' ' }}
            <RouterLink class="related-link" :to="entry.to">{{ entry.title }}</RouterLink>
            {{ ' ' }}
            <BaseTag v-if="entry.planned">Not built yet</BaseTag>
          </p>
          <p class="related-why"><RichText :text="entry.why" /></p>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.content {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  min-inline-size: 0;
}

/* ------------------------------------------------------ Shared part head */

.part-head {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  margin-block-end: var(--space-5);
  padding-block-start: var(--space-4);
  border-block-start: var(--border-heavy);
}

.part-number {
  color: var(--text-accent);
}

.part-title {
  margin: 0;
  font-size: var(--font-size-xl);
}

.part-lead {
  max-inline-size: var(--measure);
  color: var(--text-soft);
}

/* ---------------------------------------------------------------- Words */

.words {
  display: grid;
  gap: var(--space-3);
  margin: 0;
}

.word {
  display: grid;
  grid-template-columns: minmax(0, 11rem) minmax(0, 1fr);
  gap: var(--space-1) var(--space-4);
  padding-block-end: var(--space-3);
  border-block-end: var(--border-dashed);
}

.word-term {
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-black);
  line-height: var(--leading-heading);
}

.word-meaning {
  margin: 0;
}

/* -------------------------------------------------------------- Analogy */

.analogy {
  rotate: var(--tilt-right);
}

/* -------------------------------------------------------------- Figures */

.figures {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-6);
}

/* ----------------------------------------------------------------- Cost */

.cost-summary {
  max-inline-size: var(--measure);
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
  line-height: var(--leading-heading);
}

.cases {
  min-inline-size: 26rem;
  margin-block-end: var(--space-5);
}

.cases th {
  inline-size: 9rem;
}

.cost-why {
  margin-block-start: var(--space-4);
}

/* -------------------------------------------------------- Pros and cons */

.sides {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-6);
}

.side-title {
  margin-block-end: var(--space-3);
  font-size: var(--font-size-md);
}

.side-list,
.uses,
.related,
.summary-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.side-list li {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--space-3);
  align-items: start;
  margin: 0 0 var(--space-3);
}

.side-mark {
  margin-block-start: var(--space-1);
}

.side-mark-good {
  color: var(--text-success);
}

.side-mark-bad {
  color: var(--text-danger);
}

/* ------------------------------------------------------------- Mistakes */

.mistakes {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
}

.mistake-code {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
  gap: var(--space-4);
  margin-block-start: var(--space-4);
}

.mistake-code > * {
  min-inline-size: 0;
}

/* ----------------------------------------------------------------- Uses */

.uses {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(16rem, 100%), 1fr));
  gap: var(--space-5);
}

.use {
  margin: 0;
  padding: var(--space-4);
  border: var(--border);
  box-shadow: var(--shadow-sm);
  background: var(--surface-raised);
}

.use-title {
  margin-block-end: var(--space-2);
  font-size: var(--font-size-md);
}

.use-text {
  margin: 0;
}

/* ------------------------------------------- Interview and exercises */

.questions {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-6);
}

.exercises {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-7);
}

/* -------------------------------------------------------------- Summary */

.summary-list li {
  position: relative;
  margin: 0 0 var(--space-3);
  padding-inline-start: var(--space-5);
}

.summary-list li::before {
  content: '';
  position: absolute;
  inset-block-start: 0.6em;
  inset-inline-start: 0;
  inline-size: var(--space-3);
  block-size: var(--border-base);
  background: var(--accent);
}

/* -------------------------------------------------------------- Related */

.related {
  display: grid;
  gap: var(--space-4);
}

.related-item {
  margin: 0;
  padding-block-end: var(--space-4);
  border-block-end: var(--border-dashed);
}

.related-top {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-2) var(--space-3);
  margin: 0 0 var(--space-1);
}

.related-link {
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
}

.related-why {
  margin: 0;
}

/* ------------------------------------------------------------ Small screens */

@media (max-width: 40rem) {
  .word {
    grid-template-columns: minmax(0, 1fr);
  }

  .sides {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
