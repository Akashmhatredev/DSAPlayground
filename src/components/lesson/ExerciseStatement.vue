<script setup>
import ProseBlocks from './ProseBlocks.vue'
import RichText from './RichText.vue'

// What an exercise asks: the problem, worked examples and the rules. Shown on
// the lesson's exercise card and on the exercise's page in the playground.
defineProps({
  /** An exercise in the lesson format. See schema.js. */
  exercise: { type: Object, required: true },
  /** The heading level for "Rules": 4 inside a card under an h3, 3 on a page of its own. */
  level: { type: Number, default: 4 },
})
</script>

<template>
  <div class="exercise-statement">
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
      <component :is="`h${level}`" class="exercise-sub label">Rules</component>
      <ul class="exercise-list">
        <li v-for="(constraint, index) in exercise.constraints" :key="index"><RichText :text="constraint" /></li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.exercise-statement {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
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
  font-size: var(--font-size-sm);
}

.exercise-list {
  margin-block-end: 0;
}

.exercise-list li + li {
  margin-block-start: var(--space-2);
}
</style>
