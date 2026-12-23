<script setup>
import BaseTag from '@/components/ui/BaseTag.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import RevealBox from '@/components/ui/RevealBox.vue'
import { RouterLink } from 'vue-router'
import { pickCode } from '@/content/schema'
import { questionType } from '@/interview/types'
import { questionLocation } from '@/router/locations'
import RichText from './RichText.vue'

defineProps({
  /** An interview question in the lesson format. See schema.js. */
  question: { type: Object, required: true },
  /** Its number within the lesson, starting at 1. */
  number: { type: Number, required: true },
})

// What each type of question asks the learner to do, in plain words.
const taskOf = (type) => questionType(type)?.task ?? type
</script>

<template>
  <article class="question">
    <header class="question-head">
      <span class="question-number display" aria-hidden="true">{{ number }}</span>
      <div class="question-top">
        <p class="cluster question-tags">
          <BaseTag tone="ink">{{ taskOf(question.type) }}</BaseTag>
          <BaseTag>{{ question.level }}</BaseTag>
        </p>
        <h3 class="question-text"><RichText :text="question.question" /></h3>
      </div>
    </header>

    <CodeBlock v-if="question.snippet" :code="pickCode(question.snippet)" label="The code in question" />

    <p class="question-practice">
      <RouterLink :to="questionLocation(question.id)">
        Practise it in interview mode{{ question.type === 'coding' ? ', with its tests' : '' }}
      </RouterLink>
      <span class="sr-only">: {{ question.question.replace(/\*\*|`/g, '') }}</span>
    </p>

    <RevealBox summary="Show hints">
      <ol class="question-list">
        <li v-for="(hint, index) in question.hints" :key="index"><RichText :text="hint" /></li>
      </ol>
    </RevealBox>

    <RevealBox summary="Show the model answer">
      <div class="answer">
        <h4>What the interviewer is looking for</h4>
        <p><RichText :text="question.expects" /></p>

        <h4>How to approach it</h4>
        <p><RichText :text="question.approach" /></p>

        <h4>Step by step</h4>
        <ol class="question-list">
          <li v-for="(step, index) in question.steps" :key="index"><RichText :text="step" /></li>
        </ol>

        <CodeBlock v-if="question.code" :code="pickCode(question.code)" label="Model answer" />

        <h4>Why it works</h4>
        <p><RichText :text="question.why" /></p>

        <template v-if="question.complexity">
          <h4>What it costs</h4>
          <dl class="answer-cost">
            <div>
              <dt class="label">Time</dt>
              <dd><RichText :text="question.complexity.time" /></dd>
            </div>
            <div>
              <dt class="label">Space</dt>
              <dd><RichText :text="question.complexity.space" /></dd>
            </div>
          </dl>
        </template>

        <template v-if="question.alternatives.length > 0">
          <h4>Other ways to do it</h4>
          <ul class="question-list">
            <li v-for="(alternative, index) in question.alternatives" :key="index"><RichText :text="alternative" /></li>
          </ul>
        </template>

        <h4>What they may ask next</h4>
        <ul class="question-list">
          <li v-for="(followUp, index) in question.followUps" :key="index"><RichText :text="followUp" /></li>
        </ul>
      </div>
    </RevealBox>
  </article>
</template>

<style scoped>
.question {
  display: grid;
  /* One column that may shrink: without this, a wide code line would stretch the page. */
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
  padding-block-start: var(--space-5);
  border-block-start: var(--border-dashed);
}

.question-head {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--space-4);
  align-items: start;
}

.question-number {
  color: var(--text-accent);
  font-size: var(--font-size-2xl);
}

.question-practice {
  margin: 0;
  font-size: var(--font-size-sm);
}

.question-tags {
  margin: 0 0 var(--space-2);
}

.question-text {
  margin: 0;
  font-size: var(--font-size-md);
  line-height: var(--leading-heading);
}

.question-list {
  margin-block-end: var(--space-4);
}

.question-list li + li {
  margin-block-start: var(--space-2);
}

.answer h4 {
  margin-block: var(--space-5) var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
}

.answer h4:first-child {
  margin-block-start: 0;
}

.answer-cost {
  display: grid;
  gap: var(--space-2);
  margin: 0;
}

.answer-cost dd {
  margin: 0;
}
</style>
