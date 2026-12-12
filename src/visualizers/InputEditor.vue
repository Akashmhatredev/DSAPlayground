<script setup>
import { computed, reactive, watch } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { formatField, parseInput } from './inputs'
import { copy } from './trace'

const props = defineProps({
  /** The fields this visualizer needs. See inputs.js. */
  fields: { type: Array, required: true },
  /** Ready-made inputs: [{ label, input }]. */
  presets: { type: Array, default: () => [] },
  /** A function that returns a random input within the rules. */
  random: { type: Function, default: null },
})

/** The input the visualizer is running on. It changes only to an input that passed every rule. */
const input = defineModel({ type: Object, required: true })

// What is typed in each box. It may be invalid; `input` never is.
const texts = reactive({})

function fill(values) {
  for (const field of props.fields) texts[field.name] = formatField(field, values[field.name])
}
fill(input.value)

const parsed = computed(() => parseInput(props.fields, texts))

// Typing a valid input runs it at once. An invalid one is explained and the
// picture stays on the last valid input.
watch(parsed, (result) => {
  if (result.valid && JSON.stringify(result.values) !== JSON.stringify(input.value)) input.value = result.values
})

/** Uses a ready-made input: the boxes are filled in and it runs. */
function use(values) {
  fill(values)
  input.value = copy(values)
}

const isCurrent = (preset) => JSON.stringify(preset.input) === JSON.stringify(input.value)
</script>

<template>
  <form class="editor" novalidate @submit.prevent>
    <div class="editor-fields">
      <BaseField
        v-for="field in fields"
        :key="field.name"
        v-model="texts[field.name]"
        :type="field.kind === 'choice' ? 'select' : 'text'"
        :options="field.options"
        :label="field.label"
        :hint="field.hint"
        :error="parsed.errors[field.name] ?? ''"
      />
    </div>

    <div v-if="presets.length > 0 || random" class="editor-ready">
      <p class="editor-ready-title label">Or try one of these</p>
      <div class="cluster">
        <BaseButton
          v-for="preset in presets"
          :key="preset.label"
          size="sm"
          :pressed="isCurrent(preset)"
          @click="use(preset.input)"
        >
          {{ preset.label }}
        </BaseButton>
        <BaseButton v-if="random" size="sm" variant="ghost" @click="use(random())">
          <BaseIcon name="shuffle" size="sm" />
          Surprise me
        </BaseButton>
      </div>
    </div>
  </form>
</template>

<style scoped>
.editor {
  display: grid;
  gap: var(--space-4);
}

.editor-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr));
  gap: var(--space-4);
}

.editor-ready-title {
  margin: 0 0 var(--space-2);
  color: var(--text-soft);
}
</style>
