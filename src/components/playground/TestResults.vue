<script setup>
import BaseTag from '@/components/ui/BaseTag.vue'
import { formatTime } from '@/playground/useRunner'
import RunConsole from './RunConsole.vue'
import RunError from './RunError.vue'

// The result of every test: what was tried, what was expected, what came
// back, and how the two differ.
defineProps({
  /** Test results as the runner reports them (see src/playground/tests.js). */
  results: { type: Array, required: true },
  /** 'function' or 'program': what a test checks, a return value or printed lines. */
  kind: { type: String, required: true },
})

const statuses = {
  passed: { label: 'Passed', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
  error: { label: 'Error', tone: 'danger' },
  timeout: { label: 'Out of time', tone: 'warning' },
  skipped: { label: 'Not run', tone: 'paper' },
}
</script>

<template>
  <ol class="test-results">
    <li v-for="(result, index) in results" :key="result.id" class="test-result" :class="`is-${result.status}`">
      <p class="test-result-head">
        <BaseTag :tone="statuses[result.status].tone">{{ statuses[result.status].label }}</BaseTag>
        {{ ' ' }}
        <span class="label test-result-number">{{ result.source === 'custom' ? 'Your test' : `Test ${index + 1}` }}</span>
        {{ ' ' }}
        <code class="test-result-call">{{ result.call }}</code>
      </p>

      <dl class="test-result-facts">
        <div>
          <dt class="label">{{ kind === 'function' ? 'Should return' : 'Should print' }}</dt>
          <dd>
            <pre v-if="kind === 'program'" class="test-result-value">{{ result.expected || '(nothing)' }}</pre>
            <code v-else class="test-result-value">{{ result.expected }}</code>
          </dd>
        </div>
        <div v-if="result.status === 'passed' || result.status === 'failed'">
          <dt class="label">{{ kind === 'function' ? 'Returned' : 'Printed' }}</dt>
          <dd>
            <pre v-if="kind === 'program'" class="test-result-value">{{ result.got || '(nothing)' }}</pre>
            <code v-else class="test-result-value">{{ result.got }}</code>
          </dd>
        </div>
      </dl>

      <p v-if="result.difference" class="test-result-difference">{{ result.difference }}</p>
      <RunError v-if="result.error" :error="result.error" compact />
      <p v-if="result.status === 'timeout'" class="test-result-note">This test was still running when the time ran out.</p>
      <p v-if="result.status === 'skipped'" class="test-result-note">This test did not run.</p>

      <details v-if="result.console.length > 0 || result.truncated" class="test-result-console">
        <summary class="label">What this test wrote to the console</summary>
        <RunConsole :entries="result.console" :truncated="result.truncated" />
      </details>

      <p v-if="result.time !== null" class="test-result-time mono">Measured: {{ formatTime(result.time) }}</p>
    </li>
  </ol>
</template>

<style scoped>
.test-results {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.test-result {
  display: grid;
  gap: var(--space-2);
  min-inline-size: 0;
  padding: var(--space-3) var(--space-4);
  border: var(--border-light);
  background: var(--surface-raised);
}

.test-result.is-failed,
.test-result.is-error {
  border-inline-start: var(--border-thick) solid var(--text-danger);
}

.test-result.is-passed {
  border-inline-start: var(--border-thick) solid var(--text-success);
}

.test-result-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-2) var(--space-3);
  margin: 0;
}

.test-result-number {
  color: var(--text-soft);
}

.test-result-call {
  overflow-wrap: anywhere;
}

.test-result-facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr));
  gap: var(--space-2) var(--space-4);
  margin: 0;
}

.test-result-facts dt {
  margin-block-end: var(--space-1);
  color: var(--text-soft);
}

.test-result-facts dd {
  margin: 0;
  min-inline-size: 0;
}

.test-result-value {
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  font-size: var(--font-size-sm);
}

.test-result-difference {
  margin: 0;
  font-weight: var(--weight-bold);
}

.test-result-note,
.test-result-time {
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.test-result-console summary {
  cursor: pointer;
}
</style>
