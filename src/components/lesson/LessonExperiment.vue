<script setup>
import ErrorBoundary from '@/components/ui/ErrorBoundary.vue'
import LessonVisualizer from '@/visualizers/LessonVisualizer.vue'
import LessonPart from './LessonPart.vue'
import RichText from './RichText.vue'
import { partsOf } from './sections'

// The Experiment phase: the lesson's visualizer with the input in the
// learner's hands, and a list of things worth trying.
defineProps({
  /** A lesson in the format described in src/content/schema.js. */
  lesson: { type: Object, required: true },
})

defineEmits([
  /** The learner has followed a run to its last step. */
  'finished',
])

const part = partsOf('experiment')
</script>

<template>
  <div class="content">
    <LessonPart :part="part['try-it']">
      <template #lead><RichText :text="lesson.experiment.intro" /></template>

      <div class="try">
        <ErrorBoundary what="This visualizer">
          <LessonVisualizer
            :visualizer="lesson.experiment.visualizer"
            :input="lesson.experiment.input ?? null"
            editable
            @finished="$emit('finished')"
          />
        </ErrorBoundary>

        <aside class="tasks" aria-labelledby="tasks-title">
          <h3 id="tasks-title" class="tasks-title">Things to try</h3>
          <ol class="tasks-list">
            <li v-for="(task, index) in lesson.experiment.tasks" :key="index"><RichText :text="task" /></li>
          </ol>
          <p class="tasks-note">
            Before each run, say what you think will happen. Then press Play, or step through, and see whether you were
            right.
          </p>
        </aside>
      </div>
    </LessonPart>
  </div>
</template>

<style scoped>
.content {
  min-inline-size: 0;
}

.try {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-6);
  align-items: start;
}

.tasks {
  padding: var(--space-5);
  border: var(--border);
  box-shadow: var(--shadow-accent-2);
  background: var(--surface-raised);
}

.tasks-title {
  font-size: var(--font-size-lg);
}

.tasks-list li + li {
  margin-block-start: var(--space-3);
}

.tasks-note {
  margin: var(--space-4) 0 0;
  padding-block-start: var(--space-3);
  border-block-start: var(--border-dashed);
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

@media (min-width: 80rem) {
  .try {
    grid-template-columns: minmax(0, 3fr) minmax(0, 1fr);
  }
}
</style>
