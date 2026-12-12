<script setup>
import { computed, ref, shallowRef, watch } from 'vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import InputEditor from './InputEditor.vue'
import { loadVisualizer } from './registry'
import { copy } from './trace'
import VisualizerShell from './VisualizerShell.vue'

const props = defineProps({
  /** The id of the visualizer to show, such as 'sum-loop'. */
  visualizer: { type: String, required: true },
  /** The input to start on. Without one, the visualizer's first ready-made input is used. */
  input: { type: Object, default: null },
  /** Whether the learner may change the input. */
  editable: { type: Boolean, default: false },
})

defineEmits(['finished'])

const definition = shallowRef(null)
const status = ref('loading')
// The input being run. Always plain data, replaced as a whole, never changed in place.
const current = shallowRef(null)

async function load() {
  const id = props.visualizer
  status.value = 'loading'
  try {
    const loaded = await loadVisualizer(id)
    if (id !== props.visualizer) return
    if (!loaded) throw new Error(`There is no visualizer called "${id}".`)

    definition.value = loaded
    current.value = copy(props.input ?? loaded.presets[0].input)
    status.value = 'ready'
  } catch {
    if (id === props.visualizer) status.value = 'failed'
  }
}

watch(() => [props.visualizer, props.input], load, { immediate: true })

// The trace is the real algorithm, run again every time the input changes.
const trace = computed(() => (definition.value && current.value ? definition.value.trace(copy(current.value)) : null))
</script>

<template>
  <div class="lesson-viz">
    <p v-if="status === 'loading'" class="lesson-viz-wait mono" role="status">Getting the visualizer ready…</p>

    <BaseCallout v-else-if="status === 'failed'" kind="warning" title="This visualizer could not be loaded">
      <p>It did not arrive. Check your connection and open the page again.</p>
    </BaseCallout>

    <template v-else>
      <InputEditor
        v-if="editable"
        v-model="current"
        class="lesson-viz-editor"
        :fields="definition.inputs"
        :presets="definition.presets"
        :random="definition.random"
      />
      <VisualizerShell
        :title="definition.title"
        :trace="trace"
        :views="definition.views"
        :complexity="definition.complexity"
        @finished="$emit('finished')"
      />
    </template>
  </div>
</template>

<style scoped>
.lesson-viz {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
}

.lesson-viz-wait {
  margin: 0;
}

.lesson-viz-editor {
  padding: var(--space-4);
  border: var(--border);
  background: var(--surface-sunk);
}
</style>
