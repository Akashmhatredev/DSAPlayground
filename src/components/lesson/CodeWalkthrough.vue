<script setup>
import { computed, ref, watch } from 'vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import { pickCode } from '@/content/schema'
import RichText from './RichText.vue'

const props = defineProps({
  /** A lesson's walkthrough: { intro, code, steps: [{ lines, text }], output }. */
  walkthrough: { type: Object, required: true },
})

// Which step is picked. Its lines are the ones marked in the code.
const current = ref(0)
watch(
  () => props.walkthrough,
  () => (current.value = 0),
)

const steps = computed(() =>
  props.walkthrough.steps.map((step) => {
    const [from, to = from] = step.lines
    return { ...step, range: [from, to], where: from === to ? `Line ${from}` : `Lines ${from} to ${to}` }
  }),
)
const marked = computed(() => [steps.value[current.value].range])
</script>

<template>
  <div class="walk">
    <p class="walk-intro"><RichText :text="walkthrough.intro" /></p>

    <div class="walk-columns">
      <div class="walk-code">
        <CodeBlock :code="pickCode(walkthrough.code)" :highlight="marked" label="The code" />

        <div v-if="walkthrough.output" class="walk-output">
          <p class="label walk-output-title">What it prints</p>
          <pre class="walk-output-text">{{ walkthrough.output.join('\n') }}</pre>
        </div>
      </div>

      <div class="walk-steps">
        <p class="label walk-steps-title">Pick a step to mark its lines in the code</p>
        <ol class="walk-list">
          <li v-for="(step, index) in steps" :key="index" class="walk-item">
            <button
              class="walk-step"
              type="button"
              :aria-pressed="index === current ? 'true' : 'false'"
              @click="current = index"
            >
              <span class="walk-where label">{{ step.where }}</span>
              {{ ' ' }}
              <span class="walk-text"><RichText :text="step.text" /></span>
            </button>
          </li>
        </ol>
      </div>
    </div>
  </div>
</template>

<style scoped>
.walk-intro {
  max-inline-size: var(--measure);
  margin-block-end: var(--space-5);
}

.walk-columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
}

.walk-code {
  min-inline-size: 0;
}

.walk-output {
  margin-block-start: var(--space-4);
  border: var(--border);
  background: var(--surface-raised);
}

.walk-output-title {
  margin: 0;
  padding: var(--space-2) var(--space-4);
  border-block-end: var(--border-light);
  background: var(--surface-sunk);
}

.walk-output-text {
  margin: 0;
  padding: var(--space-3) var(--space-4);
  font-size: var(--font-size-sm);
  line-height: var(--leading-code);
  white-space: pre-wrap;
}

.walk-steps-title {
  margin: 0 0 var(--space-3);
  color: var(--text-soft);
}

.walk-list {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.walk-item {
  margin: 0;
}

.walk-step {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
  inline-size: 100%;
  padding: var(--space-3) var(--space-4);
  border: var(--border-light);
  background: var(--surface-raised);
  text-align: start;
  cursor: pointer;
}

.walk-step:hover {
  background: var(--highlight);
}

/* The picked step is pushed in and marked down its edge, like the code line. */
.walk-step[aria-pressed='true'] {
  border-color: var(--line);
  box-shadow: inset var(--border-thick) 0 0 var(--accent);
  background: var(--surface-sunk);
}

.walk-where {
  color: var(--text-accent);
}

@media (min-width: 64rem) {
  .walk-columns {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: start;
  }

  /* The code stays in view while the steps scroll past it. */
  .walk-code {
    position: sticky;
    inset-block-start: var(--space-5);
  }
}
</style>
