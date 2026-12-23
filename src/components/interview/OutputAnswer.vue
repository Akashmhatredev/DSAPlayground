<script setup>
// The learner's prediction of what a question's code prints. With `checkable`,
// it can be checked at once by running the code in the sandbox; in a mock
// interview it is checked only when the interview ends.
import { ref } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import { checkOutput } from '@/interview/checks'
import { useRunner } from '@/playground/useRunner'

const props = defineProps({
  question: { type: Object, required: true },
  checkable: { type: Boolean, default: false },
})

const text = defineModel({ type: String, default: '' })
const runner = useRunner()
const result = ref(null)

async function check() {
  result.value = { checking: true }
  result.value = await checkOutput(runner.execute, props.question, text.value)
}
</script>

<template>
  <div class="output-answer">
    <BaseField
      v-model="text"
      type="textarea"
      :rows="4"
      label="What it prints, one line at a time"
      hint="Write each printed line on its own line, exactly as it would appear."
      code
    />

    <template v-if="checkable">
      <div class="cluster">
        <BaseButton variant="primary" size="sm" :aria-disabled="!text.trim() || result?.checking ? 'true' : undefined" @click="text.trim() && !result?.checking && check()">
          <BaseIcon name="play" size="sm" />
          Check by running the code
        </BaseButton>
      </div>

      <div class="output-result" role="status">
        <p v-if="result?.checking" class="mono">Running the code…</p>
        <p v-else-if="result?.failed" class="output-failed">{{ result.failed }}</p>
        <template v-else-if="result">
          <p class="output-verdict" :class="result.correct ? 'is-right' : 'is-wrong'">
            {{ result.correct ? 'Right: that is exactly what it prints.' : 'Not quite. Here is what it really prints:' }}
          </p>
          <CodeBlock v-if="!result.correct" :code="result.expected.length > 0 ? result.expected.join('\n') : '(nothing)'" label="What the code printed" language="text" />
        </template>
      </div>
    </template>
  </div>
</template>

<style scoped>
.output-answer {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.output-result p {
  margin: 0;
}

.output-verdict {
  display: inline-block;
  padding: var(--space-2) var(--space-3);
  border: var(--border);
  font-weight: var(--weight-bold);
}

.output-verdict.is-right {
  background: var(--state-success);
}

.output-verdict.is-wrong {
  background: var(--state-warning);
}

.output-result {
  display: grid;
  gap: var(--space-3);
}
</style>
