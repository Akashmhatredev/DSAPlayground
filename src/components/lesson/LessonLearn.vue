<script setup>
import { computed } from 'vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import { pickCode } from '@/content/schema'
import LessonVisualizer from '@/visualizers/LessonVisualizer.vue'
import CodeWalkthrough from './CodeWalkthrough.vue'
import LessonFigure from './LessonFigure.vue'
import LessonPart from './LessonPart.vue'
import ProseBlocks from './ProseBlocks.vue'
import RichText from './RichText.vue'
import { partsOf } from './sections'

// The Learn phase: every part of a lesson that is read, and the animated
// demonstration, in teaching order.
const props = defineProps({
  /** A lesson in the format described in src/content/schema.js. */
  lesson: { type: Object, required: true },
})

const part = partsOf('learn')

const cases = computed(() => {
  const { best, average, worst } = props.lesson.complexity.time
  return [
    { name: 'Best case', text: best },
    { name: 'Typical case', text: average },
    { name: 'Worst case', text: worst },
  ]
})
</script>

<template>
  <div class="content">
    <LessonPart :part="part['new-words']">
      <template #lead>The words this lesson teaches. Each one is explained again where it first appears.</template>
      <dl class="words">
        <div v-for="entry in lesson.terms" :key="entry.term" class="word">
          <dt class="word-term">{{ entry.term }}</dt>
          <dd class="word-meaning"><RichText :text="entry.meaning" /></dd>
        </div>
      </dl>
    </LessonPart>

    <LessonPart :part="part.introduction">
      <ProseBlocks :blocks="lesson.intro" />
    </LessonPart>

    <LessonPart :part="part.why">
      <ProseBlocks :blocks="lesson.why" />
    </LessonPart>

    <LessonPart :part="part['everyday-picture']">
      <BaseCard class="analogy" tone="highlight" label="Think of it like this">
        <ProseBlocks :blocks="lesson.analogy" />
      </BaseCard>
    </LessonPart>

    <LessonPart :part="part['plain-words']">
      <ProseBlocks :blocks="lesson.beginner" />
    </LessonPart>

    <LessonPart :part="part['precise-version']">
      <ProseBlocks :blocks="lesson.technical" />
    </LessonPart>

    <LessonPart :part="part.picture">
      <div class="figures">
        <LessonFigure v-for="entry in lesson.figures" :key="entry.figure" :figure="entry.figure" :caption="entry.caption" />
      </div>
    </LessonPart>

    <LessonPart :part="part['watch-it-run']">
      <template #lead><RichText :text="lesson.demo.intro" /></template>
      <LessonVisualizer :visualizer="lesson.demo.visualizer" :input="lesson.demo.input" />
    </LessonPart>

    <LessonPart :part="part.code">
      <CodeWalkthrough :walkthrough="lesson.walkthrough" />
    </LessonPart>

    <LessonPart :part="part.time">
      <template #lead>
        How the amount of work grows as the input grows. Its proper name is <strong>time complexity</strong>.
      </template>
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
    </LessonPart>

    <LessonPart :part="part.space">
      <template #lead>
        How much extra memory is needed while the work is being done. Its proper name is
        <strong>space complexity</strong>.
      </template>
      <p class="cost-summary"><RichText :text="lesson.complexity.space.summary" /></p>
      <ProseBlocks class="cost-why" :blocks="lesson.complexity.space.why" />
    </LessonPart>

    <LessonPart :part="part['good-and-bad']">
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
    </LessonPart>

    <LessonPart :part="part.mistakes">
      <div class="mistakes">
        <BaseCallout v-for="mistake in lesson.mistakes" :key="mistake.title" kind="mistake" :title="mistake.title">
          <p><RichText :text="mistake.text" /></p>
          <div v-if="mistake.wrong || mistake.right" class="mistake-code">
            <CodeBlock v-if="mistake.wrong" :code="pickCode(mistake.wrong)" label="Goes wrong" />
            <CodeBlock v-if="mistake.right" :code="pickCode(mistake.right)" label="Works" />
          </div>
        </BaseCallout>
      </div>
    </LessonPart>

    <LessonPart :part="part.uses">
      <ul class="uses">
        <li v-for="application in lesson.applications" :key="application.title" class="use">
          <h3 class="use-title">{{ application.title }}</h3>
          <p class="use-text"><RichText :text="application.text" /></p>
        </li>
      </ul>
    </LessonPart>

    <LessonPart :part="part.summary">
      <BaseCard class="summary" tone="ink" shadow="accent" label="Remember this">
        <ul class="summary-list">
          <li v-for="(point, index) in lesson.takeaways" :key="index"><RichText :text="point" /></li>
        </ul>
      </BaseCard>
    </LessonPart>
  </div>
</template>

<style scoped>
.content {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  min-inline-size: 0;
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
