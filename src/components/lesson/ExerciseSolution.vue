<script setup>
import CodeBlock from '@/components/ui/CodeBlock.vue'
import { pickCode } from '@/content/schema'
import RichText from './RichText.vue'

// One way of solving an exercise: its steps or code, why it works, and what
// it costs. The cost is the estimate taught in the lessons, not a measurement.
defineProps({
  /** { title, explanation, steps?, code?, complexity: { time, space } } */
  solution: { type: Object, required: true },
  /** The heading level of its title. */
  level: { type: Number, default: 4 },
  /** Shown before the title, such as "Approach 2". */
  prefix: { type: String, default: '' },
})
</script>

<template>
  <div class="solution">
    <component :is="`h${level}`" class="solution-title">
      <span v-if="prefix" class="label solution-prefix">{{ prefix }}</span>
      {{ ' ' }}
      {{ solution.title }}
    </component>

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
</template>

<style scoped>
.solution-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-1) var(--space-3);
  margin-block-end: var(--space-3);
  font-size: var(--font-size-md);
}

.solution-prefix {
  color: var(--text-soft);
}

.exercise-list {
  margin-block-end: 0;
}

.exercise-list li + li {
  margin-block-start: var(--space-2);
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
