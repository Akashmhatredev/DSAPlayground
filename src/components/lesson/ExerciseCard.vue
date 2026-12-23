<script setup>
import { computed, defineAsyncComponent, ref } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ErrorBoundary from '@/components/ui/ErrorBoundary.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import RevealBox from '@/components/ui/RevealBox.vue'
import { pickCode } from '@/content/schema'
import { RUNNABLE_KINDS } from '@/playground/kinds'
import { useProgressStore } from '@/stores/progress'
import ExerciseSolution from './ExerciseSolution.vue'
import ExerciseStatement from './ExerciseStatement.vue'
import RichText from './RichText.vue'

// The editor and the runner are large, so they are fetched only when the
// learner opens the editor.
const ExerciseWorkspace = defineAsyncComponent(() => import('@/components/playground/ExerciseWorkspace.vue'))

const props = defineProps({
  /** An exercise in the lesson format. See schema.js. */
  exercise: { type: Object, required: true },
  /** Its number within the lesson, starting at 1. */
  number: { type: Number, required: true },
  /** The lesson it belongs to, under which solving it is recorded. */
  lessonId: { type: String, default: '' },
})

const kinds = { steps: 'On paper', program: 'Write a program', function: 'Write a function' }

const progress = useProgressStore()
const runnable = computed(() => RUNNABLE_KINDS.includes(props.exercise.kind))
const solved = computed(() => Boolean(props.lessonId && progress.exerciseOf(props.lessonId, props.exercise.id)?.completedAt))
const open = ref(false)
</script>

<template>
  <BaseCard as="article" class="exercise" :label="`Exercise ${number}`">
    <header class="exercise-head">
      <h3 class="exercise-title">{{ exercise.title }}</h3>
      <p class="cluster exercise-tags">
        <BaseTag tone="ink">{{ kinds[exercise.kind] }}</BaseTag>
        <BaseTag>{{ exercise.level }}</BaseTag>
        <BaseTag v-if="solved" tone="success">Solved</BaseTag>
      </p>
    </header>

    <ExerciseStatement :exercise="exercise" />

    <template v-if="runnable">
      <div v-if="!open" class="exercise-open">
        <CodeBlock :code="pickCode(exercise.starter)" label="Start from this" />
        <p class="cluster exercise-actions">
          <BaseButton variant="primary" @click="open = true">
            <BaseIcon name="code" size="sm" />
            Write and run your code here
          </BaseButton>
          <BaseButton variant="ghost" :to="{ name: 'problem', params: { exerciseId: exercise.id } }">
            Open it in the playground
            <BaseIcon name="arrow-right" size="sm" />
          </BaseButton>
        </p>
      </div>
      <ErrorBoundary v-else what="The code editor">
        <ExerciseWorkspace :exercise="exercise" :lesson-id="lessonId" :title="exercise.title" />
      </ErrorBoundary>
    </template>
    <CodeBlock v-else-if="exercise.starter" :code="pickCode(exercise.starter)" label="Start from this" />

    <RevealBox summary="Show hints">
      <ol class="exercise-list">
        <li v-for="(hint, index) in exercise.hints" :key="index"><RichText :text="hint" /></li>
      </ol>
    </RevealBox>

    <RevealBox :summary="exercise.solutions.length === 1 ? 'Show the solution' : `Show the ${exercise.solutions.length} solutions`">
      <ExerciseSolution v-for="(solution, index) in exercise.solutions" :key="index" :solution="solution" />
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

.exercise-open {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.exercise-actions {
  margin: 0;
}

.exercise-list {
  margin-block-end: 0;
}

.exercise-list li + li {
  margin-block-start: var(--space-2);
}

/* Two or more solutions are kept apart by a dashed line. */
.exercise :deep(.solution + .solution) {
  margin-block-start: var(--space-6);
  padding-block-start: var(--space-5);
  border-block-start: var(--border-dashed);
}
</style>
