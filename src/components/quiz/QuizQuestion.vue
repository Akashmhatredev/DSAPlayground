<script setup>
import { computed, nextTick, ref, useId, useTemplateRef } from 'vue'
import RichText from '@/components/lesson/RichText.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import { pickCode } from '@/content/schema'
import { bugLines } from '@/quiz/check'

const props = defineProps({
  /** A quiz question in the lesson format. See schema.js. */
  question: { type: Object, required: true },
  /** True once the answer has been checked: the question can no longer be changed. */
  locked: { type: Boolean, default: false },
})

/** The learner's answer. Its shape depends on the type of question: see quiz/check.js. */
const answer = defineModel({ type: [Number, String, Array], default: null })

const name = useId()
const lines = computed(() => (props.question.type === 'bug' ? bugLines(props.question, pickCode) : []))
const isCode = computed(() => props.question.type === 'bug' && !props.question.steps)

// For "order": the steps as the learner has arranged them.
const arranged = computed(() => (answer.value ?? []).map((position) => ({ position, text: props.question.steps[position] })))

/** A step's words without their markings, short enough to name a button. */
const plain = (text) => text.replace(/\*\*|`/g, '')

const stepList = useTemplateRef('stepList')
/** Where the last step moved went, for someone who cannot see the list change. */
const moved = ref('')

async function move(index, by) {
  const target = index + by
  if (props.locked || target < 0 || target >= answer.value.length) return
  const next = [...answer.value]
  ;[next[index], next[target]] = [next[target], next[index]]
  answer.value = next

  await nextTick()
  // Nothing to announce or refocus if whoever owns the answer did not take the move.
  if (!answer.value.every((position, place) => position === next[place])) return
  moved.value = `“${plain(props.question.steps[next[target]])}” is now step ${target + 1} of ${next.length}.`
  // The step and its buttons have moved in the page, and a button that moves
  // loses the keyboard focus. Put it back on the same button of the same step.
  stepList.value?.children[target]?.querySelectorAll('button')[by < 0 ? 0 : 1]?.focus()
}
</script>

<template>
  <div class="q" :class="`q-${question.type}`">
    <CodeBlock
      v-if="question.code && question.type !== 'bug'"
      :code="pickCode(question.code)"
      :label="question.type === 'blank' ? 'Code with a blank' : 'The code'"
    />

    <!-- Pick one option -->
    <fieldset v-if="question.type === 'choice'" class="q-options" :disabled="locked">
      <legend class="sr-only">Choose one answer</legend>
      <label v-for="(option, index) in question.options" :key="index" class="q-option" :class="{ 'is-picked': answer === index }">
        <input v-model="answer" class="q-radio" type="radio" :name="name" :value="index" />
        <span><RichText :text="option.text" /></span>
      </label>
    </fieldset>

    <!-- Predict what the code prints -->
    <div v-else-if="question.type === 'output'" class="q-typed">
      <label class="label" :for="`${name}-output`">What does it print?</label>
      <textarea
        :id="`${name}-output`"
        v-model="answer"
        class="q-textarea"
        rows="3"
        spellcheck="false"
        autocapitalize="off"
        autocomplete="off"
        :readonly="locked"
        :aria-describedby="`${name}-output-hint`"
      />
      <p :id="`${name}-output-hint`" class="q-hint">Write one line for each line the code prints, exactly as it would appear.</p>
    </div>

    <!-- Find the line with the bug -->
    <fieldset v-else-if="question.type === 'bug'" class="q-lines" :disabled="locked">
      <legend class="label q-legend">{{ isCode ? 'Pick the line that is wrong' : 'Pick the step that is wrong' }}</legend>
      <template v-for="(line, index) in lines" :key="index">
        <label v-if="line.trim()" class="q-line" :class="{ 'is-picked': answer === index + 1, 'is-code': isCode }">
          <input v-model="answer" class="q-radio" type="radio" :name="name" :value="index + 1" />
          <span class="q-line-number mono">{{ index + 1 }}</span>
          <code v-if="isCode" class="q-line-code">{{ line }}</code>
          <span v-else><RichText :text="line" /></span>
        </label>
      </template>
    </fieldset>

    <!-- Fill in the blank -->
    <BaseField
      v-else-if="question.type === 'blank'"
      v-model="answer"
      class="q-blank"
      label="What goes in the blank?"
      hint="Type exactly what replaces the ___ in the code."
      :disabled="locked"
    />

    <!-- Put the steps in order -->
    <div v-else-if="question.type === 'order'" class="q-order">
      <p class="label q-legend">Move the steps until they are in the right order</p>
      <ol ref="stepList" class="q-steps">
        <li v-for="(entry, index) in arranged" :key="entry.position" class="q-step">
          <span class="q-step-text"><RichText :text="entry.text" /></span>
          <span class="q-step-moves">
            <BaseButton
              size="sm"
              :aria-label="`Move “${plain(entry.text)}” up`"
              :aria-disabled="locked || index === 0 ? 'true' : undefined"
              @click="move(index, -1)"
            >
              <BaseIcon class="q-up" name="chevron-down" size="sm" />
              Up
            </BaseButton>
            <BaseButton
              size="sm"
              :aria-label="`Move “${plain(entry.text)}” down`"
              :aria-disabled="locked || index === arranged.length - 1 ? 'true' : undefined"
              @click="move(index, 1)"
            >
              <BaseIcon name="chevron-down" size="sm" />
              Down
            </BaseButton>
          </span>
        </li>
      </ol>
      <!-- Always present, so that the move is read out when it fills. -->
      <p class="sr-only" role="status">{{ moved }}</p>
    </div>
  </div>
</template>

<style scoped>
.q {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.q-options,
.q-lines {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  border: 0;
}

.q-legend {
  margin: 0 0 var(--space-2);
  padding: 0;
  color: var(--text-soft);
}

.q-option,
.q-line {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--space-3);
  align-items: start;
  padding: var(--space-3) var(--space-4);
  border: var(--border-light);
  background: var(--surface-raised);
  cursor: pointer;
}

.q-line {
  grid-template-columns: auto auto minmax(0, 1fr);
  padding-block: var(--space-2);
}

.q-option:hover,
.q-line:hover {
  background: var(--highlight);
}

/* The picked answer is marked down its edge and pushed in, not by colour alone. */
.q-option.is-picked,
.q-line.is-picked {
  border-color: var(--line);
  box-shadow: inset var(--border-thick) 0 0 var(--accent);
  background: var(--surface-sunk);
}

fieldset:disabled .q-option,
fieldset:disabled .q-line {
  cursor: default;
}

.q-radio {
  inline-size: var(--size-icon-md);
  block-size: var(--size-icon-md);
  margin: var(--space-1) 0 0;
  accent-color: var(--accent-2);
}

.q-line-number {
  margin-block-start: var(--space-1);
  color: var(--text-soft);
}

.q-line-code {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.q-typed {
  display: grid;
  gap: var(--space-2);
}

.q-textarea {
  inline-size: 100%;
  padding: var(--space-3);
  border: var(--border);
  background: var(--surface-raised);
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
  line-height: var(--leading-code);
  resize: vertical;
}

.q-hint {
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.q-steps {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: step;
}

.q-step {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border: var(--border-light);
  background: var(--surface-raised);
  counter-increment: step;
}

.q-step-text {
  flex: 1;
  min-inline-size: min(14rem, 100%);
}

.q-step-text::before {
  content: counter(step) '. ';
  color: var(--text-accent);
  font-family: var(--font-mono);
  font-weight: var(--weight-bold);
}

.q-step-moves {
  display: flex;
  gap: var(--space-2);
}

.q-up {
  rotate: 180deg;
}
</style>
