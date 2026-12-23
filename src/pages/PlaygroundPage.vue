<script setup>
import { computed, defineAsyncComponent, ref } from 'vue'
import { RouterLink } from 'vue-router'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import ErrorBoundary from '@/components/ui/ErrorBoundary.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseTag from '@/components/ui/BaseTag.vue'
import { problems, problemsByTopic } from '@/playground/problems'
import { TIME_LIMIT_MS } from '@/playground/runner'
import { useProgressStore } from '@/stores/progress'
import { count } from '@/utils/words'

// The editor and the runner are fetched on their own, after the page itself.
const ExerciseWorkspace = defineAsyncComponent(() => import('@/components/playground/ExerciseWorkspace.vue'))

const SCRATCH_STARTER = `// Write any JavaScript here, then press Run.
// What console.log prints appears under Output.

function double(number) {
  return number * 2
}

console.log(double(21))
`

const progress = useProgressStore()

const kinds = { program: 'Program', function: 'Function' }
const isSolved = (problem) => Boolean(progress.exerciseOf(problem.lesson.id, problem.id)?.completedAt)

const show = ref('all')
const showOptions = [
  { value: 'all', label: 'Every problem' },
  { value: 'open', label: 'Not solved yet' },
  { value: 'solved', label: 'Solved' },
]

const solvedCount = computed(() => problems.filter(isSolved).length)
const shown = computed(() => problems.filter((problem) => show.value === 'all' || (show.value === 'solved') === isSolved(problem)))
const groups = computed(() => problemsByTopic(shown.value))
const solvedIn = (group) => group.problems.filter(isSolved).length
</script>

<template>
  <div class="container playground">
    <header class="split playground-intro">
      <div>
        <BaseTag class="tilt-left" tone="accent">Write it, run it</BaseTag>
        <h1 class="display playground-title">Playground</h1>
        <p class="lead prose">
          Write JavaScript and run it for real, here in your browser. Use the scratchpad for anything you like, or pick one
          of the {{ problems.length }} problems from the lessons and run its tests.
        </p>
      </div>

      <BaseCallout kind="note" title="How your code is run">
        <ul class="playground-facts">
          <li>It runs on your device, in a separate space with no access to this page, your saved progress or the internet.</li>
          <li>A run may take {{ TIME_LIMIT_MS / 1000 }} seconds. A loop that never ends is stopped, and the page carries on.</li>
          <li>What you write is kept on this device, so it is still here when you come back.</li>
        </ul>
      </BaseCallout>
    </header>

    <section class="playground-section" aria-labelledby="scratch-title">
      <header class="playground-head">
        <h2 id="scratch-title">Scratchpad</h2>
        <p class="prose">Nothing here is checked or counted. Try an idea, test a guess, see what an error looks like.</p>
      </header>
      <ErrorBoundary what="The code editor">
        <ExerciseWorkspace :starter="SCRATCH_STARTER" title="Scratchpad" />
      </ErrorBoundary>
    </section>

    <section class="playground-section" aria-labelledby="problems-title">
      <header class="playground-head">
        <h2 id="problems-title">Problems from the lessons</h2>
        <p class="prose">
          Every exercise that is solved by writing code, in the order the lessons teach them. You have solved
          {{ solvedCount }} of {{ problems.length }}. Solving one here counts on your dashboard, the same as in its lesson.
        </p>
      </header>

      <BaseField v-model="show" class="playground-filter" type="select" label="Show" :options="showOptions" />

      <p v-if="groups.length === 0" class="playground-none">
        {{ show === 'solved' ? 'You have not solved any problems yet.' : 'You have solved every problem. Well done.' }}
      </p>

      <section v-for="group in groups" :key="group.moduleId" class="topic" :aria-labelledby="`topic-${group.moduleId}`">
        <h3 :id="`topic-${group.moduleId}`" class="topic-title">
          {{ group.moduleTitle }}
          {{ ' ' }}
          <span class="label topic-count">{{ solvedIn(group) }} of {{ count(group.problems.length, 'problem') }} solved</span>
        </h3>
        <ul class="problem-list">
          <li v-for="problem in group.problems" :key="problem.id" class="problem-item">
            <RouterLink class="problem-link" :to="{ name: 'problem', params: { exerciseId: problem.id } }">{{ problem.title }}</RouterLink>
            {{ ' ' }}
            <span class="problem-lesson">from {{ problem.lesson.title }}</span>
            {{ ' ' }}
            <span class="cluster problem-tags">
              <BaseTag tone="ink">{{ kinds[problem.kind] }}</BaseTag>
              <BaseTag>{{ problem.level }}</BaseTag>
              <BaseTag v-if="isSolved(problem)" tone="success">Solved</BaseTag>
            </span>
          </li>
        </ul>
      </section>
    </section>
  </div>
</template>

<style scoped>
.playground {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.playground-title {
  margin-block: var(--space-4) var(--space-5);
}

.playground-facts {
  margin: 0;
  padding-inline-start: var(--space-5);
}

.playground-facts li + li {
  margin-block-start: var(--space-2);
}

.playground-section {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
}

.playground-head h2 {
  margin-block-end: var(--space-2);
}

.playground-head p {
  margin: 0;
}

.playground-filter {
  max-inline-size: 18rem;
}

.playground-none {
  margin: 0;
}

.topic {
  display: grid;
  gap: var(--space-3);
}

.topic-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-2) var(--space-3);
  margin: 0;
  font-size: var(--font-size-lg);
}

.topic-count {
  color: var(--text-soft);
}

.problem-list {
  display: grid;
  gap: 0;
  margin: 0;
  padding: 0;
  border: var(--border);
  background: var(--surface-raised);
  list-style: none;
}

.problem-item {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-1) var(--space-3);
  padding: var(--space-3) var(--space-4);
}

.problem-item + .problem-item {
  border-block-start: var(--border-dashed);
}

.problem-link {
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: var(--weight-bold);
}

.problem-lesson {
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.problem-tags {
  margin-inline-start: auto;
}
</style>
