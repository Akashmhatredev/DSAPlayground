<script setup>
import { computed, markRaw, ref, shallowRef, watch } from 'vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import InputEditor from './InputEditor.vue'
import { isExplorer, loadVisualizer } from './registry'
import { copy } from './trace'
import VisualizerShell from './VisualizerShell.vue'

const props = defineProps({
  /** The id of the visualizer to show, such as 'sum-loop'. */
  visualizer: { type: String, required: true },
  /**
   * The input to start on. Without one, the visualizer's first ready-made
   * input is used. For an explorer these are settings, laid over its defaults.
   */
  input: { type: Object, default: null },
  /** Whether the learner may change the input, or every setting of an explorer. */
  editable: { type: Boolean, default: false },
})

defineEmits(['finished'])

const definition = shallowRef(null)
// The component of an explorer, or null for a visualizer that plays a recorded run.
const explorer = shallowRef(null)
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

    const component = isExplorer(loaded) ? (await loaded.component()).default : null
    if (id !== props.visualizer) return

    definition.value = loaded
    explorer.value = component ? markRaw(component) : null
    current.value = component ? { ...copy(loaded.defaults), ...copy(props.input ?? {}) } : copy(props.input ?? loaded.presets[0].input)
    status.value = 'ready'
  } catch {
    if (id === props.visualizer) status.value = 'failed'
  }
}

watch(() => [props.visualizer, props.input], load, { immediate: true })

// The trace is the real algorithm, run again every time the input changes.
const trace = computed(() => (definition.value && current.value && !explorer.value ? definition.value.trace(copy(current.value)) : null))
</script>

<template>
  <div class="lesson-viz">
    <p v-if="status === 'loading'" class="lesson-viz-wait mono" role="status">Getting the visualizer ready…</p>

    <BaseCallout v-else-if="status === 'failed'" kind="warning" title="This visualizer could not be loaded">
      <p>It did not arrive. Check your connection and open the page again.</p>
    </BaseCallout>

    <component
      :is="explorer"
      v-else-if="explorer"
      :title="definition.title"
      :settings="current"
      :editable="editable"
      @finished="$emit('finished')"
    />

    <template v-else>
      <InputEditor
        v-if="editable"
        v-model="current"
        class="lesson-viz-editor"
        :fields="definition.inputs"
        :presets="definition.presets"
        :random="definition.random"
        :arrange="definition.arrange ?? null"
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
