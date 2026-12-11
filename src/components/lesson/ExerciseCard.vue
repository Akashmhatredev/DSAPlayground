<script setup>
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import RevealBox from '@/components/ui/RevealBox.vue'
import { pickCode } from '@/content/schema'
import ProseBlocks from './ProseBlocks.vue'
import RichText from './RichText.vue'

defineProps({
  /** An exercise in the lesson format. See schema.js. */
  exercise: { type: Object, required: true },
  /** Its number within the lesson, starting at 1. */
  number: { type: Number, required: true },
})

const kinds = { steps: 'On paper', program: 'Write a program', function: 'Write a function' }
</script>

<template>
  <BaseCard as="article" class="exercise" :label="`Exercise ${number}`">
    <header class="exercise-head">
      <h3 class="exercise-title">{{ exercise.title }}</h3>
      <p class="cluster exercise-tags">
        <BaseTag tone="ink">{{ kinds[exercise.kind] }}</BaseTag>
        <BaseTag>{{ exercise.level }}</BaseTag>
      </p>
    </header>

    <ProseBlocks :blocks="exercise.prompt" />

    <div v-if="exercise.examples.length > 0" class="scroll-x" tabindex="0" role="region" :aria-label="`Examples for ${exercise.title}`">
      <table class="exercise-examples">
        <caption class="sr-only">
          Examples
        </caption>
        <thead>
          <tr>
            <th scope="col">Given</th>
            <th scope="col">Expected</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(example, index) in exercise.examples" :key="index">
            <td>
              <code>{{ example.input }}</code>
            </td>
            <td>
              <code>{{ example.output }}</code>
              {{ ' ' }}
              <span v-if="example.note" class="exercise-note"><RichText :text="example.note" /></span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="exercise.constraints.length > 0">
      <h4 class="exercise-sub label">Rules</h4>
      <ul class="exercise-list">
        <li v-for="(constraint, index) in exercise.constraints" :key="index"><RichText :text="constraint" /></li>
      </ul>
    </div>

    <CodeBlock v-if="exercise.starter" :code="pickCode(exercise.starter)" label="Start from this" />

    <!-- Honest about what this page cannot do yet. -->
    <p v-if="exercise.kind !== 'steps'" class="exercise-building">
      <BaseTag tone="warning">Being built</BaseTag>
      {{ ' ' }}
      <span>
        You cannot run code on this page yet. Work it out on paper, then compare your answer with the solution below.
      </span>
    </p>

    <RevealBox summary="Show hints">
      <ol class="exercise-list">
        <li v-for="(hint, index) in exercise.hints" :key="index"><RichText :text="hint" /></li>
      </ol>
    </RevealBox>

    <RevealBox :summary="exercise.solutions.length === 1 ? 'Show the solution' : `Show the ${exercise.solutions.length} solutions`">
      <div v-for="(solution, index) in exercise.solutions" :key="index" class="solution">
        <h4 class="solution-title">{{ solution.title }}</h4>

        <ol v-if="solution.steps" class="exercise-list">
          <li v-for="(step, position) in solution.steps" :key="position"><RichText :text="step" /></li>
        </ol>
        <CodeBlock v-if="solution.code" :code="pickCode(solution.code)" label="Solution" />

        <p class="solution-why"><RichText :text="solution.explanation" /></p>

        <dl class="solution-cost">
          <div>
            <dt class="label">Time</dt>
            <dd><RichText :text="solution.complexity.time" /></dd>
          </div>
          <div>
            <dt class="label">Space</dt>
            <dd><RichText :text="solution.complexity.space" /></dd>
          </div>
        </dl>
      </div>
    </RevealBox>
  </BaseCard>
</template>

<style scoped>
.exercise {
  display: grid;
  /* One column that may shrink, so that wide code scrolls inside its own block. */
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.exercise-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
}

.exercise-title {
  margin: 0;
  font-size: var(--font-size-lg);
}

.exercise-tags {
  margin: 0;
}

.exercise-examples {
  min-inline-size: 24rem;
}

.exercise-note {
  display: block;
  margin-block-start: var(--space-1);
  color: var(--text-soft);
}

.exercise-sub {
  margin: 0 0 var(--space-2);
  font-family: var(--font-mono);
}

.exercise-list {
  margin-block-end: 0;
}

.exercise-list li + li {
  margin-block-start: var(--space-2);
}

.exercise-building {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  margin: 0;
  font-size: var(--font-size-sm);
}

.solution + .solution {
  margin-block-start: var(--space-6);
  padding-block-start: var(--space-5);
  border-block-start: var(--border-dashed);
}

.solution-title {
  margin-block-end: var(--space-3);
  font-size: var(--font-size-md);
}

.solution-why {
  margin-block: var(--space-4);
}

.solution-cost {
  display: grid;
  gap: var(--space-2);
  margin: 0;
}

.solution-cost dd {
  margin: 0;
}
</style>
