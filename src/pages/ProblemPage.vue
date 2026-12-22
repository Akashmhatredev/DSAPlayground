<script setup>
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import ExerciseSolution from '@/components/lesson/ExerciseSolution.vue'
import ExerciseStatement from '@/components/lesson/ExerciseStatement.vue'
import RichText from '@/components/lesson/RichText.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ErrorBoundary from '@/components/ui/ErrorBoundary.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import RevealBox from '@/components/ui/RevealBox.vue'
import { findLesson } from '@/content/lessons'
import { loadProblem } from '@/playground/problems'
import { setPageMeta } from '@/router'
import { lessonLocation } from '@/router/locations'
import { useProgressStore } from '@/stores/progress'
import { plainText } from '@/utils/richText'

// One exercise in the playground: the problem, the editor with its tests,
// hints one at a time, and the ways of solving it, each behind its own reveal.
const ExerciseWorkspace = defineAsyncComponent(() => import('@/components/playground/ExerciseWorkspace.vue'))

const props = defineProps({
  exerciseId: { type: String, required: true },
})

const progress = useProgressStore()
const state = ref('loading')
const loaded = ref(null)
const hintsShown = ref(0)

const kinds = { program: 'Write a program', function: 'Write a function' }

async function load(id) {
  state.value = 'loading'
  hintsShown.value = 0
  try {
    loaded.value = await loadProblem(id)
  } catch {
    loaded.value = null
    state.value = 'failed'
    setPageMeta('Problem could not be loaded')
    return
  }
  if (!loaded.value) {
    state.value = 'missing'
    setPageMeta('Problem not found', 'There is no problem at this address on DSA Playground.')
    return
  }
  state.value = 'ready'
  const { exercise } = loaded.value
  setPageMeta(exercise.title, plainText(exercise.prompt.find((block) => typeof block === 'string') ?? exercise.title))
}

watch(() => props.exerciseId, load, { immediate: true })

const exercise = computed(() => loaded.value?.exercise ?? null)
const lesson = computed(() => (loaded.value ? findLesson(loaded.value.problem.lesson.id) : null))
const solved = computed(() => Boolean(exercise.value && lesson.value && progress.exerciseOf(lesson.value.id, exercise.value.id)?.completedAt))
</script>

<template>
  <div class="container problem">
    <nav class="problem-trail" aria-label="Where you are">
      <RouterLink :to="{ name: 'playground' }">Playground</RouterLink>
      <span aria-hidden="true">/</span>
      <span v-if="lesson">{{ lesson.moduleTitle }}</span>
    </nav>

    <p v-if="state === 'loading'" class="problem-wait" role="status">Loading the problem…</p>

    <div v-else-if="state === 'missing' || state === 'failed'" class="problem-missing">
      <h1 class="display">{{ state === 'missing' ? 'Problem not found' : 'The problem could not be loaded' }}</h1>
      <p class="prose">
        {{ state === 'missing' ? 'There is no problem at this address. It may have been renamed, or the address may be mistyped.' : 'Check your connection, then reload the page.' }}
      </p>
      <BaseButton variant="primary" :to="{ name: 'playground' }">See every problem</BaseButton>
    </div>

    <template v-else-if="exercise">
      <header class="problem-head">
        <h1 class="display problem-title">{{ exercise.title }}</h1>
        <p class="cluster problem-tags">
          <BaseTag tone="ink">{{ kinds[exercise.kind] }}</BaseTag>
          <BaseTag>{{ exercise.level }}</BaseTag>
          <BaseTag v-if="solved" tone="success">Solved</BaseTag>
        </p>
        <p class="problem-from">
          From the lesson <RouterLink :to="lessonLocation(lesson.id)">{{ lesson.title }}</RouterLink>, which explains everything this
          problem needs.
        </p>
      </header>

      <div class="problem-layout">
        <section class="problem-statement" aria-labelledby="statement-title">
          <h2 id="statement-title" class="problem-sub">The problem</h2>
          <ExerciseStatement :exercise="exercise" :level="3" />
        </section>

        <section class="problem-work" aria-labelledby="work-title">
          <h2 id="work-title" class="problem-sub">Your code</h2>
          <ErrorBoundary what="The code editor">
            <ExerciseWorkspace :key="exercise.id" :exercise="exercise" :lesson-id="lesson.id" :title="exercise.title" />
          </ErrorBoundary>
        </section>
      </div>

      <section class="problem-section" aria-labelledby="hints-title">
        <h2 id="hints-title" class="problem-sub">Hints</h2>
        <p class="prose">Each hint gives away a little more. Open one, try again, and open the next only if you need it.</p>
        <ol v-if="hintsShown > 0" class="problem-hints">
          <li v-for="(hint, index) in exercise.hints.slice(0, hintsShown)" :key="index"><RichText :text="hint" /></li>
        </ol>
        <BaseButton v-if="hintsShown < exercise.hints.length" size="sm" @click="hintsShown += 1">
          <BaseIcon name="idea" size="sm" />
          Show hint {{ hintsShown + 1 }} of {{ exercise.hints.length }}
        </BaseButton>
        <p v-else class="problem-note">That is every hint.</p>
      </section>

      <section class="problem-section" aria-labelledby="approaches-title">
        <h2 id="approaches-title" class="problem-sub">
          {{ exercise.solutions.length === 1 ? 'A way to solve it' : `${exercise.solutions.length} ways to solve it` }}
        </h2>
        <p class="prose">
          Each one is hidden until you open it, so you can try first. The time and space under each are estimates of how the
          work and the memory grow, as taught in the lessons, not measurements.
        </p>
        <RevealBox
          v-for="(solution, index) in exercise.solutions"
          :key="index"
          :summary="exercise.solutions.length === 1 ? `Show the solution: ${solution.title}` : `Show approach ${index + 1}: ${solution.title}`"
        >
          <ExerciseSolution :solution="solution" :level="3" :prefix="exercise.solutions.length === 1 ? '' : `Approach ${index + 1}`" />
        </RevealBox>
      </section>
    </template>
  </div>
</template>

<style scoped>
.problem {
  display: flex;
  flex-direction: column;
  gap: var(--space-7);
}

.problem-trail {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
}

.problem-wait {
  margin: 0;
}

.problem-missing {
  display: grid;
  justify-items: start;
  gap: var(--space-4);
}

.problem-head {
  display: grid;
  gap: var(--space-3);
}

.problem-title {
  margin: 0;
}

.problem-tags,
.problem-from {
  margin: 0;
}

.problem-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-7);
  align-items: start;
}

.problem-statement,
.problem-work,
.problem-section {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.problem-sub {
  margin: 0;
  font-size: var(--font-size-xl);
}

.problem-section .prose {
  margin: 0;
}

.problem-hints {
  margin: 0;
}

.problem-hints li + li {
  margin-block-start: var(--space-2);
}

.problem-note {
  margin: 0;
  color: var(--text-soft);
}

@media (min-width: 64rem) {
  .problem-layout {
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  }
}
</style>
