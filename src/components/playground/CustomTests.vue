<script setup>
import { computed } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { MAX_CUSTOM_TESTS } from '@/stores/playground'
import { blankCustomTest } from '@/playground/tests'

// The learner's own tests: add one, change it, remove it. Each is kept as the
// text typed; it is read (and its mistakes reported) when the tests run.
const props = defineProps({
  /** The exercise the tests are for. */
  exercise: { type: Object, required: true },
  /** What is wrong with each test as typed: { [test id]: { field: message } }. */
  errors: { type: Object, default: () => ({}) },
})

const tests = defineModel({ type: Array, default: () => [] })

const full = computed(() => tests.value.length >= MAX_CUSTOM_TESTS)

function add() {
  if (!full.value) tests.value = [...tests.value, blankCustomTest(props.exercise)]
}

function remove(id) {
  tests.value = tests.value.filter((test) => test.id !== id)
}

function change(id, field, value, name = null) {
  tests.value = tests.value.map((test) => {
    if (test.id !== id) return test
    return name === null ? { ...test, [field]: value } : { ...test, given: { ...test.given, [name]: value } }
  })
}

const errorOf = (id, field) => props.errors[id]?.[field] ?? ''
</script>

<template>
  <section class="custom-tests" aria-label="Your own tests">
    <h4 class="custom-tests-title">Your own tests</h4>
    <p class="custom-tests-lead">
      Add a case you want to check: the input, and the answer you expect. Your tests run with the exercise's own, but
      only the exercise's tests decide whether it is solved, because your expected answer could be wrong too.
    </p>

    <ol v-if="tests.length > 0" class="custom-tests-list">
      <li v-for="(test, index) in tests" :key="test.id" class="custom-test">
        <fieldset class="custom-test-fields">
          <legend class="label">Your test {{ index + 1 }}</legend>

          <template v-if="exercise.kind === 'function'">
            <BaseField
              label="Arguments"
              code
              :model-value="test.args"
              :error="errorOf(test.id, 'args')"
              :hint="`What ${exercise.functionName} is called with, separated by commas: 3, [1, 2], 'text'.`"
              @update:model-value="(value) => change(test.id, 'args', value)"
            />
            <BaseField
              label="Should return"
              code
              :model-value="test.expected"
              :error="errorOf(test.id, 'expected')"
              hint="The value, written as in code: 7, true, 'yes', [1, 2]."
              @update:model-value="(value) => change(test.id, 'expected', value)"
            />
          </template>

          <template v-else>
            <BaseField
              v-for="name in exercise.given"
              :key="name"
              :label="name"
              code
              :model-value="test.given?.[name] ?? ''"
              :error="errorOf(test.id, `given.${name}`)"
              :hint="`The value ${name} starts with, written as in code.`"
              @update:model-value="(value) => change(test.id, 'given', value, name)"
            />
            <BaseField
              label="Should print"
              type="textarea"
              code
              :rows="3"
              :model-value="test.expected"
              hint="One printed line on each line. Leave it empty if nothing should be printed."
              @update:model-value="(value) => change(test.id, 'expected', value)"
            />
          </template>

          <BaseButton class="custom-test-remove" size="sm" variant="ghost" @click="remove(test.id)">
            <BaseIcon name="close" size="sm" />
            Remove your test {{ index + 1 }}
          </BaseButton>
        </fieldset>
      </li>
    </ol>

    <p class="custom-tests-actions">
      <BaseButton size="sm" :aria-disabled="full ? 'true' : undefined" @click="add">
        <BaseIcon name="plus" size="sm" />
        Add a test
      </BaseButton>
      {{ ' ' }}
      <span v-if="full" class="custom-tests-full">That is the most: {{ MAX_CUSTOM_TESTS }} tests of your own.</span>
    </p>
  </section>
</template>

<style scoped>
.custom-tests {
  display: grid;
  gap: var(--space-3);
}

.custom-tests-title {
  margin: 0;
  font-size: var(--font-size-md);
}

.custom-tests-lead {
  margin: 0;
  font-size: var(--font-size-sm);
}

.custom-tests-list {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.custom-test-fields {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border: var(--border-dashed);
}

.custom-test-fields legend {
  padding: 0;
}

.custom-test-remove {
  justify-self: start;
}

.custom-tests-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  margin: 0;
}

.custom-tests-full {
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}
</style>
