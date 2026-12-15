<script setup>
import { computed, reactive, watch } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseField from '@/components/ui/BaseField.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { ARRANGEMENTS, arrange as makeArray } from './arrangements'
import { formatField, parseInput } from './inputs'
import { copy } from './trace'

const props = defineProps({
  /** The fields this visualizer needs. See inputs.js. */
  fields: { type: Array, required: true },
  /** Ready-made inputs: [{ label, input }]. */
  presets: { type: Array, default: () => [] },
  /** A function that returns a random input within the rules. */
  random: { type: Function, default: null },
  /**
   * Offers to make an array of a chosen size and arrangement (random,
   * already sorted, reversed…): { field, minSize, maxSize }, where `field`
   * is the name of a number-list field. See arrangements.js.
   */
  arrange: { type: Object, default: null },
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

/** Uses the fix offered for a field, such as putting its numbers in order: only ever because the learner chose it. */
function applyFix(field) {
  const fix = parsed.value.fixes[field.name]
  if (fix) texts[field.name] = formatField(field, fix.value)
}

// Making an array of a chosen size and arrangement.
const listField = computed(() => (props.arrange ? props.fields.find((field) => field.name === props.arrange.field) : null))
const sizes = computed(() =>
  props.arrange
    ? Array.from({ length: props.arrange.maxSize - props.arrange.minSize + 1 }, (unused, offset) => {
        const size = props.arrange.minSize + offset
        return { value: String(size), label: String(size) }
      })
    : [],
)
const making = reactive({ size: String(props.arrange?.maxSize ?? ''), arrangement: ARRANGEMENTS[0].value })

function make() {
  const field = listField.value
  const numbers = makeArray(making.arrangement, Number(making.size), { min: field.min, max: field.max })
  use({ ...input.value, [field.name]: numbers })
}
</script>

<template>
  <form class="editor" novalidate @submit.prevent>
    <div class="editor-fields">
      <div v-for="field in fields" :key="field.name" class="editor-field">
        <BaseField
          v-model="texts[field.name]"
          :type="field.kind === 'choice' ? 'select' : 'text'"
          :options="field.options"
          :label="field.label"
          :hint="field.hint"
          :error="parsed.errors[field.name] ?? ''"
        />
        <BaseButton v-if="parsed.fixes[field.name]" class="editor-fix" size="sm" variant="primary" @click="applyFix(field)">
          {{ parsed.fixes[field.name].label }}
        </BaseButton>
      </div>
    </div>

    <fieldset v-if="listField" class="editor-make">
      <legend class="editor-ready-title label">Or make an array</legend>
      <div class="editor-make-row">
        <BaseField v-model="making.size" type="select" label="Size" :options="sizes" />
        <BaseField v-model="making.arrangement" type="select" label="Arrangement" :options="ARRANGEMENTS" />
        <BaseButton size="sm" @click="make">
          <BaseIcon name="shuffle" size="sm" />
          Make it
        </BaseButton>
      </div>
    </fieldset>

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

.editor-field {
  display: grid;
  gap: var(--space-2);
  align-content: start;
}

.editor-fix {
  justify-self: start;
}

.editor-make {
  margin: 0;
  padding: 0;
  border: none;
}

.editor-make legend {
  padding: 0;
}

.editor-make-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-3);
}
</style>
