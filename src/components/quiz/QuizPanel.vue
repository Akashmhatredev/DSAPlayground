<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import RichText from '@/components/lesson/RichText.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import { pickCode } from '@/content/schema'
import { PASS_MARK, bugLines, checkAnswer, isAnswered, scoreQuiz, startingOrder } from '@/quiz/check'
import { useProgressStore } from '@/stores/progress'
import { count } from '@/utils/words'
import QuizQuestion from './QuizQuestion.vue'

const props = defineProps({
  /** The lesson this quiz belongs to. The score is saved under it. */
  lessonId: { type: String, required: true },
  /** The lesson's quiz questions. See schema.js. */
  questions: { type: Array, required: true },
  /**
   * A revision review: a few of the quiz's questions, answered the same way,
   * but nothing is recorded as a quiz score; whoever shows it records the
   * review from `finished`.
   */
  review: { type: Boolean, default: false },
})

const emit = defineEmits([
  /** The learner answered the last question: { correct, total, percent, passed }. */
  'finished',
])

const progress = useProgressStore()

// One try at the quiz: where the learner is, what they answered, and which
// answers were right. None of this is saved; only the final score is.
const position = ref(0)
const answers = ref([])
const results = ref([])
const checked = ref(false)
const done = ref(false)
const heading = ref(null)

const blank = (question) => (question.type === 'order' ? startingOrder(question) : ['output', 'blank'].includes(question.type) ? '' : null)

function start() {
  position.value = 0
  answers.value = props.questions.map(blank)
  results.value = []
  checked.value = false
  done.value = false
}
start()
watch(() => [props.lessonId, props.questions], start)

const question = computed(() => props.questions[position.value])
const answered = computed(() => isAnswered(question.value, answers.value[position.value]))
const right = computed(() => results.value[position.value] === true)
const isLast = computed(() => position.value === props.questions.length - 1)
const score = computed(() => scoreQuiz(results.value))
const best = computed(() => progress.quizOf(props.lessonId))

function check() {
  if (!answered.value || checked.value) return
  results.value[position.value] = checkAnswer(question.value, answers.value[position.value])
  checked.value = true
}

// Moving on puts the keyboard, and a screen reader, at the start of what is new.
async function focusHeading() {
  await nextTick()
  heading.value?.focus()
}

function advance() {
  if (!checked.value) return

  if (!isLast.value) {
    position.value += 1
    checked.value = false
    return focusHeading()
  }

  done.value = true
  const { correct, total, passed } = score.value
  if (!props.review) {
    progress.recordQuiz(props.lessonId, { correct, total })
    // Passing the quiz is what finishes a lesson.
    if (passed) {
      progress.completePhase(props.lessonId, 'understand')
      progress.completeLesson(props.lessonId)
    }
  }
  emit('finished', score.value)
  return focusHeading()
}

function restart() {
  start()
  focusHeading()
}

// What to say once an answer has been checked: why, and the right answer if it was missed.
const feedback = computed(() => {
  const current = question.value
  const given = answers.value[position.value]
  const wrong = !right.value

  if (current.type === 'choice') {
    const correct = current.options.find((option) => option.correct)
    return { why: current.options[given]?.why, answer: wrong ? `The right answer: ${correct.text} ${correct.why}` : null }
  }
  if (current.type === 'output') return { why: current.why, lines: wrong ? current.answer : null }
  if (current.type === 'bug') {
    const line = bugLines(current, pickCode)[current.line - 1].trim()
    return { why: current.why, answer: wrong ? `The one that is wrong is number ${current.line}: \`${line}\`` : null }
  }
  if (current.type === 'blank') return { why: current.why, answer: wrong ? `An answer that works: \`${current.answers[0]}\`` : null }
  return { why: current.why, steps: wrong ? current.steps : null }
})
</script>

<template>
  <div class="quiz">
    <!-- ------------------------------------------------------ A question -->
    <template v-if="!done">
      <header class="quiz-head">
        <p class="quiz-count label">Question {{ position + 1 }} of {{ questions.length }}</p>
        <ol class="quiz-dots" aria-hidden="true">
          <li
            v-for="(entry, index) in questions"
            :key="entry.id"
            class="quiz-dot"
            :class="{
              'is-right': results[index] === true,
              'is-wrong': results[index] === false,
              'is-current': index === position,
            }"
          />
        </ol>
      </header>

      <h3 ref="heading" class="quiz-question" tabindex="-1"><RichText :text="question.question" /></h3>

      <QuizQuestion :key="question.id" v-model="answers[position]" :question="question" :locked="checked" />

      <!-- Always present, so that what appears inside it is read out. -->
      <div class="quiz-feedback-area" role="status">
        <div v-if="checked" class="quiz-feedback" :class="right ? 'is-right' : 'is-wrong'">
          <p class="quiz-verdict">
            <BaseIcon :name="right ? 'check' : 'close'" size="sm" />
            {{ right ? 'Right.' : 'Not quite.' }}
          </p>
          <p><RichText :text="feedback.why" /></p>
          <p v-if="feedback.answer"><RichText :text="feedback.answer" /></p>
          <template v-if="feedback.lines">
            <p>It prints:</p>
            <pre class="quiz-lines">{{ feedback.lines.join('\n') }}</pre>
          </template>
          <template v-if="feedback.steps">
            <p>The right order:</p>
            <ol>
              <li v-for="(step, index) in feedback.steps" :key="index"><RichText :text="step" /></li>
            </ol>
          </template>
        </div>
      </div>

      <div class="cluster">
        <BaseButton v-if="!checked" variant="primary" :aria-disabled="answered ? undefined : 'true'" @click="check">
          Check my answer
        </BaseButton>
        <BaseButton v-else variant="primary" @click="advance">
          {{ isLast ? 'See my score' : 'Next question' }}
          <BaseIcon name="arrow-right" size="sm" />
        </BaseButton>
        <span v-if="!checked && !answered" class="quiz-nudge mono">Give an answer first.</span>
      </div>
    </template>

    <!-- -------------------------------------------------------- The score -->
    <div v-else class="quiz-result">
      <h3 v-if="review" ref="heading" class="quiz-result-title" tabindex="-1">{{ score.correct === score.total ? 'All right.' : 'Not all right this time.' }}</h3>
      <h3 v-else ref="heading" class="quiz-result-title" tabindex="-1">{{ score.passed ? 'You passed.' : 'Not a pass yet.' }}</h3>

      <p class="quiz-score">
        <span class="quiz-score-number display">{{ score.correct }}</span>
        {{ ' ' }}
        <span class="quiz-score-words">of {{ score.total }} right, which is {{ score.percent }}%</span>
      </p>

      <template v-if="review" />
      <p v-else-if="score.passed" class="prose">
        {{ PASS_MARK }}% or more is a pass, so this lesson is now marked as finished. You can still take the quiz again
        to improve your score.
      </p>
      <p v-else class="prose">
        {{ PASS_MARK }}% or more is a pass. Look back at the questions you missed, read their explanations in the
        lesson, and try again when you are ready. Your score is saved either way.
      </p>

      <ol class="quiz-review">
        <li v-for="(entry, index) in questions" :key="entry.id" class="quiz-review-item">
          <BaseTag :tone="results[index] ? 'success' : 'danger'">{{ results[index] ? 'Right' : 'Missed' }}</BaseTag>
          {{ ' ' }}
          <span><RichText :text="entry.question" /></span>
        </li>
      </ol>

      <div v-if="!review">
        <BaseButton @click="restart">
          <BaseIcon name="reset" size="sm" />
          Take the quiz again
        </BaseButton>
      </div>
    </div>

    <p v-if="best && !review" class="quiz-best mono">
      Your best so far: {{ best.best.correct }} of {{ best.best.total }} ({{ best.best.percent }}%), from
      {{ count(best.attempts, 'try', 'tries') }}.
    </p>
  </div>
</template>

<style scoped>
.quiz {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
  padding: var(--space-5);
  border: var(--border-heavy);
  box-shadow: var(--shadow-md);
  background: var(--surface-raised);
}

.quiz-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
}

.quiz-count {
  margin: 0;
  padding: var(--space-1) var(--space-2);
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

.quiz-dots {
  display: flex;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.quiz-dot {
  inline-size: var(--space-4);
  block-size: var(--space-4);
  margin: 0;
  border: var(--border-light);
  background: var(--surface-page);
}

.quiz-dot.is-current {
  background: var(--highlight);
}

.quiz-dot.is-right {
  background: var(--state-success);
}

.quiz-dot.is-wrong {
  background: var(--state-danger);
}

.quiz-question,
.quiz-result-title {
  margin: 0;
  font-size: var(--font-size-lg);
  line-height: var(--leading-heading);
}

/* Headings here take focus only from code, to mark where a screen reader should carry on. */
.quiz-question:focus,
.quiz-result-title:focus {
  outline: none;
}

.quiz-feedback {
  padding: var(--space-4);
  border: var(--border);
  background: var(--surface-page);
}

.quiz-feedback.is-right {
  box-shadow: inset var(--border-thick) 0 0 var(--state-success);
}

.quiz-feedback.is-wrong {
  box-shadow: inset var(--border-thick) 0 0 var(--state-danger);
}

.quiz-feedback > :last-child {
  margin-block-end: 0;
}

.quiz-verdict {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-black);
}

.quiz-lines {
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border: var(--border-light);
  background: var(--surface-raised);
  font-size: var(--font-size-sm);
  line-height: var(--leading-code);
}

.quiz-nudge {
  color: var(--text-soft);
}

.quiz-result {
  display: grid;
  gap: var(--space-4);
}

.quiz-score {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-1) var(--space-3);
  margin: 0;
}

.quiz-score-number {
  color: var(--text-accent);
  font-size: var(--font-size-3xl);
}

.quiz-score-words {
  font-family: var(--font-display);
  font-size: var(--font-size-lg);
  font-weight: var(--weight-black);
  line-height: var(--leading-heading);
}

.quiz-review {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.quiz-review-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--space-3);
  align-items: baseline;
  margin: 0;
}

.quiz-best {
  margin: 0;
  padding-block-start: var(--space-3);
  border-block-start: var(--border-dashed);
  color: var(--text-soft);
}
</style>
