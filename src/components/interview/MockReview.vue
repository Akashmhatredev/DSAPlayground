<script setup>
// After a mock interview ends: each answer beside the model answer. Answers
// code could mark show their mark; the rest wait for the learner's own rating.
// The report is made once every answer has a mark.
import { computed } from 'vue'
import RichText from '@/components/lesson/RichText.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import RevealBox from '@/components/ui/RevealBox.vue'
import { clockText, elapsedMs, markedBy, scoreOf, unrated } from '@/interview/mock'
import { questionType } from '@/interview/types'
import { useMockStore } from '@/stores/mock'
import { growthById } from '@/utils/growth'
import { count } from '@/utils/words'
import ModelAnswer from './ModelAnswer.vue'
import RatingPicker from './RatingPicker.vue'

const props = defineProps({
  /** The full questions of the session, by id. */
  questions: { type: Object, required: true },
})

const emit = defineEmits(['complete'])

const mocks = useMockStore()
const session = computed(() => mocks.active)
const waiting = computed(() => unrated(session.value).length)

const ended = computed(() => {
  const reason = session.value.endReason
  if (reason === 'time') return 'Time ran out.'
  if (reason === 'left') return 'You ended the interview early. Everything you answered is marked.'
  return 'You finished the interview.'
})

const percent = (score) => `${Math.round(score * 100)}%`
const growthName = (id) => (id ? `${growthById(id)?.name.toLowerCase()} (${growthById(id)?.notation})` : 'nothing chosen')

/** What the learner gave, and how it was marked, in words. */
function verdict(item) {
  const given = session.value.answers[item.id] ?? {}
  const score = scoreOf(session.value, item)
  switch (markedBy(session.value, item)) {
    case 'tests':
      return given.tests ? `Your last run passed ${given.tests.passed} of ${count(given.tests.total, 'test')}: ${percent(score)}.` : 'The tests were never run, so this scores 0.'
    case 'output':
      return score === 1 ? 'Your prediction matches what the code prints: full marks.' : given.text?.trim() ? 'Your prediction does not match what the code prints: no marks.' : 'No prediction was given: no marks.'
    case 'choice':
      return `You chose ${Object.keys(item.expected)
        .map((part) => `${part === 'time' ? 'time' : 'memory'}: ${growthName(given[part])}`)
        .join('; ')}. That scores ${percent(score)}.`
    default:
      return null
  }
}
</script>

<template>
  <div class="review">
    <BaseCallout kind="note" :title="ended">
      <p>
        It ran for {{ clockText(elapsedMs(session, session.endedAt)) }} of the
        {{ session.limitMs / 60000 }} minutes. Code marked what it could. Compare the rest with the model answers and rate
        each one honestly; {{ waiting > 0 ? `${count(waiting, 'answer')} still ${waiting === 1 ? 'needs' : 'need'} your rating.` : 'every answer has a mark now.' }}
      </p>
    </BaseCallout>

    <ol class="review-list">
      <li v-for="(item, index) in session.questions" :key="item.id" class="review-item">
        <header class="review-head">
          <p class="label review-number">Question {{ index + 1 }}</p>
          <p class="cluster review-tags">
            <BaseTag tone="ink">{{ questionType(questions[item.id].type).label }}</BaseTag>
            <BaseTag>{{ questions[item.id].level }}</BaseTag>
            <BaseTag :tone="markedBy(session, item) === 'self' ? 'cobalt' : 'paper'">
              {{ markedBy(session, item) === 'self' ? 'You mark it' : 'Marked by code' }}
            </BaseTag>
          </p>
          <h2 class="review-title"><RichText :text="questions[item.id].question" /></h2>
        </header>

        <p v-if="verdict(item)" class="review-verdict" :class="scoreOf(session, item) === 1 ? 'is-right' : scoreOf(session, item) > 0 ? 'is-part' : 'is-wrong'">
          {{ verdict(item) }}
        </p>
        <template v-if="markedBy(session, item) === 'output'">
          <p v-if="session.checks[item.id]?.expected" class="review-expected-label">What the code really prints:</p>
          <CodeBlock v-if="session.checks[item.id]?.expected" :code="session.checks[item.id].expected.join('\n') || '(nothing)'" language="text" label="Printed when it ran" />
        </template>
        <template v-if="markedBy(session, item) === 'self'">
          <p v-if="session.checks[item.id]?.failed" class="review-failed">{{ session.checks[item.id].failed }} Rate it yourself instead.</p>
          <div v-if="session.answers[item.id]?.text?.trim()" class="review-given">
            <p class="label">What you wrote</p>
            <CodeBlock :code="session.answers[item.id].text" language="text" :line-numbers="false" label="Your answer" />
          </div>
          <p v-else class="review-given-none">You wrote nothing for this one. Rate what you would have said, or rate it missed.</p>
        </template>

        <RevealBox :summary="markedBy(session, item) === 'self' ? 'The model answer, to compare with yours' : 'The model answer'">
          <ModelAnswer :question="questions[item.id]" open :level="3" />
        </RevealBox>

        <RatingPicker
          v-if="markedBy(session, item) === 'self'"
          :model-value="session.ratings[item.id] ?? null"
          :legend="`Your rating for question ${index + 1}`"
          @update:model-value="mocks.rate(item.id, $event)"
        />
      </li>
    </ol>

    <div class="review-end">
      <p class="review-waiting" role="status">
        {{ waiting > 0 ? `Rate ${count(waiting, 'more answer')} to see the report.` : 'Every answer is marked.' }}
      </p>
      <BaseButton variant="primary" :aria-disabled="waiting > 0 ? 'true' : undefined" @click="waiting === 0 && emit('complete')">See the report</BaseButton>
    </div>
  </div>
</template>

<style scoped>
.review {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-6);
}

.review-list {
  display: grid;
  gap: var(--space-6);
  margin: 0;
  padding: 0;
  list-style: none;
}

.review-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
  padding-block-start: var(--space-5);
  border-block-start: var(--border-heavy);
}

.review-head {
  display: grid;
  gap: var(--space-2);
}

.review-number,
.review-tags,
.review-expected-label,
.review-failed,
.review-given-none,
.review-waiting {
  margin: 0;
}

.review-title {
  margin: 0;
  font-size: var(--font-size-lg);
  line-height: var(--leading-heading);
}

.review-verdict {
  margin: 0;
  justify-self: start;
  padding: var(--space-2) var(--space-3);
  border: var(--border);
  font-weight: var(--weight-bold);
}

.review-verdict.is-right {
  background: var(--state-success);
}

.review-verdict.is-part {
  background: var(--state-warning);
}

.review-verdict.is-wrong {
  background: var(--state-danger);
}

.review-given {
  display: grid;
  gap: var(--space-2);
}

.review-given .label {
  margin: 0;
}

.review-end {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4);
}
</style>
